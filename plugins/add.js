import { config } from '../config.js';

export default {
  name: 'add',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Add a number to the group',
  run: async (c) => {
    const n = c.text.replace(/\D/g, '');
    if (!n) return c.reply(`Usage: ${config.prefix}add 94770000000`);
    await c.sock.groupParticipantsUpdate(c.jid, [`${n}@s.whatsapp.net`], 'add');
  },
};
