import { pick, TRUTHS } from '../lib/helpers.js';

export default {
  name: 'truth',
  category: 'Fun',
  desc: 'Truth question',
  run: (c) => c.reply(`🤔 ${pick(TRUTHS)}`),
};
