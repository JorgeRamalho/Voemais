export function nextMatricula(prefix = 'VM'): string {
  const year = new Date().getFullYear()
  const stamp = String(Date.now()).slice(-6)
  return `${prefix}-${year}-${stamp}`
}

export function matriculaFromGoogle(sub: string): string {
  const suffix = sub.replace(/\W/g, '').slice(-8) || String(Date.now()).slice(-8)
  return `VM-G-${suffix}`
}