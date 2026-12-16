'use strict';

const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

const DATA_FILE = path.resolve(process.env.SESSIONS_FILE || 'data/sessions.json');
const ROOT = path.resolve(process.env.SESSIONS_DIR || 'sessions');
const MAX_SESSIONS = Math.max(1, Math.min(25, Number.parseInt(process.env.MAX_SESSIONS || '5', 10) || 5));
const sessions = new Map();
let saveQueue = Promise.resolve();
let baileysPromise;

function cleanNumber(value) {
  return String(value || '').replace(/[^0-9]/g, '');
}

function publicSession(session) {
  return {
    id: session.id,
    phoneNumber: session.phoneNumber,
    status: session.status,
    mode: session.mode,
    createdAt: session.createdAt,
    connectedAt: session.connectedAt || null
  };
}

async function persist() {
  const rows = [...sessions.values()].map(s => ({
    id: s.id, phoneNumber: s.phoneNumber, ownerNumber: s.ownerNumber,
    mode: s.mode, createdAt: s.createdAt
  }));
  saveQueue = saveQueue.catch(() => {}).then(async () => {
    await fs.mkdir(path.dirname(DATA_FILE), { recursive: true });
    const temp = DATA_FILE + '.tmp';
    await fs.writeFile(temp, JSON.stringify(rows, null, 2), { mode: 0o600 });
    await fs.rename(temp, DATA_FILE);
  });
  return saveQueue;
}

async function load(onMessage, onParticipants, logger) {
  await fs.mkdir(ROOT, { recursive: true, mode: 0o700 });
  let rows = [];
  try { rows = JSON.parse(await fs.readFile(DATA_FILE, 'utf8')); }
  catch (error) { if (error.code !== 'ENOENT') throw error; }
  if (!Array.isArray(rows)) throw new Error('Invalid sessions registry file');
  for (const row of rows.slice(0, MAX_SESSIONS)) {
    if (!row || !/^[a-f0-9-]{36}$/i.test(row.id)) continue;
    const phoneNumber = cleanNumber(row.phoneNumber);
    if (!phoneNumber) continue;
    const session = {
      id: row.id, phoneNumber, ownerNumber: cleanNumber(row.ownerNumber),
      mode: ['public', 'private'].includes(row.mode) ? row.mode : 'private',
      createdAt: row.createdAt || new Date().toISOString(),
      status: 'starting', socket: null, reconnectTimer: null,
      onMessage, onParticipants, logger
    };
    sessions.set(session.id, session);
    await connect(session);
  }
}

async function getBaileys() {
  if (!baileysPromise) baileysPromise = import('@whiskeysockets/baileys');
  return baileysPromise;
}

async function connect(session) {
  if (session.closing || session.socket) return;
  if (session.connecting) return session.connecting;
  const attempt = connectOnce(session);
  session.connecting = attempt;
  try {
    return await attempt;
  } finally {
    if (session.connecting === attempt) session.connecting = null;
  }
}

async function connectOnce(session) {
  if (session.closing || session.socket) return;
  const baileys = await getBaileys();
  if (session.closing) return;
  const makeWASocket = baileys.default;
  const { useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = baileys;
  const authDir = path.join(ROOT, session.id);
  await fs.mkdir(authDir, { recursive: true, mode: 0o700 });
  if (session.closing) return;
  const auth = await useMultiFileAuthState(authDir);
  if (session.closing) return;
  session.auth = auth;
  const versionInfo = await fetchLatestBaileysVersion();
  if (session.closing) return;
  const socket = makeWASocket({
    version: versionInfo.version, auth: auth.state,
    logger: session.logger.child({ level: 'silent', sessionId: session.id }),
    browser: ['RAHMAN-ANTI', 'Chrome', '1.0.0'],
    markOnlineOnConnect: false, syncFullHistory: false
  });
  session.socket = socket;
  session.status = auth.state.creds.registered ? 'connecting' : 'pairing';
  socket.ev.on('creds.update', auth.saveCreds);
  socket.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const message of messages) {
      try { await session.onMessage(message, session); }
      catch (error) { session.logger.error({ error, sessionId: session.id }, 'Multi-session message handler failed'); }
    }
  });
  socket.ev.on('group-participants.update', update => {
    Promise.resolve(session.onParticipants(socket, update, session))
      .catch(error => session.logger.error({ error, sessionId: session.id }, 'Multi-session participant handler failed'));
  });
  socket.ev.on('connection.update', update => {
    if (session.resolvePairingReady && (update.connection === 'connecting' || update.qr)) {
      session.resolvePairingReady(true);
    }
    if (update.connection === 'close' && session.rejectPairingReady) {
      const code = update.lastDisconnect?.error?.output?.statusCode;
      session.rejectPairingReady(new Error(`اتصال واتساپ پیش از آماده‌شدن قطع شد (کد ${code || 'نامشخص'}). / WhatsApp disconnected before pairing was ready (code ${code || 'unknown'}).`));
    }
    if (update.connection === 'open') {
      session.status = 'online';
      session.connectedAt = new Date().toISOString();
      session.logger.info({ sessionId: session.id }, 'Multi-session WhatsApp connected.');
      if (!session.activationNoticeSent && session.ownerNumber) {
        session.activationNoticeSent = true;
        const notice = [
          '✦ ʀᴀʜᴍᴀɴ-ᴍᴅ ᴄᴏɴɴᴇᴄᴛᴇᴅ ✅',
          '',
          '━━━〔 ✦ ᴀᴄᴛɪᴠᴇ ✦ 〕━━━',
          '',
          '│ ⚡ sᴛᴀᴛᴜs : *ᴀᴄᴛɪᴠᴀᴛᴇᴅ*',
          '│ 🤖 ʙᴏᴛ : *RAHMAN-ANTI*',
          '│ 📜 ᴛʏᴘᴇ .menu',
          '│ 🔢 ᴠᴇʀsɪᴏɴ : *v-7.1.0*',
          '───────────────',
          '',
          '> *ᴘᴏᴡᴇʀᴇᴅ ʙʏ ʀᴀɪs ʀᴀʜᴍᴀɴ*'
        ].join('\n');
        require('sharp')(require('node:fs').readFileSync(__dirname + '/assets/rahman-connected.svg'))
          .png()
          .toBuffer()
          .then(image => socket.sendMessage(session.ownerNumber + '@s.whatsapp.net', {
            image, mimetype: 'image/png', caption: notice
          }))
          .catch(error => session.logger.warn({ error, sessionId: session.id }, 'Could not send activation image and notice'));
      }
    }
    if (update.connection === 'close') {
      session.socket = null;
      const status = update.lastDisconnect?.error?.output?.statusCode;
      session.status = status === DisconnectReason.loggedOut ? 'loggedOut' : 'offline';
      if (status !== DisconnectReason.loggedOut && !session.closing && !session.reconnectTimer) {
        session.reconnectTimer = setTimeout(() => {
          session.reconnectTimer = null;
          connect(session).catch(error => session.logger.error({ error, sessionId: session.id }, 'Multi-session reconnect failed'));
        }, 4000);
      }
    }
  });
  return { auth, socket };
}

async function create(phoneValue, onMessage, onParticipants, logger) {
  const phoneNumber = cleanNumber(phoneValue);
  // Each public pairing request owns only the WhatsApp account it is pairing.
  // A global OWNER_NUMBER is optional and must not block public pairing.
  const ownerNumber = phoneNumber;
  if (!/^\d{8,15}$/.test(phoneNumber)) throw new Error('شماره واتساپ باید با کد کشور و ۸ تا ۱۵ رقم باشد. / Enter 8–15 digits including country code.');
  const existing = [...sessions.values()].find(s => s.phoneNumber === phoneNumber);
  if (existing) {
    if (existing.auth?.state?.creds?.registered || existing.socket?.user) {
      return { session: publicSession(existing), pairingCode: null, message: 'این حساب از قبل متصل است. / This account is already linked.' };
    }
    if (existing.socket && existing.status !== 'offline' && !existing.closing) {
      try {
        const pairingCode = await existing.socket.requestPairingCode(phoneNumber);
        return { session: publicSession(existing), pairingCode, message: 'کد تازه ساخته شد؛ آن را فقط در واتساپ خود وارد کن. / A fresh code was generated; enter it only in your own WhatsApp.' };
      } catch (error) {
        existing.closing = true;
        if (existing.reconnectTimer) clearTimeout(existing.reconnectTimer);
        try { existing.socket?.end(error); } catch {}
        sessions.delete(existing.id);
        await fs.rm(path.join(ROOT, existing.id), { recursive: true, force: true }).catch(() => {});
        await persist();
      }
    } else {
      existing.closing = true;
      if (existing.reconnectTimer) clearTimeout(existing.reconnectTimer);
      try { existing.socket?.end(new Error('Replacing stale pairing session')); } catch {}
      sessions.delete(existing.id);
      await fs.rm(path.join(ROOT, existing.id), { recursive: true, force: true }).catch(() => {});
      await persist();
    }
  }
  if (sessions.size >= MAX_SESSIONS) throw new Error('ظرفیت اتصال‌ها تکمیل است. / Session capacity reached.');
  const session = {
    id: randomUUID(), phoneNumber, ownerNumber,
    mode: 'private', createdAt: new Date().toISOString(),
    status: 'starting', socket: null, reconnectTimer: null,
    onMessage, onParticipants, logger
  };
  sessions.set(session.id, session);
  await persist();
  let resolvePairingReady;
  let rejectPairingReady;
  let pairingReadySettled = false;
  session.pairingReady = new Promise((resolve, reject) => {
    resolvePairingReady = value => {
      if (pairingReadySettled) return;
      pairingReadySettled = true;
      resolve(value);
    };
    rejectPairingReady = error => {
      if (pairingReadySettled) return;
      pairingReadySettled = true;
      reject(error);
    };
  });
  session.resolvePairingReady = resolvePairingReady;
  session.rejectPairingReady = rejectPairingReady;
  const pairingReadyTimeout = setTimeout(() => {
    rejectPairingReady(new Error('اتصال واتساپ برای درخواست کد آماده نشد. / WhatsApp socket did not become ready for pairing.'));
  }, 20000);
  try {
    const result = await connect(session);
    if (result.auth.state.creds.registered || session.socket?.user) {
      return { session: publicSession(session), pairingCode: null, message: 'این شماره از قبل متصل است. / This number is already linked.' };
    }
    await session.pairingReady;
    // The "connecting" event can arrive before the underlying WebSocket is ready.
    // Give the handshake a short settling period, then verify this socket is still active.
    await new Promise(resolve => setTimeout(resolve, 5000));
    if (session.closing || session.socket !== result.socket || session.status === 'offline') {
      throw new Error('اتصال واتساپ پیش از درخواست کد بسته شد. / WhatsApp socket closed before the pairing-code request.');
    }
    const pairingCode = await result.socket.requestPairingCode(phoneNumber);
    return { session: publicSession(session), pairingCode, message: 'کد را فقط در بخش Linked devices واتساپ وارد کن. / Enter the code only in WhatsApp Linked devices.' };
  } catch (error) {
    session.closing = true;
    try { session.socket?.end(error); } catch {}
    sessions.delete(session.id);
    await fs.rm(path.join(ROOT, session.id), { recursive: true, force: true }).catch(() => {});
    await persist();
    throw error;
  } finally {
    clearTimeout(pairingReadyTimeout);
    session.resolvePairingReady = null;
    session.rejectPairingReady = null;
  }
}

async function refreshPairingCode(id) {
  const session = sessions.get(id);
  if (!session) throw new Error('نشست اتصال پیدا نشد؛ دوباره شماره را ثبت کن. / Pairing session not found; start again.');
  if (session.status === 'online' || session.socket?.user || session.auth?.state?.creds?.registered) {
    return { session: publicSession(session), connected: true, pairingCode: null, message: 'واتساپ متصل شد. / WhatsApp connected.' };
  }
  if (session.closing || !session.socket || session.status === 'offline') {
    throw new Error('اتصال سرور قطع شده؛ دوباره درخواست کد کن. / Pairing connection is no longer active; request a new session.');
  }
  const pairingCode = await session.socket.requestPairingCode(session.phoneNumber);
  return { session: publicSession(session), connected: false, pairingCode, message: 'کد تازه صادر شد؛ کد قبلی را کنار بگذار. / A fresh code was issued; discard the previous code.' };
}

async function remove(id) {
  const session = sessions.get(id);
  if (!session) return false;
  session.closing = true;
  if (session.reconnectTimer) clearTimeout(session.reconnectTimer);
  try { session.socket?.end(new Error('Session removed by owner')); } catch {}
  sessions.delete(id);
  await fs.rm(path.join(ROOT, id), { recursive: true, force: true });
  await persist();
  return true;
}

function list() { return [...sessions.values()].map(publicSession); }
function get(id) { const s = sessions.get(id); return s ? publicSession(s) : null; }
function getSession(id) { return sessions.get(id) || null; }
async function setMode(id, mode) {
  if (!['public', 'private'].includes(mode)) throw new Error('Invalid mode');
  const session = sessions.get(id);
  if (!session) throw new Error('Session not found');
  session.mode = mode;
  await persist();
  return mode;
}
function getMaxSessions() { return MAX_SESSIONS; }

async function closeAll() {
  for (const s of sessions.values()) {
    s.closing = true;
    if (s.reconnectTimer) clearTimeout(s.reconnectTimer);
    try { s.socket?.end(new Error('Server shutting down')); } catch {}
  }
}

module.exports = { load, create, refreshPairingCode, remove, list, get, getSession, setMode, getMaxSessions, closeAll };
