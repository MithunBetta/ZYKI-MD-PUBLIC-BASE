import { uptime } from '../lib/helpers.js';

export default {
  name: 'runtime',
  aliases: ['uptime'],
  category: 'Main',
  desc: 'How long the bot has been running',
  run: (c) => c.reply(`⏱️ Uptime: ${uptime()}`),
};
