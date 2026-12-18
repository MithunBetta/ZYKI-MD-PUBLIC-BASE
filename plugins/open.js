export default {
  name: 'open',
  aliases: ['unmute'],
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Everyone can message',
  run: async (c) => {
    await c.sock.groupSettingUpdate(c.jid, 'not_announcement');
    return c.reply('🔓 Group opened.');
  },
};
