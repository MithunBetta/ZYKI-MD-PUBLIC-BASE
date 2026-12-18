import { pick, QUOTES } from '../lib/helpers.js';

export default {
  name: 'quote',
  category: 'Fun',
  desc: 'Random quote',
  run: (c) => c.reply(`💬 ${pick(QUOTES)}`),
};
