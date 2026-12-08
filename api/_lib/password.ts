import { compare, hash } from 'bcryptjs'

const ROUNDS = 10

export async function hashPassword(plain: string): Promise<string> {
  if (!plain) return ''
  return hash(plain, ROUNDS)
}

export async function verifyPassword(plain: string, storedHash: string): Promise<boolean> {
  if (!storedHash) return false
  if (!plain) return false
  return compare(plain, storedHash)
}