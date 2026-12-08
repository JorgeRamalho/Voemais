function appOrigin(): string {
  return (
    process.env.APP_URL?.trim() ||
    process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim() ||
    'https://voemais.vercel.app'
  ).replace(/\/$/, '')
}

function emailFrom(): string {
  return process.env.EMAIL_FROM?.trim() || 'Voe Mais <onboarding@resend.dev>'
}

export async function sendPasswordResetEmail(to: string, token: string): Promise<void> {
  const resetUrl = `${appOrigin()}/redefinir-senha?token=${encodeURIComponent(token)}`
  const apiKey = process.env.RESEND_API_KEY?.trim()

  if (!apiKey) {
    if (process.env.PASSWORD_RESET_DEV_LOG === '1') {
      console.info('[voemais] reset link (dev):', resetUrl)
      return
    }
    throw new Error('Serviço de e-mail não configurado (RESEND_API_KEY)')
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: emailFrom(),
      to: [to],
      subject: 'Redefinição de senha — Voe Mais',
      html: `
        <p>Olá,</p>
        <p>Recebemos um pedido para redefinir a senha da sua conta Voe Mais.</p>
        <p><a href="${resetUrl}">Clique aqui para criar uma nova senha</a></p>
        <p>O link expira em 1 hora. Se você não solicitou, ignore este e-mail.</p>
        <p>Equipe Voe Mais</p>
      `,
    }),
  })

  if (!response.ok) {
    const detail = await response.text().catch(() => '')
    throw new Error(`Falha ao enviar e-mail (${response.status})${detail ? `: ${detail.slice(0, 120)}` : ''}`)
  }
}