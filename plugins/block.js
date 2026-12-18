import { target } from '../lib/helpers.js';

export default {
  name: 'block',
  category: 'Owner',
  owner: true,
  desc: 'Block a number',
  run: async (c) => {
    const t =
      target(c) ||
      (c.text.replace(/\D/g, '') &&
        `${c.text.replace(/\D/g, '')}@s.whatsapp.net`);
    if (!t) return c.reply('Mention or give a number.');
    await c.sock.updateBlockStatus(t, 'block');
    return c.reply('🚫 Blocked.');
  },
};
