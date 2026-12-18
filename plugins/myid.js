export default {
  name: 'myid',
  aliases: ['jid'],
  category: 'Main',
  desc: 'Your WhatsApp ID',
  run: (c) => c.reply(`🆔 ${c.sender}`),
};
