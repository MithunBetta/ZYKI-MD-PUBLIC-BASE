export default {
  name: 'leave',
  category: 'Group',
  group: true,
  owner: true,
  desc: 'Bot leaves the group',
  run: async (c) => {
    await c.reply('👋 Bye!');
    await c.sock.groupLeave(c.jid);
  },
};
