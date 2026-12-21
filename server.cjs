// Run with Node.js 18 or later. The Windows launcher also opens the site.
'use strict';

const http = require('node:http');
const fs = require('node:fs/promises');
const path = require('node:path');
const { createHash } = require('node:crypto');
const { execFile } = require('node:child_process');
const snapshot = require('./assets/repos.json');

const host = '127.0.0.1';
const port = Number(process.env.PORT || 4173);
const openOnStart = process.argv.includes('--open');
const root = __dirname;
const instance = createHash('sha256').update(root).digest('hex').slice(0, 20);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.pdf': 'application/pdf',
  '.ttf': 'font/ttf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
};

const bundled = { ...snapshot, source: 'snapshot' };
let recentLive = null;
let lastRefresh = 0;
let refreshInFlight = null;

async function readGitHub() {
  const signal = AbortSignal.timeout(6500);
  const repos = [];
  for (let page = 1; ; page++) {
    const url = 'https://api.github.com/users/SakkuruBhomic/repos?type=owner&sort=updated&per_page=100&page=' + page;
    const result = await fetch(url, {
      signal,
      headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'Bhomic-Local-Portfolio' },
    });
    if (!result.ok) throw new Error('GitHub returned ' + result.status);
    const items = await result.json();
    if (!Array.isArray(items)) throw new Error('Invalid repository list');
    for (const repo of items) {
      repos.push({
        name: repo.name,
        description: repo.description,
        language: repo.language,
        url: repo.html_url,
        updated: repo.updated_at,
        stars: repo.stargazers_count,
      });
    }
    if (items.length < 100) break;
  }
  return { repos, asOf: new Date().toISOString().slice(0, 10), source: 'live' };
}

async function refreshGitHub() {
  if (recentLive && Date.now() - lastRefresh < 60000) return recentLive;
  if (!refreshInFlight) {
    refreshInFlight = readGitHub().then(data => {
      recentLive = data;
      lastRefresh = Date.now();
      return data;
    }).catch(() => ({
      ...bundled,
      message: 'GitHub refresh was unavailable. Showing the saved project list from ' + snapshot.asOf + '.',
    })).finally(() => { refreshInFlight = null; });
  }
  return refreshInFlight;
}

function send(req, res, status, type, body, extraHeaders = {}) {
  res.writeHead(status, {
    'Content-Type': type,
    'Content-Length': Buffer.byteLength(body),
    'Cache-Control': 'no-cache',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(req.method === 'HEAD' ? undefined : body);
}

function isUnderRoot(realPath) {
  const relative = path.relative(root, realPath);
  return relative !== '..' && !relative.startsWith('..' + path.sep) && !path.isAbsolute(relative);
}

async function handle(req, res) {
  const plain = (status, body, headers) => send(req, res, status, 'text/plain; charset=utf-8', body, headers);
  if (!/^(localhost|127\.0\.0\.1)(:\d+)?$/i.test(req.headers.host || '')) {
    return plain(400, 'Use the local portfolio address.');
  }
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return plain(405, 'Method not allowed.', { Allow: 'GET, HEAD' });
  }

  let url, pathname;
  try {
    url = new URL(req.url, 'http://127.0.0.1');
    pathname = decodeURIComponent(url.pathname);
  } catch {
    return plain(400, 'Invalid path.');
  }
  if (pathname === '/api/repos') {
    const data = url.searchParams.get('refresh') === '1' ? await refreshGitHub() : bundled;
    return send(req, res, 200, mime['.json'], JSON.stringify(data), {
      'Cache-Control': 'no-store',
      'X-Portfolio-Instance': instance,
    });
  }
  if (/[\\:\x00-\x1f]/.test(pathname) || pathname.split('/').some(part => part.startsWith('.'))) {
    return plain(404, 'Page not found.');
  }
  try {
    let realPath = await fs.realpath(path.join(root, pathname));
    if (!isUnderRoot(realPath)) return plain(404, 'Page not found.');
    if ((await fs.stat(realPath)).isDirectory()) {
      if (!pathname.endsWith('/')) {
        // Use a local absolute URL even when the request has multiple initial slashes.
        const location = 'http://' + req.headers.host + url.pathname + '/' + url.search;
        return plain(308, 'Open the directory index.', { Location: location });
      }
      realPath = await fs.realpath(path.join(realPath, 'index.html'));
      if (!isUnderRoot(realPath)) return plain(404, 'Page not found.');
    }
    const type = mime[path.extname(realPath).toLowerCase()];
    if (!type) return plain(404, 'Page not found.');
    const info = await fs.stat(realPath);
    if (!info.isFile()) return plain(404, 'Page not found.');
    const data = req.method === 'HEAD' ? '' : await fs.readFile(realPath);
    return send(req, res, 200, type, data, { 'Content-Length': info.size });
  } catch {
    return plain(404, 'Page not found.');
  }
}

function openBrowser(url) {
  if (!openOnStart || process.platform !== 'win32') return;
  execFile('rundll32.exe', ['url.dll,FileProtocolHandler', url], { windowsHide: true }, error => {
    if (error) console.log('Open the portfolio in your browser at ' + url);
  });
}

async function start() {
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('PORT must be 1 to 65535.');
  // On double-click, reuse this site if running or try a nearby free port.
  const lastPort = Math.min(65535, port + (openOnStart && !process.env.PORT ? 9 : 0));
  for (let candidate = port; candidate <= lastPort; candidate++) {
    const url = 'http://' + host + ':' + candidate + '/';
    const server = http.createServer((req, res) => {
      handle(req, res).catch(() => {
        if (!res.headersSent) send(req, res, 500, 'text/plain', 'The request could not be completed.');
        else res.destroy();
      });
    });
    try {
      await new Promise((resolve, reject) => {
        server.once('error', reject);
        server.listen(candidate, host, resolve);
      });
    } catch (error) {
      if (error.code !== 'EADDRINUSE') throw error;
      const existing = await fetch(url + 'api/repos', {
        method: 'HEAD', redirect: 'manual', signal: AbortSignal.timeout(1000),
      }).catch(() => null);
      if (existing?.headers.get('x-portfolio-instance') === instance) {
        console.log('Portfolio already running at ' + url);
        openBrowser(url);
        return;
      }
      if (candidate < lastPort) continue;
      throw new Error('Port ' + candidate + ' is in use. Set PORT to another port and start the portfolio again.');
    }
    console.log('Bhomic’s portfolio is running at ' + url);
    console.log('Close this window or press Ctrl+C to stop the server.');
    openBrowser(url);
    return;
  }
}

start().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
