import { useEffect, useId, useRef, useState, type MouseEvent } from 'react'
import {
  completeGoogleSignupFromToken,
  getGoogleClientId,
  loadGoogleIdentity,
  resolveGoogleClientId,
  revokeGoogleAccess,
  type GoogleSignupProfile,
} from '../lib/googleSignup'

type GoogleSignupFillProps = {
  onSignedIn: (profile: GoogleSignupProfile) => Promise<void>
}

type Notice = {
  tone: 'ok' | 'muted' | 'error'
  text: string
}

function GoogleSignupFill({ onSignedIn }: GoogleSignupFillProps) {
  const titleId = useId()
  const leadId = useId()
  const onSignedInRef = useRef(onSignedIn)
  const tokenClientRef = useRef<ReturnType<
    NonNullable<Window['google']>['accounts']['oauth2']['initTokenClient']
  > | null>(null)
  const [clientId, setClientId] = useState(() => getGoogleClientId())
  const [busy, setBusy] = useState(false)
  const [ready, setReady] = useState(false)
  const [notice, setNotice] = useState<Notice | null>(null)

  useEffect(() => {
    onSignedInRef.current = onSignedIn
  }, [onSignedIn])

  useEffect(() => {
    if (clientId) return
    let cancelled = false
    void resolveGoogleClientId().then((id) => {
      if (!cancelled && id) setClientId(id)
    })
    return () => {
      cancelled = true
    }
  }, [clientId])

  useEffect(() => {
    if (!clientId) return
    let cancelled = false

    loadGoogleIdentity()
      .then(() => {
        if (cancelled || !window.google?.accounts.oauth2) return
        tokenClientRef.current = window.google.accounts.oauth2.initTokenClient({
          client_id: clientId,
          scope: 'openid email profile',
          callback: (response) => {
            void finishGoogleLogin(response.access_token, response.error)
          },
          error_callback: (error) => {
            setBusy(false)
            if (error.type === 'popup_closed') {
              setNotice({ tone: 'muted', text: 'A tela de login do Google foi fechada.' })
              return
            }
            if (error.type === 'popup_failed_to_open') {
              setNotice({
                tone: 'error',
                text: 'O navegador bloqueou a janela do Google. Permita pop-ups para 127.0.0.1:5173.',
              })
              return
            }
            setNotice({ tone: 'error', text: 'Não foi possível abrir a tela de login do Google.' })
          },
        })
        setReady(true)
      })
      .catch(() => {
        if (cancelled) return
        setNotice({ tone: 'error', text: 'Não foi possível carregar o login do Google.' })
      })

    return () => {
      cancelled = true
      tokenClientRef.current = null
    }
  }, [clientId])

  async function finishGoogleLogin(accessToken?: string, error?: string) {
    if (error || !accessToken) {
      setBusy(false)
      if (error && error !== 'popup_closed' && error !== 'access_denied') {
        setNotice({ tone: 'error', text: 'O Google não concluiu o login.' })
      } else {
        setNotice({ tone: 'muted', text: 'Login com Google cancelado.' })
      }
      return
    }

    try {
      setNotice({ tone: 'muted', text: 'Google confirmou o login. Criando sua conta…' })
      await completeGoogleSignupFromToken(accessToken, (profile) => onSignedInRef.current(profile))
      setNotice({ tone: 'ok', text: 'Conta criada com sucesso.' })
    } catch {
      setNotice({
        tone: 'error',
        text: 'O Google entrou, mas a Voe Mais não concluiu o cadastro. Tente de novo.',
      })
    } finally {
      revokeGoogleAccess(accessToken)
      setBusy(false)
    }
  }

  async function handleGoogleClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault()
    if (busy) return
    setNotice(null)

    let id = getGoogleClientId()
    if (!id) {
      id = await resolveGoogleClientId()
      if (id) setClientId(id)
    }
    if (!id) {
      setNotice({
        tone: 'error',
        text: 'ID do Google não configurado. Defina GOOGLE_CLIENT_ID no .env (local) ou nas variáveis do projeto na Vercel.',
      })
      return
    }

    if (!tokenClientRef.current || !ready) {
      setNotice({ tone: 'muted', text: 'Carregando login do Google… clique de novo em instantes.' })
      return
    }

    setBusy(true)
    tokenClientRef.current.requestAccessToken({ prompt: 'select_account' })
  }

  return (
    <section className="google-signup" aria-labelledby={titleId} data-google-signup="">
      <p id={titleId} className="google-signup-title">Crie sua conta em um clique com o Google</p>
      <p id={leadId} className="google-signup-lead">
        Abre a tela oficial do Google para você entrar. Depois disso, a Voe Mais cria sua conta.
      </p>
      <button
        type="button"
        className="google-signup-button"
        aria-describedby={leadId}
        aria-busy={busy}
        disabled={busy}
        onClick={handleGoogleClick}
      >
        {busy ? <span className="spinner spinner-dark" aria-hidden="true" /> : <GoogleMark />}
        {busy ? 'Aguardando o Google…' : 'Cadastrar com Google'}
      </button>

      <p
        className={`google-signup-status${notice ? ` is-${notice.tone}` : ''}`}
        role="status"
        aria-live="polite"
      >
        {notice?.text ?? ''}
      </p>
      <div className="google-signup-or" aria-hidden="true"><span>ou</span></div>
    </section>
  )
}

function GoogleMark() {
  return (
    <svg className="google-signup-mark" viewBox="0 0 18 18" width="18" height="18" aria-hidden="true">
      <path fill="#4285F4" d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" />
      <path fill="#34A853" d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" />
      <path fill="#FBBC05" d="M3.964 10.706A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.706V4.962H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.038l3.007-2.332z" />
      <path fill="#EA4335" d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.962L3.964 7.294C4.672 5.167 6.656 3.58 9 3.58z" />
    </svg>
  )
}

export default GoogleSignupFill