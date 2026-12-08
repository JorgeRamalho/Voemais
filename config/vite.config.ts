import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

function readGoogleClientIdFromEnv(env: Record<string, string>): string {
  return (env.GOOGLE_CLIENT_ID ?? '').trim()
}

/** Vercel injeta no process.env; o .env local entra via loadEnv. */
function mergeBuildEnv(mode: string): Record<string, string> {
  const fromProcess = Object.fromEntries(
    Object.entries(process.env).filter((entry): entry is [string, string] => typeof entry[1] === 'string'),
  )
  return { ...loadEnv(mode, projectRoot, ''), ...fromProcess }
}

function mockApiPlugin(): Plugin {
  return {
    name: 'mock-api',
    configureServer(server) {
      const googleClientId = readGoogleClientIdFromEnv(mergeBuildEnv(server.config.mode))

      server.middlewares.use('/api/runtime-config', (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        res.setHeader('Content-Type', 'application/json')
        res.setHeader('Cache-Control', 'no-store')
        res.end(JSON.stringify({ googleClientId }))
      })
      server.middlewares.use('/api/health', (req, res) => {
        res.setHeader('Access-Control-Allow-Origin', '*')
        res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
        if (req.method === 'OPTIONS') {
          res.statusCode = 204
          res.end()
          return
        }
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ status: 'ok', service: 'voemais-api' }))
      })
      server.middlewares.use('/api/flights/search', (req, res) => {
        if (req.method !== 'POST') {
          res.statusCode = 405
          res.end()
          return
        }
        res.setHeader('Content-Type', 'application/json')
        res.end(JSON.stringify({ results: [], total: 0 }))
      })
    },
  }
}

export default defineConfig(({ mode }) => {
  const googleClientId = readGoogleClientIdFromEnv(mergeBuildEnv(mode))

  return {
  root: projectRoot,
  envDir: projectRoot,
  plugins: [react(), mockApiPlugin()],
  define: {
    'import.meta.env.GOOGLE_CLIENT_ID': JSON.stringify(googleClientId),
  },
  base: './',
  server: {
    host: '127.0.0.1',
    port: 5173,
    open: true,
  },
  preview: {
    port: 4173,
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    cssCodeSplit: true,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        manualChunks(id) {
          if (id.includes('node_modules/react-router') || id.includes('node_modules/react-dom') || id.includes('node_modules/react/')) {
            return 'vendor-react'
          }
        },
      },
    },
  },
  }
})