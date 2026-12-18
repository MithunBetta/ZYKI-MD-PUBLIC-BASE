import { config } from '../config.js';
import { uptime } from '../lib/helpers.js';

export default {
  name: 'alive',
  category: 'Main',
  desc: 'Check the bot is alive',
  run: (c) =>
    c.reply(
      `✅ *${config.botName}* is alive!\n⏱️ Uptime: ${uptime()}\n👑 Owner: ${config.ownerName}`,
    ),
};
