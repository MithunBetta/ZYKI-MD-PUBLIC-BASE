import { pick } from '../lib/helpers.js';

export default {
  name: 'pick',
  aliases: ['choose'],
  category: 'Fun',
  desc: 'pick a, b, c — choose one',
  run: (c) => {
    const o = c.text
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
    return c.reply(
      o.length ? `🎯 I pick: *${pick(o)}*` : 'Usage: .pick tea, coffee, juice',
    );
  },
};
