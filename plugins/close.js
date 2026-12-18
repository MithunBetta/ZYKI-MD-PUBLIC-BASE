export default {
  name: 'close',
  aliases: ['mute'],
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Only admins can message',
  run: async (c) => {
    await c.sock.groupSettingUpdate(c.jid, 'announcement');
    return c.reply('🔒 Group closed.');
  },
};
