#!/usr/bin/env node
/**
 * Expõe o Vite (5173) na rede local e via Cloudflare Quick Tunnel.
 * Pré-requisito: em outro terminal, `npm run dev` já rodando.
 */
import { spawn } from 'node:child_process'
import os from 'node:os'

function lanIpv4() {
  const nets = os.networkInterfaces()
  for (const entries of Object.values(nets)) {
    if (!entries) continue
    for (const net of entries) {
      if (net.family !== 'IPv4' && net.family !== 4) continue
      if (net.internal) continue
      return net.address
    }
  }
  return null
}

const lan = lanIpv4()
console.log('\n=== Voe Mais — acesso externo ===\n')
console.log('Certifique-se de que `npm run dev` está rodando.\n')
if (lan) {
  console.log(`  Rede Wi‑Fi (mesma rede):  http://${lan}:5173/`)
}
console.log('  Aguardando link público (Cloudflare)…\n')

const child = spawn(
  'npx',
  ['--yes', 'cloudflared', 'tunnel', '--url', 'http://127.0.0.1:5173'],
  { stdio: ['inherit', 'pipe', 'pipe'], shell: true, windowsHide: true },
)

let printed = false
function onLine(line) {
  process.stdout.write(line + '\n')
  const m = line.match(/https:\/\/[a-z0-9-]+\.trycloudflare\.com/i)
  if (m && !printed) {
    printed = true
    console.log('\n-------------------------------------------')
    console.log('  Abra no celular / outro PC (qualquer rede):')
    console.log(`  ${m[0]}`)
    console.log('-------------------------------------------\n')
  }
}

child.stdout.on('data', (buf) => {
  for (const line of buf.toString().split(/\r?\n/)) {
    if (line.trim()) onLine(line)
  }
})
child.stderr.on('data', (buf) => {
  for (const line of buf.toString().split(/\r?\n/)) {
    if (line.trim()) onLine(line)
  }
})

child.on('exit', (code) => process.exit(code ?? 1))

process.on('SIGINT', () => {
  child.kill('SIGTERM')
  process.exit(0)
})