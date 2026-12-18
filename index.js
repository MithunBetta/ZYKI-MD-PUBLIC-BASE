// Simple single-bot WhatsApp bot. Pairing-code login, ~50 basic
// commands, no external APIs, no multi-tenant platform.
import readline from 'node:readline';
import express from 'express';
import pino from 'pino';
import makeWASocket, {
  Browsers,
  DisconnectReason,
  fetchLatestBaileysVersion,
  fetchLatestWaWebVersion,
  useMultiFileAuthState,
} from '@whiskeysockets/baileys';
import { config } from './config.js';
import { prepareSession } from './lib/session.js';
import { store } from './lib/store.js';
import { loadCommands } from './lib/loader.js';

const commands = await loadCommands();

const byName = new Map();
for (const cmd of commands) {
  byName.set(cmd.name, cmd);
  for (const a of cmd.aliases || []) byName.set(a, cmd);
}

let sock = null;
let connected = false;
let pairingCode = null;
let pairingNumber = config.phoneNumber || '';
let pairingRequested = false;
let pairingAttempts = 0;
let qrReady = false;
let restarting = false;
let codeWaiters = [];

const formatCode = (code) => (code && code.length === 8 ? `${code.slice(0, 4)}-${code.slice(4)}` : code);

function validNumber(number) {
  // Digits only, full international format with country code
  // (e.g. 9477XXXXXXX). No +, spaces, or leading 0.
  return /^\d{10,15}$/.test(number) && !number.startsWith('0');
}

// Request the pairing code ONLY once the socket is truly ready
// (the qr event). Asking earlier — e.g. after a fixed delay —
// gives a code WhatsApp never registered, so entering it on
// the phone does nothing. Each extra request also overwrites
// creds.pairingCode and invalidates the previous code.
async function maybeRequestPairingCode() {
  if (!qrReady || pairingRequested || connected) return;
  if (!pairingNumber) return; // website / terminal will supply it
  if (!validNumber(pairingNumber)) {
    console.log('❌ Phone number must be digits only with country code, e.g. 9477XXXXXXX');
    return;
  }
  pairingRequested = true;
  pairingAttempts += 1;
  try {
    // No custom code: WhatsApp/Baileys generates the standard
    // 8-character alphanumeric code (letters + digits).
    pairingCode = await sock.requestPairingCode(pairingNumber);
    console.log(`\n🔑 Pairing code: ${formatCode(pairingCode)}`);
    console.log('WhatsApp > Settings > Linked devices > Link with phone number instead\n');
    codeWaiters.splice(0).forEach((w) => w.resolve(pairingCode));
  } catch (err) {
    console.log(`⚠️ Pairing attempt ${pairingAttempts}/3 failed: ${err.message}`);
    if (pairingAttempts >= 3) {
      codeWaiters.splice(0).forEach((w) => w.reject(err));
    } else {
      pairingRequested = false; // retry on the next qr event
    }
  }
}

function waitForCode(timeoutMs = 30000) {
  if (pairingCode) return Promise.resolve(pairingCode);
  return new Promise((resolve, reject) => {
    const waiter = { resolve, reject };
    codeWaiters.push(waiter);
    setTimeout(() => {
      codeWaiters = codeWaiters.filter((w) => w !== waiter);
      reject(new Error('Timed out waiting for WhatsApp. Try again.'));
    }, timeoutMs);
  });
}

const digits = (jid) => String(jid || '').split('@')[0].split(':')[0].replace(/\D/g, '');
const isOwner = (jid) => config.ownerNumbers.includes(digits(jid)) || digits(jid) === digits(sock?.user?.id);

function textOf(msg) {
  const m = msg.message || {};
  return m.conversation || m.extendedTextMessage?.text || m.imageMessage?.caption || m.videoMessage?.caption || '';
}

async function handleMessage(msg) {
  const jid = msg.key.remoteJid;
  if (!jid || jid.endsWith('@newsletter')) return;

  // Auto status view / like
  if (jid === 'status@broadcast') {
    const s = store.get();
    if (s.statusView) await sock.readMessages([msg.key]).catch(() => {});
    if (s.statusLike) {
      await sock.sendMessage('status@broadcast', { react: { text: s.statusEmoji, key: msg.key } }).catch(() => {});
    }
    return;
  }

  const isGroup = jid.endsWith('@g.us');
  const sender = msg.key.participant || jid;
  const owner = isOwner(sender) || msg.key.fromMe;
  const text = textOf(msg).trim();

  // Antilink
  if (isGroup && !owner && store.group(jid).antilink && /https?:\/\/|chat\.whatsapp\.com/i.test(text)) {
    const meta = await sock.groupMetadata(jid).catch(() => null);
    const meAdmin = meta?.participants.some((p) => digits(p.id) === digits(sock.user.id) && p.admin);
    const senderAdmin = meta?.participants.some((p) => p.id === sender && p.admin);
    if (meAdmin && !senderAdmin) {
      await sock.sendMessage(jid, { delete: msg.key }).catch(() => {});
      return;
    }
  }

  if (!text.startsWith(config.prefix)) return;
  const [rawName, ...args] = text.slice(config.prefix.length).trim().split(/\s+/);
  const cmd = byName.get((rawName || '').toLowerCase());
  if (!cmd) return;

  const mode = store.get().mode;
  if (!owner && (mode === 'private' || (mode === 'group' && !isGroup) || (mode === 'dm' && isGroup))) return;
  if (cmd.owner && !owner) return reply(jid, msg, '👑 Owner only command.');
  if (cmd.group && !isGroup) return reply(jid, msg, '👥 This command works in groups only.');

  if (cmd.admin && isGroup && !owner) {
    const meta = await sock.groupMetadata(jid).catch(() => null);
    const senderAdmin = meta?.participants.some((p) => p.id === sender && p.admin);
    if (!senderAdmin) return reply(jid, msg, '👑 Group admins only.');
  }

  const quoted = msg.message?.extendedTextMessage?.contextInfo?.quotedMessage
    ? {
        key: {
          remoteJid: jid,
          id: msg.message.extendedTextMessage.contextInfo.stanzaId,
          participant: msg.message.extendedTextMessage.contextInfo.participant,
        },
        message: msg.message.extendedTextMessage.contextInfo.quotedMessage,
      }
    : null;

  const ctx = {
    sock, msg, jid, sender, isOwner: owner, isGroup, args, commands,
    text: args.join(' '), quoted,
    mentions: msg.message?.extendedTextMessage?.contextInfo?.mentionedJid || [],
    reply: (t) => reply(jid, msg, t),
  };
  try {
    await cmd.run(ctx);
  } catch (err) {
    console.error(`[${cmd.name}]`, err.message);
    await reply(jid, msg, '❌ Something went wrong.').catch(() => {});
  }
}

function reply(jid, msg, text) {
  return sock.sendMessage(jid, { text }, { quoted: msg });
}

async function askNumber() {
  if (config.phoneNumber) return config.phoneNumber;
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const answer = await new Promise((res) => rl.question('Enter bot phone number (country code, no +): ', res));
  rl.close();
  return answer.replace(/\D/g, '');
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState(prepareSession(config));
  const needsPairing = !state.creds.registered;
  // Current WA Web build — a retired build is refused with 405
  // and pairing fails for every number.
  let version;
  try {
    ({ version } = await fetchLatestWaWebVersion());
  } catch {
    ({ version } = await fetchLatestBaileysVersion());
  }
  sock = makeWASocket({
    version,
    auth: state,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: Browsers.ubuntu('Chrome'), // valid browser string — needed for pairing codes
  });
  restarting = false;
  qrReady = false;
  pairingRequested = false;

  // Register BEFORE any pairing request so pairingCode/me are saved.
  sock.ev.on('creds.update', saveCreds);

  if (needsPairing && !pairingNumber && process.stdin.isTTY) {
    pairingNumber = await askNumber();
    maybeRequestPairingCode();
  }

  sock.ev.on('connection.update', async ({ connection, lastDisconnect, qr }) => {
    if (qr && needsPairing) {
      qrReady = true;
      await maybeRequestPairingCode();
    }
    if (connection === 'open') {
      connected = true;
      pairingCode = null;
      console.log(`✅ ${config.botName} connected as ${digits(sock.user.id)}`);
    }
    if (connection === 'close') {
      connected = false;
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code === DisconnectReason.loggedOut) {
        console.log('❌ Logged out. To pair again: delete the sessions/ folder,');
        console.log('   or on Railway/Heroku set RESET_SESSION=true (or change');
        console.log('   SESSION_ID) in the variables and redeploy.');
        process.exit(1);
      }
      // 515 (restartRequired) comes right AFTER a successful
      // pairing — reconnect with the saved session to finish.
      const registered = state.creds.registered || code === DisconnectReason.restartRequired;
      if (!registered) {
        console.log(`❌ Connection closed before pairing finished (${code ?? 'unknown'}).`);
        console.log(code === 405
          ? 'WhatsApp temporarily blocked pairing for this number — wait a few hours, then try once.'
          : 'Delete the sessions/ folder (or set RESET_SESSION=true / change SESSION_ID on Railway) and restart to try again.');
        process.exit(1);
      }
      if (restarting) return;
      restarting = true;
      console.log(code === DisconnectReason.restartRequired
        ? '🔄 Pairing accepted — restarting connection…'
        : '🔄 Reconnecting...');
      try { sock.end(undefined); } catch { /* already closed */ }
      setTimeout(() => start().catch((err) => console.error('Reconnect failed:', err.message)), 3000);
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const msg of messages) await handleMessage(msg).catch((e) => console.error(e.message));
  });

  sock.ev.on('group-participants.update', async ({ id, participants, action }) => {
    if (action !== 'add' || !store.group(id).welcome) return;
    const meta = await sock.groupMetadata(id).catch(() => null);
    for (const p of participants) {
      await sock.sendMessage(id, {
        text: `👋 Welcome @${digits(p)} to *${meta?.subject || 'the group'}*!`,
        mentions: [p],
      }).catch(() => {});
    }
  });
}

// ---- Simple website: status + pairing (token protected) ----
const app = express();
app.use(express.json());
app.get('/', (_req, res) => {
  res.type('html').send(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${config.botName}</title><style>body{font-family:system-ui;background:#0f172a;color:#e2e8f0;display:grid;place-items:center;min-height:100vh;margin:0}
.card{background:#1e293b;padding:2rem;border-radius:1rem;max-width:22rem;width:90%}input,button{width:100%;padding:.7rem;margin:.4rem 0;border-radius:.5rem;border:0;box-sizing:border-box}
button{background:#22c55e;font-weight:700;cursor:pointer}</style></head><body><div class="card">
<h1>🤖 ${config.botName}</h1><p id="status">Checking...</p>
<input id="number" placeholder="Phone number (9477...)"><input id="token" type="password" placeholder="Admin token">
<button onclick="pair()">Get pairing code</button><p id="code"></p></div>
<script>
fetch('/api/status').then(r=>r.json()).then(d=>status.textContent=d.connected?'✅ Connected':'❌ Not connected');
async function pair(){const r=await fetch('/api/pair',{method:'POST',headers:{'Content-Type':'application/json'},
body:JSON.stringify({number:number.value,token:token.value})});const d=await r.json();
code.textContent=d.code?('🔑 '+d.code):('❌ '+(d.error||'Failed'));}
</script></body></html>`);
});
app.get('/api/status', (_req, res) => res.json({ bot: config.botName, connected, commands: commands.length }));
app.post('/api/pair', async (req, res) => {
  if (!config.adminToken) return res.status(403).json({ error: 'Web pairing disabled. Set ADMIN_TOKEN in .env' });
  if (req.body?.token !== config.adminToken) return res.status(401).json({ error: 'Wrong admin token' });
  if (connected) return res.json({ error: 'Already connected' });
  const number = String(req.body?.number || '').replace(/\D/g, '');
  if (!validNumber(number)) {
    return res.status(400).json({ error: 'Number must be digits only with country code, e.g. 9477XXXXXXX' });
  }
  if (pairingCode && pairingNumber === number) return res.json({ code: formatCode(pairingCode) });
  pairingNumber = number;
  pairingAttempts = 0;
  try {
    // Never call requestPairingCode directly here: it must wait
    // for the socket-ready (qr) moment, and repeat calls would
    // invalidate the code already shown.
    await maybeRequestPairingCode();
    const code = await waitForCode();
    res.json({ code: formatCode(code) });
  } catch (err) {
    res.status(500).json({ error: err.message || 'Could not get a pairing code. Try again.' });
  }
});
app.listen(config.port, () => console.log(`🌐 Website: http://localhost:${config.port}`));

start().catch((err) => {
  console.error('Failed to start:', err.message);
  process.exit(1);
});
