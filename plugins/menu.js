import { config } from '../config.js';
import { uptime } from '../lib/helpers.js';

export default {
  name: 'menu',
  aliases: ['help', 'allmenu'],
  category: 'Main',
  desc: 'Show all commands',
  run: (c) => c.reply(menuText(c)),
};

function menuText(c) {
  const cats = {};
  for (const cmd of c.commands) {
    if (cmd.owner && !c.isOwner) continue;
    (cats[cmd.category] ??= []).push(cmd);
  }
  let out = `🤖 *${config.botName}*\n👑 Owner: ${config.ownerName}\n⏱️ Uptime: ${uptime()}\n`;
  for (const [cat, list] of Object.entries(cats)) {
    out +=
      `\n*${cat}*\n` +
      list.map((x) => `${config.prefix}${x.name} — ${x.desc}`).join('\n') +
      '\n';
  }
  return (out + '\n🛠️ Created by *ZYKI* · zyki.site').trim();
}
