export default {
  name: 'admins',
  category: 'Group',
  group: true,
  desc: 'List group admins',
  run: async (c) => {
    const meta = await c.sock.groupMetadata(c.jid);
    const a = meta.participants.filter((p) => p.admin);
    await c.sock.sendMessage(c.jid, {
      text: `👑 *Admins (${a.length})*\n${a.map((p) => '@' + p.id.split('@')[0]).join('\n')}`,
      mentions: a.map((p) => p.id),
    });
  },
};
