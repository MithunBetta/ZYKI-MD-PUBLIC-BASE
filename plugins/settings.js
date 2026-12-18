import { store } from '../lib/store.js';

export default {
  name: 'settings',
  category: 'Owner',
  owner: true,
  desc: 'Show bot settings',
  run: (c) => {
    const s = store.get();
    return c.reply(
      `⚙️ *Settings*\nMode: ${s.mode}\nStatus view: ${s.statusView ? 'on' : 'off'}\nStatus like: ${s.statusLike ? 'on' : 'off'} ${s.statusEmoji}`,
    );
  },
};
