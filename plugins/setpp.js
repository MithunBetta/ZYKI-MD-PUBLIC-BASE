import { mediaBuffer } from '../lib/helpers.js';

export default {
  name: 'setpp',
  category: 'Media',
  owner: true,
  desc: 'Set bot profile picture (reply to image)',
  run: async (c) => {
    const m = await mediaBuffer(c);
    if (!m) return c.reply('Reply to an image.');
    await c.sock.updateProfilePicture(c.sock.user.id, m.buffer);
    return c.reply('✅ Profile picture updated.');
  },
};
