export default {
  name: 'groupinfo',
  aliases: ['ginfo'],
  category: 'Group',
  group: true,
  desc: 'Group information',
  run: async (c) => {
    const m = await c.sock.groupMetadata(c.jid);
    return c.reply(
      `👥 *${m.subject}*\nMembers: ${m.participants.length}\nCreated: ${new Date(m.creation * 1000).toLocaleDateString('en-GB')}\n${m.desc || ''}`,
    );
  },
};
