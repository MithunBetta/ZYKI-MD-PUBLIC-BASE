export default {
  name: 'reverse',
  category: 'Tools',
  desc: 'Reverse text',
  run: (c) => c.reply([...c.text].reverse().join('') || 'Give some text.'),
};
