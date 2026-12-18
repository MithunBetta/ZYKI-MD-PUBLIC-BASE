export default {
  name: 'ping',
  category: 'Main',
  desc: 'Bot response speed',
  run: async (c) => {
    const t = Date.now();
    await c.reply('🏓 Pong!');
    await c.reply(`⚡ ${Date.now() - t} ms`);
  },
};
