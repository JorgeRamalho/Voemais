/** Client ID OAuth 2.0 (Google Cloud Console → APIs e serviços → Credenciais). */
export function getGoogleClientId(): string {
  return import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim() ?? ''
}

export function isGoogleAuthEnabled(): boolean {
  return getGoogleClientId().length > 0
}
