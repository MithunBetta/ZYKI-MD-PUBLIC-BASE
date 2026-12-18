import { pick, JOKES } from '../lib/helpers.js';

export default {
  name: 'joke',
  category: 'Fun',
  desc: 'Random joke',
  run: (c) => c.reply(`😂 ${pick(JOKES)}`),
};
