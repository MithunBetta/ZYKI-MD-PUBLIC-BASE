import { pick, FACTS } from '../lib/helpers.js';

export default {
  name: 'fact',
  category: 'Fun',
  desc: 'Random fact',
  run: (c) => c.reply(`🧠 ${pick(FACTS)}`),
};
