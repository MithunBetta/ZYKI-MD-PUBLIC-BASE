export default {
  name: 'link',
  aliases: ['invite'],
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Group invite link',
  run: async (c) =>
    c.reply(
      `🔗 https://chat.whatsapp.com/${await c.sock.groupInviteCode(c.jid)}`,
    ),
};
