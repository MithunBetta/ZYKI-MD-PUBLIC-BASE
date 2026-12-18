import { pick, EIGHT_BALL } from '../lib/helpers.js';

export default {
  name: '8ball',
  category: 'Fun',
  desc: 'Ask the magic 8-ball',
  run: (c) => c.reply(`🎱 ${pick(EIGHT_BALL)}`),
};
