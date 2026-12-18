import { target } from '../lib/helpers.js';

export default {
  name: 'kick',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Remove a member (reply/mention)',
  run: async (c) => {
    const t = target(c);
    if (!t) return c.reply('Reply to or mention the member to remove.');
    await c.sock.groupParticipantsUpdate(c.jid, [t], 'remove');
  },
};
