import { cpSync, existsSync, mkdirSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = dirname(dirname(fileURLToPath(import.meta.url)))
const source = join(root, 'dist', 'assets')
const target = join(root, 'assets')
const publicImages = join(root, 'public', 'images')
const rootImages = join(root, 'images')

if (!existsSync(source)) {
  console.error('Build assets not found. Run "npm run build" first.')
  process.exit(1)
}

mkdirSync(target, { recursive: true })
cpSync(source, target, { recursive: true })
console.log('Copied dist/assets -> assets/')

if (existsSync(publicImages)) {
  mkdirSync(rootImages, { recursive: true })
  cpSync(publicImages, rootImages, { recursive: true })
  console.log('Copied public/images -> images/')
}