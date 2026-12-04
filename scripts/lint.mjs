import { spawnSync } from 'node:child_process'
import { existsSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const eslintConfig = path.join(root, 'config', 'eslint.config.js')

function resolveEslintBin() {
  const candidates = [
    path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js'),
    path.join(root, 'config', 'node_modules', 'eslint', 'bin', 'eslint.js'),
  ]
  const found = candidates.find((p) => existsSync(p))
  if (!found) {
    console.error('ESLint não encontrado. Execute npm install na raiz do projeto.')
    process.exit(1)
  }
  return found
}

const eslintBin = resolveEslintBin()

const result = spawnSync(
  process.execPath,
  [eslintBin, '--config', eslintConfig, 'src', 'e2e'],
  { cwd: root, stdio: 'inherit' },
)

process.exit(result.status ?? 1)