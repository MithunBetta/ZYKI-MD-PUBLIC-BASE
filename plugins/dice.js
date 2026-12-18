export default {
  name: 'dice',
  category: 'Fun',
  desc: 'Roll a dice',
  run: (c) => c.reply(`🎲 You rolled *${1 + Math.floor(Math.random() * 6)}*`),
};
