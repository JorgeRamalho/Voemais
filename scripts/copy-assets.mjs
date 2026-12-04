import { cpSync, mkdirSync, existsSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const source = join(root, 'dist', 'assets')
const target = join(root, 'assets')

if (!existsSync(source)) {
  console.error('Build assets not found. Run "npm run build" first.')
  process.exit(1)
}

mkdirSync(target, { recursive: true })
cpSync(source, target, { recursive: true })
console.log('Copied dist/assets -> assets/')
