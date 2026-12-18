export default {
  name: 'setdesc',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Change group description',
  run: async (c) => {
    await c.sock.groupUpdateDescription(c.jid, c.text);
    return c.reply('✅ Description updated.');
  },
};
