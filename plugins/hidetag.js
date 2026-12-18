export default {
  name: 'hidetag',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Mention everyone silently',
  run: async (c) => {
    const meta = await c.sock.groupMetadata(c.jid);
    await c.sock.sendMessage(c.jid, {
      text: c.text || '👋',
      mentions: meta.participants.map((p) => p.id),
    });
  },
};
