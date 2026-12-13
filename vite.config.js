import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import fs from 'node:fs'
import path from 'node:path'

// Progress is saved to this file so it is the same in every browser.
const PROGRESS_FILE = path.resolve('data/progress.json')

function progressApi() {
  const handler = (req, res, next) => {
    if (req.url !== '/api/progress') return next()
    if (req.method === 'GET') {
      res.setHeader('Content-Type', 'application/json')
      res.end(fs.existsSync(PROGRESS_FILE) ? fs.readFileSync(PROGRESS_FILE, 'utf8') : 'null')
      return
    }
    if (req.method === 'PUT') {
      let body = ''
      req.on('data', (c) => (body += c))
      req.on('end', () => {
        try {
          JSON.parse(body) // refuse to write anything that is not valid JSON
          fs.mkdirSync(path.dirname(PROGRESS_FILE), { recursive: true })
          // Write to a temp file then rename, so a crash mid-write cannot corrupt the record.
          fs.writeFileSync(PROGRESS_FILE + '.tmp', body)
          fs.renameSync(PROGRESS_FILE + '.tmp', PROGRESS_FILE)
          res.end('{"ok":true}')
        } catch {
          res.statusCode = 400
          res.end('{"ok":false}')
        }
      })
      return
    }
    next()
  }
  return {
    name: 'progress-api',
    // Braces matter: returning a function from these hooks makes Vite treat it as a post-hook.
    configureServer(server) {
      server.middlewares.use(handler)
    },
    configurePreviewServer(server) {
      server.middlewares.use(handler)
    },
  }
}

export default defineConfig({
  plugins: [react(), progressApi()],
  // Fixed port: if it is taken, fail instead of silently moving to another one.
  server: { port: 5173, strictPort: true },
  preview: { port: 5173, strictPort: true },
})
