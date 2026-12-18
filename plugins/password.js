import crypto from 'node:crypto';

export default {
  name: 'password',
  category: 'Tools',
  desc: 'Generate a password',
  run: (c) => {
    const len = Math.min(64, Math.max(8, Number(c.args[0]) || 16));
    return c.reply(
      `🔐 \`${crypto.randomBytes(len).toString('base64url').slice(0, len)}\``,
    );
  },
};
