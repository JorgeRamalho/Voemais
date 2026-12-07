/**
 * Baixa fotos por destino (Pexels License) para public/images/deals.
 * IDs conferidos via página de busca do Pexels. Rode: node scripts/fetch-deal-images.mjs
 */
import { mkdirSync, writeFileSync, cpSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const publicDeals = join(root, 'public', 'images', 'deals')
const rootDeals = join(root, 'images', 'deals')

/** @param {number} id @param {number} w @param {number} h */
const pexels = (id, w = 900, h = 600) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&w=${w}&h=${h}&fit=crop`

/** @type {Record<string, string>} */
const DEAL_IMAGES = {
  // Guia dos destinos (rio-spotlight mantido manualmente — Pão de Açúcar / Baía)
  'salvador-spotlight.jpg': pexels(14059772, 900, 600),
  'maceio-spotlight.jpg': pexels(14669604, 900, 600),
  'gramado-spotlight.jpg': pexels(28890530, 900, 600),
  'lisboa-spotlight.jpg': pexels(16338751, 900, 600),
  'miami-spotlight.jpg': pexels(30224026, 900, 600),

  'h-rio-prime.jpg': pexels(37459523, 560, 387),
  'h-rio-barra.jpg': pexels(17929642, 560, 387),
  'h-recife.jpg': pexels(36283820, 560, 387),
  'h-maceio.jpg': pexels(14669604, 560, 387),
  'h-natal.jpg': pexels(35984843, 560, 387),

  'p-rio.jpg': pexels(33682178, 560, 387),
  'p-maceio.jpg': pexels(14669604, 560, 387),
  'p-recife.jpg': pexels(17298658, 560, 387),
  'p-natal.jpg': pexels(35984843, 560, 387),
  'p-lisboa.jpg': pexels(17165117, 560, 387),
  'p-miami.jpg': pexels(8221224, 560, 387),

  'pk-rio.jpg': pexels(35047465, 560, 387),
  'pk-maceio.jpg': pexels(14669604, 560, 600),
  'pk-natal.jpg': pexels(27926064, 560, 387),
  'pk-recife.jpg': pexels(40907074, 560, 387),
  'pk-sp.jpg': pexels(29927355, 560, 387),
  'pk-lisboa.jpg': pexels(23383930, 560, 387),
}

mkdirSync(publicDeals, { recursive: true })
const ua = 'VoeMais-asset-sync/1.0'

for (const [file, url] of Object.entries(DEAL_IMAGES)) {
  process.stdout.write(`Fetching ${file}... `)
  const res = await fetch(url, { headers: { 'User-Agent': ua }, redirect: 'follow' })
  if (!res.ok) {
    console.error(`FAIL HTTP ${res.status}`)
    process.exitCode = 1
    continue
  }
  const buf = Buffer.from(await res.arrayBuffer())
  if (buf.length < 8_000) {
    console.error(`FAIL (${buf.length} bytes)`)
    process.exitCode = 1
    continue
  }
  writeFileSync(join(publicDeals, file), buf)
  console.log(`ok (${Math.round(buf.length / 1024)} KB)`)
}

mkdirSync(rootDeals, { recursive: true })
cpSync(publicDeals, rootDeals, { recursive: true })
console.log('Espelhado public/images/deals -> images/deals')