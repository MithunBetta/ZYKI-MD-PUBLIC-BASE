import { pick } from '../lib/helpers.js';

export default {
  name: 'rps',
  category: 'Fun',
  desc: 'Rock paper scissors',
  run: (c) => {
    const mine = pick(['rock', 'paper', 'scissors']);
    const yours = c.args[0]?.toLowerCase();
    if (!['rock', 'paper', 'scissors'].includes(yours))
      return c.reply('Usage: .rps rock|paper|scissors');
    const win = { rock: 'scissors', paper: 'rock', scissors: 'paper' };
    return c.reply(
      `You: ${yours} | Bot: ${mine}\n${yours === mine ? '🤝 Draw!' : win[yours] === mine ? '🎉 You win!' : '🤖 Bot wins!'}`,
    );
  },
};
