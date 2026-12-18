// Auto-loads every command file in plugins/.
// One file per command: plugins/menu.js, plugins/alive.js, ...
// To add a command, drop a new file in plugins/ that default-exports
// { name, aliases?, category, desc, owner?, group?, admin?, run(ctx) }
// and restart the bot. No registration anywhere else.
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const pluginsDir = path.join(process.cwd(), 'plugins');
// Menu sections appear in this order; unknown categories go last.
const CATEGORY_ORDER = ['Main', 'Group', 'Media', 'Fun', 'Tools', 'Owner'];

export async function loadCommands() {
  const files = fs.readdirSync(pluginsDir)
    .filter((f) => f.endsWith('.js'))
    .sort();
  const commands = [];
  for (const file of files) {
    const mod = await import(pathToFileURL(path.join(pluginsDir, file)).href);
    const cmd = mod.default;
    if (!cmd?.name || typeof cmd.run !== 'function') {
      console.warn(`⚠️ Skipping plugins/${file}: no default-exported command`);
      continue;
    }
    commands.push(cmd);
  }
  const rank = (c) => {
    const i = CATEGORY_ORDER.indexOf(c.category);
    return i === -1 ? CATEGORY_ORDER.length : i;
  };
  commands.sort((a, b) => rank(a) - rank(b) || a.name.localeCompare(b.name));
  return commands;
}
