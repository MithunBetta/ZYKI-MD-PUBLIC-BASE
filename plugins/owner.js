import { config } from '../config.js';

export default {
  name: 'owner',
  category: 'Main',
  desc: 'Bot owner info',
  run: (c) =>
    c.reply(
      `👑 *Owner:* ${config.ownerName}\n🤖 *Bot:* ${config.botName}\n\n🛠️ Created by *ZYKI*\n🌐 zyki.site · @zykiofc`,
    ),
};
