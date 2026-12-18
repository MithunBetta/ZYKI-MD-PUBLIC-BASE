import { target } from '../lib/helpers.js';

export default {
  name: 'demote',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Remove admin from a member',
  run: async (c) => {
    const t = target(c);
    if (!t) return c.reply('Reply to or mention the member.');
    await c.sock.groupParticipantsUpdate(c.jid, [t], 'demote');
  },
};
