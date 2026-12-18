export default {
  name: 'random',
  category: 'Tools',
  desc: 'Random number: .random 1 100',
  run: (c) => {
    const [a, b] = c.args.map(Number);
    const lo = Number.isFinite(a) ? a : 1,
      hi = Number.isFinite(b) ? b : 100;
    return c.reply(`🎲 *${lo + Math.floor(Math.random() * (hi - lo + 1))}*`);
  },
};
