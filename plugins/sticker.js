import { mediaBuffer, toSticker } from '../lib/helpers.js';

export default {
  name: 'sticker',
  aliases: ['s'],
  category: 'Media',
  desc: 'Image to sticker (reply to image)',
  run: async (c) => {
    const m = await mediaBuffer(c);
    if (!m || m.type !== 'imageMessage')
      return c.reply('Reply to an image with .sticker');
    await c.sock.sendMessage(
      c.jid,
      { sticker: await toSticker(m.buffer) },
      { quoted: c.msg },
    );
  },
};
