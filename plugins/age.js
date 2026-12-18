export default {
  name: 'age',
  category: 'Tools',
  desc: 'Age from birth date: .age 2005-01-31',
  run: (c) => {
    const d = new Date(c.args[0]);
    if (isNaN(d)) return c.reply('Usage: .age 2005-01-31');
    const now = new Date();
    let a = now.getFullYear() - d.getFullYear();
    if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) a--;
    return c.reply(`🎂 Age: *${a} years*`);
  },
};
