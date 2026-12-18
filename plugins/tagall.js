export default {
  name: 'tagall',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'Mention everyone',
  run: async (c) => {
    const meta = await c.sock.groupMetadata(c.jid);
    const ids = meta.participants.map((p) => p.id);
    await c.sock.sendMessage(c.jid, {
      text: `${c.text || '📣 Everyone!'}\n\n${ids.map((i) => '@' + i.split('@')[0]).join(' ')}`,
      mentions: ids,
    });
  },
};
