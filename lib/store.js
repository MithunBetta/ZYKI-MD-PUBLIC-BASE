import fs from 'node:fs';
import path from 'node:path';

const file = path.join(process.cwd(), 'database', 'settings.json');
const defaults = {
  mode: 'public', // public | private | group | dm
  statusView: false,
  statusLike: false,
  statusEmoji: '❤️',
  groups: {}, // jid -> { antilink: bool, welcome: bool }
};

let data = structuredClone(defaults);
try {
  data = { ...structuredClone(defaults), ...JSON.parse(fs.readFileSync(file, 'utf8')) };
} catch { /* first run */ }

export const store = {
  get: () => data,
  save() {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, JSON.stringify(data, null, 2));
  },
  group(jid) {
    data.groups[jid] ??= { antilink: false, welcome: false };
    return data.groups[jid];
  },
};
