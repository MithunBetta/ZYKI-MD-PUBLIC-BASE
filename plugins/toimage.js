import { mediaBuffer } from '../lib/helpers.js';

export default {
  name: 'toimage',
  aliases: ['img'],
  category: 'Media',
  desc: 'Sticker to image (reply to sticker)',
  run: async (c) => {
    const m = await mediaBuffer(c);
    if (!m) return c.reply('Reply to a sticker.');
    const sharp = (await import('sharp')).default;
    await c.sock.sendMessage(
      c.jid,
      { image: await sharp(m.buffer).png().toBuffer() },
      { quoted: c.msg },
    );
  },
};
