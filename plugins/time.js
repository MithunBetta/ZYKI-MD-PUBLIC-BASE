import { config } from '../config.js';

export default {
  name: 'time',
  category: 'Main',
  desc: 'Current time',
  run: (c) =>
    c.reply(
      `🕐 ${new Date().toLocaleString('en-GB', { timeZone: config.timezone })} (${config.timezone})`,
    ),
};
