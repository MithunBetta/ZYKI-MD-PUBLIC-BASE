export default {
  name: 'broadcast',
  aliases: ['bc'],
  category: 'Owner',
  owner: true,
  desc: 'Send a message to all groups',
  run: async (c) => {
    if (!c.text) return c.reply('Give the message.');
    const groups = Object.keys(await c.sock.groupFetchAllParticipating());
    for (const g of groups)
      await c.sock.sendMessage(g, { text: `📢 ${c.text}` });
    return c.reply(`✅ Sent to ${groups.length} groups.`);
  },
};
