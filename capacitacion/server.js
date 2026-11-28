import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const HOST = '127.0.0.1';
const INITIAL_PORT = 3000;
const BASE_DIR = __dirname;
const DIST_DIR = path.resolve(BASE_DIR, 'dist');
const DATA_DIR = path.resolve(BASE_DIR, 'data');
const ANALYTICS_FILE = path.join(DATA_DIR, 'evaluaciones-censadas.json');

const MISSING_BUILD_HTML = `<!DOCTYPE html>
<html lang="es"><head><meta charset="UTF-8"><title>Falta compilar</title></head>
<body style="font-family:sans-serif;max-width:640px;margin:60px auto;line-height:1.6">
<h1>Falta compilar el proyecto</h1>
<p>Este servidor muestra la versión compilada (carpeta <code>dist/</code>), que todavía no existe.</p>
<pre style="background:#f1f5f9;padding:12px;border-radius:8px">npm install
npm run build</pre>
<p>O usá el modo desarrollo de Vite: <code>npm run dev</code></p>
</body></html>`;

const SECURITY_HEADERS = {
  'X-Content-Type-Options': 'nosniff',
  'X-Frame-Options': 'SAMEORIGIN',
  'Referrer-Policy': 'strict-origin-when-cross-origin',
  'Permissions-Policy': 'geolocation=(), microphone=(), camera=()',
  'Cache-Control': 'no-cache'
};

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.mp3': 'audio/mpeg',
  '.m4a': 'audio/mp4',
  '.wav': 'audio/wav',
  '.mp4': 'video/mp4',
  '.txt': 'text/plain; charset=utf-8',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf'
};

function readAnalyticsStore() {
  try {
    if (!fs.existsSync(ANALYTICS_FILE)) {
      return { sessions: [] };
    }
    const raw = fs.readFileSync(ANALYTICS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed?.sessions) ? parsed : { sessions: [] };
  } catch {
    return { sessions: [] };
  }
}

function writeAnalyticsStore(store) {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(ANALYTICS_FILE, JSON.stringify(store, null, 2), 'utf-8');
  } catch {
    // Non-fatal if filesystem is read-only
  }
}

function handleAnalyticsApi(req, res) {
  if (req.method === 'GET') {
    const store = readAnalyticsStore();
    res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(store));
    return;
  }

  if (req.method === 'DELETE') {
    writeAnalyticsStore({ sessions: [] });
    res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify({ ok: true, sessions: [] }));
    return;
  }

  if (req.method === 'POST') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      if (body.length > 256 * 1024) req.destroy();
    });
    req.on('end', () => {
      try {
        const payload = JSON.parse(body || '{}');
        const incoming = payload?.session;
        const store = readAnalyticsStore();
        if (incoming && typeof incoming.sessionId === 'string') {
          const idx = store.sessions.findIndex((s) => s.sessionId === incoming.sessionId);
          if (idx >= 0) {
            store.sessions[idx] = incoming;
          } else {
            store.sessions.push(incoming);
          }
          writeAnalyticsStore(store);
        }
        res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: true }));
      } catch {
        res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
        res.end(JSON.stringify({ ok: false }));
      }
    });
    return;
  }

  res.writeHead(405, { ...SECURITY_HEADERS, 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify({ error: 'Method not allowed' }));
}

function serveFile(req, res) {
  let reqPath;
  try {
    reqPath = decodeURIComponent((req.url || '/').split('?')[0]);
  } catch {
    res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('400 Solicitud inválida');
    return;
  }

  if (reqPath === '/api/analytics') {
    handleAnalyticsApi(req, res);
    return;
  }

  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('405 Método no permitido');
    return;
  }

  // dist/ se verifica en cada petición: nunca se sirve el código fuente sin compilar
  if (!fs.existsSync(path.join(DIST_DIR, 'index.html'))) {
    res.writeHead(503, { ...SECURITY_HEADERS, 'Content-Type': 'text/html; charset=utf-8' });
    res.end(MISSING_BUILD_HTML);
    return;
  }

  if (reqPath.includes('\0')) {
    res.writeHead(400, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('400 Solicitud inválida');
    return;
  }

  if (reqPath === '/' || reqPath === '') {
    reqPath = '/index.html';
  }

  const relativePath = reqPath.replace(/^[/\\]+/, '');
  const safePath = path.resolve(DIST_DIR, relativePath);
  if (safePath !== DIST_DIR && !safePath.startsWith(DIST_DIR + path.sep)) {
    res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('403 Forbidden');
    return;
  }

  fs.stat(safePath, (err, stats) => {
    if (err) {
      res.writeHead(404, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('404 Archivo no encontrado');
      return;
    }

    let filePath = safePath;
    if (stats.isDirectory()) {
      filePath = path.join(safePath, 'index.html');
      if (!fs.existsSync(filePath)) {
        res.writeHead(403, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('403 Listado de directorio deshabilitado');
        return;
      }
    }

    const ext = path.extname(filePath).toLowerCase();
    const contentType = MIME_TYPES[ext] || 'application/octet-stream';

    fs.readFile(filePath, (readErr, content) => {
      if (readErr) {
        res.writeHead(500, { ...SECURITY_HEADERS, 'Content-Type': 'text/plain; charset=utf-8' });
        res.end('500 Error interno del servidor');
        return;
      }
      res.writeHead(200, { ...SECURITY_HEADERS, 'Content-Type': contentType });
      res.end(req.method === 'HEAD' ? undefined : content);
    });
  });
}

function startServer(port) {
  const server = http.createServer(serveFile);

  server.once('error', (err) => {
    if (err.code === 'EADDRINUSE' && port < 3050) {
      startServer(port + 1);
    } else {
      console.error('Error al iniciar el servidor:', err);
    }
  });

  server.once('listening', () => {
    const url = `http://localhost:${port}`;
    console.log('======================================================');
    console.log('  SERVIDOR UGOKE CAPACITACION ACTIVO (ES MODULE)');
    console.log(`  Accede en tu navegador a: ${url}`);
    console.log('======================================================');
  });

  server.listen(port, HOST);
}

startServer(INITIAL_PORT);
