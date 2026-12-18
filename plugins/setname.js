export default {
  name: 'setname',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Change group name',
  run: async (c) => {
    if (!c.text) return c.reply('Give the new name.');
    await c.sock.groupUpdateSubject(c.jid, c.text);
  },
};
