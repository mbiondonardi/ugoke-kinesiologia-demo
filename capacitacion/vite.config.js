import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

const securityHeaders = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()'
};

function analyticsApiMiddleware() {
  const dataDir = path.resolve(process.cwd(), 'data');
  const filePath = path.join(dataDir, 'evaluaciones-censadas.json');

  const readStore = () => {
    try {
      if (!fs.existsSync(filePath)) return { sessions: [] };
      const parsed = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      return Array.isArray(parsed?.sessions) ? parsed : { sessions: [] };
    } catch {
      return { sessions: [] };
    }
  };

  const writeStore = (store) => {
    try {
      if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });
      fs.writeFileSync(filePath, JSON.stringify(store, null, 2), 'utf-8');
    } catch {
      // ignore if read-only
    }
  };

  return {
    name: 'ugoke-analytics-api',
    configureServer(server) {
      server.middlewares.use('/api/analytics', (req, res) => {
        res.setHeader('Content-Type', 'application/json; charset=utf-8');
        if (req.method === 'GET') {
          res.end(JSON.stringify(readStore()));
          return;
        }
        if (req.method === 'DELETE') {
          writeStore({ sessions: [] });
          res.end(JSON.stringify({ ok: true, sessions: [] }));
          return;
        }
        if (req.method === 'POST') {
          let body = '';
          req.on('data', (chunk) => {
            body += chunk;
          });
          req.on('end', () => {
            try {
              const payload = JSON.parse(body || '{}');
              const incoming = payload?.session;
              const store = readStore();
              if (incoming && typeof incoming.sessionId === 'string') {
                const idx = store.sessions.findIndex((s) => s.sessionId === incoming.sessionId);
                if (idx >= 0) store.sessions[idx] = incoming;
                else store.sessions.push(incoming);
                writeStore(store);
              }
              res.end(JSON.stringify({ ok: true }));
            } catch {
              res.statusCode = 400;
              res.end(JSON.stringify({ ok: false }));
            }
          });
          return;
        }
        res.statusCode = 405;
        res.end(JSON.stringify({ error: 'Method not allowed' }));
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), analyticsApiMiddleware()],
  // Rutas relativas: el build funciona en cualquier carpeta o subruta (GitHub Pages, Netlify, servidor propio)
  base: './',
  server: {
    host: '127.0.0.1',
    port: 3000,
    open: false,
    headers: securityHeaders
  },
  preview: {
    host: '127.0.0.1',
    port: 3000,
    headers: securityHeaders
  }
});
