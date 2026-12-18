import { calc } from '../lib/helpers.js';

export default {
  name: 'calc',
  category: 'Tools',
  desc: 'Calculator: .calc 2+3*4',
  run: (c) => {
    try {
      return c.reply(`🧮 ${c.text} = *${calc(c.text)}*`);
    } catch {
      return c.reply('Usage: .calc 2+3*4');
    }
  },
};
