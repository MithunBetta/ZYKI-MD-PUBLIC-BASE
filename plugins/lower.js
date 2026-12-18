export default {
  name: 'lower',
  category: 'Tools',
  desc: 'lowercase text',
  run: (c) => c.reply(c.text.toLowerCase() || 'Give some text.'),
};
