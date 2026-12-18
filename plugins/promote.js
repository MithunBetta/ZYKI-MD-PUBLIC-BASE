import { target } from '../lib/helpers.js';

export default {
  name: 'promote',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Make a member admin',
  run: async (c) => {
    const t = target(c);
    if (!t) return c.reply('Reply to or mention the member.');
    await c.sock.groupParticipantsUpdate(c.jid, [t], 'promote');
  },
};
