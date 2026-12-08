export type GoogleSignupProfile = {
  sub: string
  nome: string
  sobrenome: string
  email: string
}

type GoogleUserInfo = {
  sub?: unknown
  email?: unknown
  given_name?: unknown
  family_name?: unknown
  name?: unknown
}

type GoogleTokenResponse = {
  access_token?: string
  error?: string
}

type GoogleTokenClient = {
  requestAccessToken: (overrideConfig?: { prompt?: string }) => void
}

declare global {
  interface Window {
    google?: {
      accounts: {
        oauth2: {
          initTokenClient: (config: {
            client_id: string
            scope: string
            callback: (response: GoogleTokenResponse) => void
            error_callback?: (error: { type: string }) => void
          }) => GoogleTokenClient
          revoke: (token: string, done: () => void) => void
        }
      }
    }
  }
}

const SCRIPT_ID = 'google-gsi-client'
const SCRIPT_SRC = 'https://accounts.google.com/gsi/client?hl=pt-BR'
const LOCAL_CLIENT_KEY = 'voemais_google_client_id'
const OAUTH_RETURN_KEY = 'voemais_google_oauth_return'
const OAUTH_TOKEN_CACHE_KEY = 'voemais_google_oauth_token_cache'

let loadingScript: Promise<void> | null = null
let runtimeClientId: string | null = null
let resolveClientIdPromise: Promise<string> | null = null

export function getGoogleClientId(): string {
  const fromEnv = import.meta.env.GOOGLE_CLIENT_ID?.trim() ?? ''
  if (fromEnv) return fromEnv
  if (runtimeClientId) return runtimeClientId
  if (typeof window === 'undefined') return ''
  try {
    return localStorage.getItem(LOCAL_CLIENT_KEY)?.trim() ?? ''
  } catch {
    return ''
  }
}

/** Em produção na Vercel, o ID pode vir só de variável de servidor via /api/runtime-config. */
export function resolveGoogleClientId(): Promise<string> {
  const bundled = import.meta.env.GOOGLE_CLIENT_ID?.trim() ?? ''
  if (bundled) return Promise.resolve(bundled)
  if (runtimeClientId) return Promise.resolve(runtimeClientId)

  const fromSync = getGoogleClientId()
  if (fromSync) return Promise.resolve(fromSync)

  if (!resolveClientIdPromise) {
    resolveClientIdPromise = fetch('/api/runtime-config', { cache: 'no-store' })
      .then(async (response) => {
        if (!response.ok) return ''
        const data = (await response.json()) as { googleClientId?: unknown }
        const id = typeof data.googleClientId === 'string' ? data.googleClientId.trim() : ''
        if (id) {
          runtimeClientId = id
          saveGoogleClientId(id)
        }
        return id
      })
      .catch(() => '')
      .finally(() => {
        resolveClientIdPromise = null
      })
  }

  return resolveClientIdPromise
}

export function saveGoogleClientId(clientId: string) {
  try {
    localStorage.setItem(LOCAL_CLIENT_KEY, clientId.trim())
  } catch {
    /* ignore */
  }
}

export function getGoogleRedirectUri(): string {
  if (typeof window === 'undefined') return 'http://127.0.0.1:5173/cadastro'
  const { origin, pathname } = window.location
  if (pathname === '/cadastro' || pathname.endsWith('/cadastro')) {
    return `${origin}/cadastro`
  }
  return `${origin}/cadastro`
}

export function buildGoogleLoginUrl(clientId: string): string {
  const redirectUri = getGoogleRedirectUri()
  const state = crypto.randomUUID()
  sessionStorage.setItem(OAUTH_RETURN_KEY, state)
  const params = new URLSearchParams({
    client_id: clientId,
    redirect_uri: redirectUri,
    response_type: 'token',
    scope: 'openid email profile',
    include_granted_scopes: 'true',
    state,
    prompt: 'select_account',
  })
  return `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`
}

export function redirectToGoogleLogin(clientId: string) {
  window.location.assign(buildGoogleLoginUrl(clientId))
}

export type GoogleOAuthReturn =
  | { status: 'success'; accessToken: string }
  | { status: 'error'; message: string }
  | { status: 'none' }

export function consumeGoogleOAuthReturn(): GoogleOAuthReturn {
  const cached = sessionStorage.getItem(OAUTH_TOKEN_CACHE_KEY)
  if (cached) {
    sessionStorage.removeItem(OAUTH_TOKEN_CACHE_KEY)
    return { status: 'success', accessToken: cached }
  }

  const hash = window.location.hash.replace(/^#/, '')
  if (!hash) return { status: 'none' }

  const params = new URLSearchParams(hash)
  const error = params.get('error')
  const accessToken = params.get('access_token')
  const state = params.get('state')
  const expected = sessionStorage.getItem(OAUTH_RETURN_KEY)
  sessionStorage.removeItem(OAUTH_RETURN_KEY)

  const cleanUrl = window.location.pathname + window.location.search
  window.history.replaceState(null, '', cleanUrl)

  if (error) {
    const description = params.get('error_description')
    return {
      status: 'error',
      message: description ?? 'O Google não concluiu o login.',
    }
  }

  if (!accessToken) return { status: 'none' }

  if (expected && state && state !== expected) {
    return { status: 'error', message: 'Resposta do Google inválida. Tente de novo.' }
  }

  sessionStorage.setItem(OAUTH_TOKEN_CACHE_KEY, accessToken)
  return { status: 'success', accessToken }
}

export function loadGoogleIdentity(): Promise<void> {
  if (window.google?.accounts?.oauth2) return Promise.resolve()
  if (loadingScript) return loadingScript

  loadingScript = new Promise((resolve, reject) => {
    const finish = () => {
      if (window.google?.accounts?.oauth2) resolve()
      else {
        loadingScript = null
        reject(new Error('Google Identity Services indisponível'))
      }
    }
    const fail = () => {
      loadingScript = null
      document.getElementById(SCRIPT_ID)?.remove()
      reject(new Error('Falha ao carregar o Google'))
    }

    const existing = document.getElementById(SCRIPT_ID)
    if (existing) {
      existing.addEventListener('load', finish, { once: true })
      existing.addEventListener('error', fail, { once: true })
      return
    }

    const script = document.createElement('script')
    script.id = SCRIPT_ID
    script.src = SCRIPT_SRC
    script.async = true
    script.defer = true
    script.onload = finish
    script.onerror = fail
    document.head.appendChild(script)
  })

  return loadingScript
}

export async function fetchGoogleProfile(accessToken: string): Promise<GoogleSignupProfile> {
  const response = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  if (!response.ok) throw new Error('Não foi possível ler a conta Google')

  const info = (await response.json()) as GoogleUserInfo
  const fromName = splitDisplayName(asText(info.name))
  const profile: GoogleSignupProfile = {
    sub: asText(info.sub),
    nome: asText(info.given_name) || fromName.nome,
    sobrenome: asText(info.family_name) || fromName.sobrenome,
    email: asText(info.email),
  }
  if (!profile.email) throw new Error('A conta Google não informou o e-mail')
  return profile
}

export function revokeGoogleAccess(accessToken: string) {
  window.google?.accounts.oauth2.revoke(accessToken, () => {})
}

export async function completeGoogleSignupFromToken(
  accessToken: string,
  onSignedIn: (profile: GoogleSignupProfile) => Promise<void>,
): Promise<{ tone: 'ok' | 'error'; text: string }> {
  const profile = await fetchGoogleProfile(accessToken)
  await onSignedIn(profile)
  return { tone: 'ok', text: `Conta de ${profile.email} criada com sucesso.` }
}

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : ''
}

function splitDisplayName(name: string): { nome: string; sobrenome: string } {
  const parts = name.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return { nome: '', sobrenome: '' }
  if (parts.length === 1) return { nome: parts[0], sobrenome: '' }
  return { nome: parts[0], sobrenome: parts.slice(1).join(' ') }
}