import fs from 'node:fs';
import path from 'node:path';

// Where the WhatsApp auth state lives.
//
// On a VPS/Termux you can just delete the sessions/ folder to
// pair again. On Railway/Heroku/Render there is no shell access
// to that folder, so two environment variables do the same job:
//
//   SESSION_DIR=/data/sessions   put the session on a mounted
//                                volume so it survives redeploys
//   SESSION_ID=2                 use a fresh sub-folder; change
//                                the value to start pairing over
//   RESET_SESSION=true           delete the session on startup,
//                                then remove the variable again
//                                after pairing (or every restart
//                                will wipe the new session too)
export function sessionPath(config) {
  const base = config.sessionDir || 'sessions';
  const id = String(config.sessionId || '').replace(/[^A-Za-z0-9_-]/g, '');
  return id ? path.join(base, id) : base;
}

let prepared = false;

export function prepareSession(config, log = console.log) {
  const dir = sessionPath(config);
  // Only reset once per process: start() runs again on reconnect
  // (including the 515 restart right after pairing is accepted),
  // and wiping then would delete the brand-new session.
  if (config.resetSession && !prepared) {
    fs.rmSync(dir, { recursive: true, force: true });
    log(`🧹 RESET_SESSION is on — deleted old session in ${dir}`);
    log('⚠️  Remove RESET_SESSION (or set it to false) after pairing,');
    log('   otherwise every restart will delete the new session too.');
  }
  prepared = true;
  fs.mkdirSync(dir, { recursive: true });
  return dir;
}
