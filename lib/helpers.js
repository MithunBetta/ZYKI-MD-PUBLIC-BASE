// Shared helpers for plugins. No external APIs are used anywhere:
// every reply is generated locally or through WhatsApp itself.
import { execFile } from 'node:child_process';
import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { store } from './store.js';

const startedAt = Date.now();
export const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
export const uptime = () => {
  const s = Math.floor((Date.now() - startedAt) / 1000);
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
};

export const JOKES = [
  'Why do programmers prefer dark mode? Because light attracts bugs.',
  'I told my computer I needed a break, and it said: no problem, I will go to sleep.',
  'Why did the developer go broke? He used up all his cache.',
  'There are only 10 types of people: those who understand binary and those who do not.',
];
export const QUOTES = [
  'The best way to predict the future is to create it.',
  'Simplicity is the soul of efficiency.',
  'First, solve the problem. Then, write the code.',
  'Small steps every day beat big steps once a year.',
];
export const FACTS = [
  'Honey never spoils. Archaeologists found 3000-year-old honey that is still edible.',
  'Octopuses have three hearts.',
  'Bananas are berries, but strawberries are not.',
  'The first computer bug was a real moth, found in 1947.',
];
export const TRUTHS = ['What is your biggest fear?', 'What is the most embarrassing song you love?', 'What is a skill you wish you had?'];
export const DARES = ['Send a voice note singing your favourite song.', 'Change your profile picture for one hour.', 'Text the last person in your chat list: I know your secret.'];
export const EIGHT_BALL = ['Yes, definitely.', 'Most likely.', 'Ask again later.', 'Probably not.', 'No.', 'Signs point to yes.'];

// Safe calculator: numbers and + - * / % ( ) . only.
export function calc(expr) {
  if (!/^[\d+\-*/%().\s]+$/.test(expr)) throw new Error('bad expression');
  const val = Function(`"use strict"; return (${expr})`)();
  if (typeof val !== 'number' || !Number.isFinite(val)) throw new Error('bad result');
  return Math.round(val * 1e10) / 1e10;
}

export async function mediaBuffer(ctx) {
  const msg = ctx.quoted?.message || ctx.msg.message;
  const type = Object.keys(msg || {}).find((k) => k.endsWith('Message'));
  if (!type || !/(image|video|sticker|audio)/.test(type)) return null;
  const fake = { key: ctx.quoted?.key || ctx.msg.key, message: msg };
  return { buffer: await downloadMediaMessage(fake, 'buffer', {}), type };
}

export async function toSticker(buffer) {
  const sharp = (await import('sharp')).default;
  return sharp(buffer).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp().toBuffer();
}

export function ffmpeg(args) {
  return new Promise((resolve, reject) => {
    execFile('ffmpeg', args, (err) => (err ? reject(err) : resolve()));
  });
}

export function target(c) {
  return c.mentions?.[0] || c.quoted?.key?.participant || null;
}

export function toggle(c, key) {
  const g = store.group(c.jid);
  const v = c.args[0]?.toLowerCase();
  if (v === 'on' || v === 'off') { g[key] = v === 'on'; store.save(); }
  return c.reply(`${key}: *${g[key] ? 'on' : 'off'}*`);
}
