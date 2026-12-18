import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { mediaBuffer, ffmpeg } from '../lib/helpers.js';

export default {
  name: 'tomp3',
  category: 'Media',
  desc: 'Video/audio to mp3 (needs ffmpeg)',
  run: async (c) => {
    const m = await mediaBuffer(c);
    if (!m) return c.reply('Reply to a video or audio.');
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bot-'));
    const inp = path.join(dir, 'in'),
      out = path.join(dir, 'out.mp3');
    fs.writeFileSync(inp, m.buffer);
    try {
      await ffmpeg(['-y', '-i', inp, '-vn', '-codec:a', 'libmp3lame', out]);
      await c.sock.sendMessage(
        c.jid,
        { audio: fs.readFileSync(out), mimetype: 'audio/mpeg' },
        { quoted: c.msg },
      );
    } catch {
      await c.reply('❌ ffmpeg is not installed on this server.');
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  },
};
