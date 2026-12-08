import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { IncomingMessage, ServerResponse } from 'node:http'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import { handleAuthRoute } from '../api/_lib/auth-handlers'
import { handleBookingRoute } from '../api/_lib/booking-handlers'
import { handleReservationsRoute } from '../api/_lib/reservations-handlers'
import { hasDatabaseUrl, runMigrations } from '../api/_lib/db'
import { corsPreflight, jsonError, sendJson } from '../api/_lib/http'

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

async function handleDevApi(
  req: IncomingMessage,
  res: ServerResponse,
  next: (err?: unknown) => void,
) {
  const pathname = (req.url ?? '').split('?')[0] ?? ''
  const isAuth = pathname.startsWith('/api/auth/')
  const isBooking =
    pathname === '/api/flights/search' ||
    pathname === '/api/hotels/search' ||
    pathname === '/api/contact'
  const isReservations = pathname === '/api/reservations'
  if (!isAuth && !isBooking && !isReservations) {
    next()
    return
  }
  try {
    let handled = false
    if (isAuth) handled = await handleAuthRoute(req, res, pathname)
    if (!handled && isBooking) handled = await handleBookingRoute(req, res, pathname)
    if (!handled && isReservations) handled = await handleReservationsRoute(req, res, pathname)
    if (!handled) next()
  } catch (error) {
    next(error)
  }
}

async function handleDevMigrate(
  req: IncomingMessage,
  res: ServerResponse,
  next: (err?: unknown) => void,
) {
  const pathname = (req.url ?? '').split('?')[0] ?? ''
  if (pathname !== '/api/db/migrate') {
    next()
    return
  }
  if (corsPreflight(req, res)) return
  if (req.method !== 'POST') {
    jsonError(res, 405, 'Método não permitido')
    return
  }
  if (!hasDatabaseUrl()) {
    jsonError(res, 503, 'DATABASE_URL não configurada no ambiente local')
    return
  }
  try {
    await runMigrations()
    sendJson(res, 200, { ok: true, message: 'Schema aplicado com sucesso' })
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Falha na migração'
    jsonError(res, 500, message)
  }
}

function mockApiPlugin(): Plugin {
  return {
    name: 'mock-api',
    configureServer(server) {
      const googleClientId = readGoogleClientIdFromEnv(mergeBuildEnv(server.config.mode))

      server.middlewares.use(handleDevApi)
      server.middlewares.use(handleDevMigrate)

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
    host: true,
    port: 5173,
    strictPort: true,
    open: '/',
    allowedHosts: true,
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