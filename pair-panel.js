'use strict';

const attempts = new Map();
const refreshes = new Map();
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const REFRESH_COOLDOWN_MS = 25000;

const fs = require('node:fs');
const path = require('node:path');
const PAGE = fs.readFileSync(path.join(__dirname, 'public', 'pair-panel.html'), 'utf8');

function send(res, status, data) {
  res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
  res.end(JSON.stringify(data));
}

function rateAllowed(ip) {
  const now = Date.now();
  const recent = (attempts.get(ip) || []).filter(t => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) return false;
  recent.push(now);
  attempts.set(ip, recent);
  if (attempts.size > 1500) {
    for (const [key, values] of attempts) if (!values.length || now - values[values.length - 1] > WINDOW_MS) attempts.delete(key);
  }
  return true;
}

function readBody(req, res, callback) {
  let raw = '';
  let tooLarge = false;
  req.on('data', chunk => {
    if (tooLarge) return;
    raw += chunk;
    if (raw.length > 4096) {
      tooLarge = true;
      send(res, 413, { error: 'درخواست بیش از حد بزرگ است. / Request too large.' });
      req.destroy();
    }
  });
  req.on('end', async () => {
    if (tooLarge) return;
    try { await callback(JSON.parse(raw || '{}')); }
    catch (error) { send(res, 400, { error: error.message || 'درخواست نامعتبر است. / Invalid request.' }); }
  });
}

function createPairPanel({ createSession, refreshPairingCode, getSessionStatus }) {
  return async function handle(req, res) {
    let parsed;
    try { parsed = new URL(req.url || '/', 'http://localhost'); }
    catch { parsed = new URL('/', 'http://localhost'); }
    const pathname = parsed.pathname;
    if (pathname === '/pair' || pathname === '/pair/') {
      if (req.method !== 'GET') { res.writeHead(405); return res.end(); }
      res.writeHead(200, { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff', 'content-security-policy': "default-src 'self'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'" });
      res.end(PAGE);
      return true;
    }
    if (pathname === '/pair/api/status') {
      if (req.method !== 'GET') { send(res, 405, { error: 'Method not allowed' }); return true; }
      const id = parsed.searchParams.get('sessionId') || '';
      if (!/^[a-f0-9-]{36}$/i.test(id)) { send(res, 400, { error: 'شناسه نشست نامعتبر است. / Invalid session ID.' }); return true; }
      const session = getSessionStatus(id);
      if (!session) { send(res, 404, { error: 'نشست پیدا نشد. / Session not found.' }); return true; }
      send(res, 200, { session, connected: session.status === 'online' });
      return true;
    }
    if (pathname !== '/pair/api/create' && pathname !== '/pair/api/refresh') return false;
    if (req.method !== 'POST') { send(res, 405, { error: 'Method not allowed' }); return true; }

    if (pathname === '/pair/api/create') {
      const ip = String(req.socket?.remoteAddress || 'unknown');
      if (!rateAllowed(ip)) { send(res, 429, { error: 'از این اتصال درخواست زیادی فرستاده شده است. یک ساعت بعد دوباره تلاش کن. / Rate limit reached; try again later.' }); return true; }
      readBody(req, res, async data => {
        const result = await createSession(data.phoneNumber, data.ownerNumber);
        send(res, 201, result);
      });
      return true;
    }

    readBody(req, res, async data => {
      const id = String(data.sessionId || '');
      if (!/^[a-f0-9-]{36}$/i.test(id)) throw new Error('شناسه نشست نامعتبر است. / Invalid session ID.');
      const now = Date.now();
      const last = refreshes.get(id) || 0;
      if (now - last < REFRESH_COOLDOWN_MS) throw new Error('برای کد تازه چند لحظه صبر کن. / Please wait before requesting another code.');
      refreshes.set(id, now);
      const result = await refreshPairingCode(id);
      if (result.connected) refreshes.delete(id);
      if (refreshes.size > 1500) {
        for (const [key, time] of refreshes) if (now - time > WINDOW_MS) refreshes.delete(key);
      }
      send(res, 200, result);
    });
    return true;
  };
}

module.exports = { createPairPanel };
