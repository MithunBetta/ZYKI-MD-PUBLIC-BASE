export default {
  name: 'upper',
  category: 'Tools',
  desc: 'UPPERCASE text',
  run: (c) => c.reply(c.text.toUpperCase() || 'Give some text.'),
};
