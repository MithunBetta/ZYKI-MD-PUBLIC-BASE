export default {
  name: 'coinflip',
  aliases: ['flip'],
  category: 'Fun',
  desc: 'Flip a coin',
  run: (c) => c.reply(`🪙 *${Math.random() < 0.5 ? 'Heads' : 'Tails'}*`),
};
