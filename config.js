import fs from 'node:fs';

// Tiny .env loader (no dependency). Real environment variables win.
try {
  for (const line of fs.readFileSync(new URL('./.env', import.meta.url), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)\s*$/);
    if (m && !(m[1] in process.env)) process.env[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
} catch { /* no .env file, fine */ }

const digits = (s) => String(s || '').replace(/\D/g, '');

export const config = {
  botName: process.env.BOT_NAME || 'My Bot',
  ownerName: process.env.OWNER_NAME || 'Your Name',
  ownerNumbers: (process.env.OWNER_NUMBERS || '').split(',').map(digits).filter(Boolean),
  phoneNumber: digits(process.env.PHONE_NUMBER),
  prefix: process.env.PREFIX || '.',
  port: Number(process.env.PORT || 3000),
  adminToken: process.env.ADMIN_TOKEN || '',
  timezone: process.env.TIMEZONE || 'Asia/Colombo',
  // Session storage (see lib/session.js). On Railway, mount a
  // volume and set SESSION_DIR to a folder inside it, e.g.
  // /data/sessions. Change SESSION_ID, or set RESET_SESSION=true
  // for one deploy, to pair again without deleting files by hand.
  sessionDir: process.env.SESSION_DIR || 'sessions',
  sessionId: process.env.SESSION_ID || '',
  resetSession: /^(1|true|yes)$/i.test(process.env.RESET_SESSION || ''),
};
