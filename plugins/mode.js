import { store } from '../lib/store.js';

export default {
  name: 'mode',
  category: 'Owner',
  owner: true,
  desc: 'mode public|private|group|dm',
  run: (c) => {
    const m = c.args[0]?.toLowerCase();
    if (!['public', 'private', 'group', 'dm'].includes(m))
      return c.reply(
        `Mode: *${store.get().mode}*\nUsage: .mode public|private|group|dm`,
      );
    store.get().mode = m;
    store.save();
    return c.reply(`✅ Mode: *${m}*`);
  },
};
