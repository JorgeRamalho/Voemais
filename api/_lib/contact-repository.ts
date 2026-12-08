import { hasDatabaseUrl, getSql } from './db.js'

export type ContactPayload = {
  nome: string
  email: string
  mensagem: string
  userId?: string | null
}

const memoryMessages: ContactPayload[] = []

function nextId(): string {
  return `msg-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
}

export async function saveContactMessage(payload: ContactPayload): Promise<{ id: string }> {
  const id = nextId()
  if (hasDatabaseUrl()) {
    const sql = getSql()
    await sql`
      INSERT INTO contact_messages (id, nome, email, mensagem, user_id)
      VALUES (
        ${id},
        ${payload.nome.trim()},
        ${payload.email.trim().toLowerCase()},
        ${payload.mensagem.trim()},
        ${payload.userId ?? null}
      )
    `
    return { id }
  }
  memoryMessages.push(payload)
  return { id }
}