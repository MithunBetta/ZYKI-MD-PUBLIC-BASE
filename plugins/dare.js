import { pick, DARES } from '../lib/helpers.js';

export default {
  name: 'dare',
  category: 'Fun',
  desc: 'Dare challenge',
  run: (c) => c.reply(`😈 ${pick(DARES)}`),
};
