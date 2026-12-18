export default {
  name: 'bmi',
  category: 'Tools',
  desc: 'BMI: .bmi 70 175 (kg, cm)',
  run: (c) => {
    const [kg, cm] = c.args.map(Number);
    if (!kg || !cm) return c.reply('Usage: .bmi 70 175');
    const v = kg / (cm / 100) ** 2;
    return c.reply(
      `⚖️ BMI: *${v.toFixed(1)}* (${v < 18.5 ? 'underweight' : v < 25 ? 'healthy' : v < 30 ? 'overweight' : 'obese'})`,
    );
  },
};
