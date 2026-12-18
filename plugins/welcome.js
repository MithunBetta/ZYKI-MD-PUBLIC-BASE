import { toggle } from '../lib/helpers.js';

export default {
  name: 'welcome',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'welcome on|off — greet new members',
  run: (c) => toggle(c, 'welcome'),
};
