import { toggle } from '../lib/helpers.js';

export default {
  name: 'antilink',
  category: 'Group',
  group: true,
  admin: true,
  desc: 'antilink on|off — delete links',
  run: (c) => toggle(c, 'antilink'),
};
