/// <reference types="vitest/config" />
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// Brickwords (game/) is its own Vite app on 5174, served under /brickwords/.
// In production CloudFront routes that path to the game's bucket; locally this
// proxy plays the same role, so the CV's project link works in dev too.
// Without it, /brickwords/ falls through to this app's index.html and you just
// see the CV again.
const BRICKWORDS_DEV_SERVER = 'http://localhost:5174'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      '/brickwords': {
        target: BRICKWORDS_DEV_SERVER,
        ws: true,
        configure: (proxy) => {
          proxy.on('error', (_err, _req, res) => {
            // For websocket upgrades `res` is a raw socket, not an HTTP response.
            if (!('writeHead' in res) || res.headersSent) return
            res.writeHead(502, { 'content-type': 'text/plain; charset=utf-8' })
            res.end(
              `Brickwords isn't running on ${BRICKWORDS_DEV_SERVER}.\n` +
                'Start both apps with `yarn dev`, or just the game with `yarn dev:game`.\n',
            )
          })
        },
      },
    },
  },
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test/setup.ts'],
  },
})
