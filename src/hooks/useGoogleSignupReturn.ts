import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import {
  completeGoogleSignupFromToken,
  consumeGoogleOAuthReturn,
  type GoogleSignupProfile,
} from '../lib/googleSignup'

type GoogleReturnState = {
  busy: boolean
  message: string
  tone: 'ok' | 'error' | 'muted'
}

export function useGoogleSignupReturn(
  onSignedIn: (profile: GoogleSignupProfile) => Promise<void>,
) {
  const navigate = useNavigate()
  const location = useLocation()
  const onSignedInRef = useRef(onSignedIn)
  const [state, setState] = useState<GoogleReturnState>({
    busy: false,
    message: '',
    tone: 'muted',
  })

  useEffect(() => {
    onSignedInRef.current = onSignedIn
  }, [onSignedIn])

  useEffect(() => {
    if (location.pathname !== '/cadastro') return

    const oauth = consumeGoogleOAuthReturn()
    if (oauth.status === 'none') return

    if (oauth.status === 'error') {
      setState({ busy: false, message: oauth.message, tone: 'error' })
      return
    }

    let cancelled = false
    setState({ busy: true, message: 'Google confirmou o login. Criando sua conta…', tone: 'muted' })

    completeGoogleSignupFromToken(oauth.accessToken, (profile) => onSignedInRef.current(profile))
      .then((notice) => {
        if (cancelled) return
        setState({ busy: false, message: notice.text, tone: notice.tone })
        navigate('/dashboard', { replace: true })
      })
      .catch(() => {
        if (cancelled) return
        setState({
          busy: false,
          message: 'O Google confirmou o login, mas a Voe Mais não concluiu o cadastro.',
          tone: 'error',
        })
      })

    return () => {
      cancelled = true
    }
  }, [location.pathname, navigate])

  return state
}