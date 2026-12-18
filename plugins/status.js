import { store } from '../lib/store.js';

export default {
  name: 'status',
  category: 'Owner',
  owner: true,
  desc: 'status view|like on|off, status emoji ❤️',
  run: (c) => {
    const s = store.get();
    const [a, b] = c.args;
    if (a === 'view' || a === 'like') {
      s[a === 'view' ? 'statusView' : 'statusLike'] = b === 'on';
    } else if (a === 'emoji' && b) {
      s.statusEmoji = b;
    } else
      return c.reply(
        'Usage: .status view on|off · .status like on|off · .status emoji ❤️',
      );
    store.save();
    return c.reply('✅ Saved.');
  },
};
