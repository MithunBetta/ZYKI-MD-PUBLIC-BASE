export default {
  name: 'delete',
  aliases: ['del'],
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Delete a replied message',
  run: async (c) => {
    if (!c.quoted) return c.reply('Reply to the message to delete.');
    await c.sock.sendMessage(c.jid, { delete: c.quoted.key });
  },
};
