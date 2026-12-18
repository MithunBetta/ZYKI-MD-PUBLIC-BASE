// All commands in one place. No external APIs are used anywhere:
// every reply is generated locally or through WhatsApp itself.
import crypto from 'node:crypto';
import { execFile } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { downloadMediaMessage } from '@whiskeysockets/baileys';
import { config } from '../config.js';
import { store } from '../lib/store.js';

const startedAt = Date.now();
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const uptime = () => {
  const s = Math.floor((Date.now() - startedAt) / 1000);
  return `${Math.floor(s / 3600)}h ${Math.floor((s % 3600) / 60)}m ${s % 60}s`;
};

const JOKES = [
  'Why do programmers prefer dark mode? Because light attracts bugs.',
  'I told my computer I needed a break, and it said: no problem, I will go to sleep.',
  'Why did the developer go broke? He used up all his cache.',
  'There are only 10 types of people: those who understand binary and those who do not.',
];
const QUOTES = [
  'The best way to predict the future is to create it.',
  'Simplicity is the soul of efficiency.',
  'First, solve the problem. Then, write the code.',
  'Small steps every day beat big steps once a year.',
];
const FACTS = [
  'Honey never spoils. Archaeologists found 3000-year-old honey that is still edible.',
  'Octopuses have three hearts.',
  'Bananas are berries, but strawberries are not.',
  'The first computer bug was a real moth, found in 1947.',
];
const TRUTHS = ['What is your biggest fear?', 'What is the most embarrassing song you love?', 'What is a skill you wish you had?'];
const DARES = ['Send a voice note singing your favourite song.', 'Change your profile picture for one hour.', 'Text the last person in your chat list: I know your secret.'];
const EIGHT_BALL = ['Yes, definitely.', 'Most likely.', 'Ask again later.', 'Probably not.', 'No.', 'Signs point to yes.'];

// Safe calculator: numbers and + - * / % ( ) . only.
function calc(expr) {
  if (!/^[\d+\-*/%().\s]+$/.test(expr)) throw new Error('bad expression');
  const val = Function(`"use strict"; return (${expr})`)();
  if (typeof val !== 'number' || !Number.isFinite(val)) throw new Error('bad result');
  return Math.round(val * 1e10) / 1e10;
}

async function mediaBuffer(ctx) {
  const msg = ctx.quoted?.message || ctx.msg.message;
  const type = Object.keys(msg || {}).find((k) => k.endsWith('Message'));
  if (!type || !/(image|video|sticker|audio)/.test(type)) return null;
  const fake = { key: ctx.quoted?.key || ctx.msg.key, message: msg };
  return { buffer: await downloadMediaMessage(fake, 'buffer', {}), type };
}

async function toSticker(buffer) {
  const sharp = (await import('sharp')).default;
  return sharp(buffer).resize(512, 512, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } }).webp().toBuffer();
}

function ffmpeg(args) {
  return new Promise((resolve, reject) => {
    execFile('ffmpeg', args, (err) => (err ? reject(err) : resolve()));
  });
}

// Each command: { name, aliases?, category, desc, owner?, group?, admin?, run(ctx) }
// ctx: { sock, msg, jid, sender, isOwner, isGroup, args, text, reply, quoted, mentions }
export const commands = [
  // ---- Main ----
  { name: 'menu', aliases: ['help', 'allmenu'], category: 'Main', desc: 'Show all commands', run: (c) => c.reply(menuText(c)) },
  { name: 'alive', category: 'Main', desc: 'Check the bot is alive', run: (c) => c.reply(`✅ *${config.botName}* is alive!\n⏱️ Uptime: ${uptime()}\n👑 Owner: ${config.ownerName}`) },
  { name: 'ping', category: 'Main', desc: 'Bot response speed', run: async (c) => { const t = Date.now(); await c.reply('🏓 Pong!'); await c.reply(`⚡ ${Date.now() - t} ms`); } },
  { name: 'owner', category: 'Main', desc: 'Bot owner info', run: (c) => c.reply(`👑 *Owner:* ${config.ownerName}\n🤖 *Bot:* ${config.botName}\n\n🛠️ Created by *ZYKI*\n🌐 zyki.site · @zykiofc`) },
  { name: 'runtime', aliases: ['uptime'], category: 'Main', desc: 'How long the bot has been running', run: (c) => c.reply(`⏱️ Uptime: ${uptime()}`) },
  { name: 'myid', aliases: ['jid'], category: 'Main', desc: 'Your WhatsApp ID', run: (c) => c.reply(`🆔 ${c.sender}`) },
  { name: 'time', category: 'Main', desc: 'Current time', run: (c) => c.reply(`🕐 ${new Date().toLocaleString('en-GB', { timeZone: config.timezone })} (${config.timezone})`) },

  // ---- Group ----
  { name: 'kick', category: 'Group', group: true, admin: true, desc: 'Remove a member (reply/mention)', run: async (c) => { const t = target(c); if (!t) return c.reply('Reply to or mention the member to remove.'); await c.sock.groupParticipantsUpdate(c.jid, [t], 'remove'); } },
  { name: 'add', category: 'Group', group: true, admin: true, desc: 'Add a number to the group', run: async (c) => { const n = c.text.replace(/\D/g, ''); if (!n) return c.reply(`Usage: ${config.prefix}add 94770000000`); await c.sock.groupParticipantsUpdate(c.jid, [`${n}@s.whatsapp.net`], 'add'); } },
  { name: 'promote', category: 'Group', group: true, admin: true, desc: 'Make a member admin', run: async (c) => { const t = target(c); if (!t) return c.reply('Reply to or mention the member.'); await c.sock.groupParticipantsUpdate(c.jid, [t], 'promote'); } },
  { name: 'demote', category: 'Group', group: true, admin: true, desc: 'Remove admin from a member', run: async (c) => { const t = target(c); if (!t) return c.reply('Reply to or mention the member.'); await c.sock.groupParticipantsUpdate(c.jid, [t], 'demote'); } },
  { name: 'tagall', category: 'Group', group: true, admin: true, desc: 'Mention everyone', run: async (c) => { const meta = await c.sock.groupMetadata(c.jid); const ids = meta.participants.map((p) => p.id); await c.sock.sendMessage(c.jid, { text: `${c.text || '📣 Everyone!'}\n\n${ids.map((i) => '@' + i.split('@')[0]).join(' ')}`, mentions: ids }); } },
  { name: 'hidetag', category: 'Group', group: true, admin: true, desc: 'Mention everyone silently', run: async (c) => { const meta = await c.sock.groupMetadata(c.jid); await c.sock.sendMessage(c.jid, { text: c.text || '👋', mentions: meta.participants.map((p) => p.id) }); } },
  { name: 'admins', category: 'Group', group: true, desc: 'List group admins', run: async (c) => { const meta = await c.sock.groupMetadata(c.jid); const a = meta.participants.filter((p) => p.admin); await c.sock.sendMessage(c.jid, { text: `👑 *Admins (${a.length})*\n${a.map((p) => '@' + p.id.split('@')[0]).join('\n')}`, mentions: a.map((p) => p.id) }); } },
  { name: 'groupinfo', aliases: ['ginfo'], category: 'Group', group: true, desc: 'Group information', run: async (c) => { const m = await c.sock.groupMetadata(c.jid); return c.reply(`👥 *${m.subject}*\nMembers: ${m.participants.length}\nCreated: ${new Date(m.creation * 1000).toLocaleDateString('en-GB')}\n${m.desc || ''}`); } },
  { name: 'link', aliases: ['invite'], category: 'Group', group: true, admin: true, desc: 'Group invite link', run: async (c) => c.reply(`🔗 https://chat.whatsapp.com/${await c.sock.groupInviteCode(c.jid)}`) },
  { name: 'setname', category: 'Group', group: true, admin: true, desc: 'Change group name', run: async (c) => { if (!c.text) return c.reply('Give the new name.'); await c.sock.groupUpdateSubject(c.jid, c.text); } },
  { name: 'setdesc', category: 'Group', group: true, admin: true, desc: 'Change group description', run: async (c) => { await c.sock.groupUpdateDescription(c.jid, c.text); return c.reply('✅ Description updated.'); } },
  { name: 'close', aliases: ['mute'], category: 'Group', group: true, admin: true, desc: 'Only admins can message', run: async (c) => { await c.sock.groupSettingUpdate(c.jid, 'announcement'); return c.reply('🔒 Group closed.'); } },
  { name: 'open', aliases: ['unmute'], category: 'Group', group: true, admin: true, desc: 'Everyone can message', run: async (c) => { await c.sock.groupSettingUpdate(c.jid, 'not_announcement'); return c.reply('🔓 Group opened.'); } },
  { name: 'antilink', category: 'Group', group: true, admin: true, desc: 'antilink on|off — delete links', run: (c) => toggle(c, 'antilink') },
  { name: 'welcome', category: 'Group', group: true, admin: true, desc: 'welcome on|off — greet new members', run: (c) => toggle(c, 'welcome') },
  { name: 'delete', aliases: ['del'], category: 'Group', group: true, admin: true, desc: 'Delete a replied message', run: async (c) => { if (!c.quoted) return c.reply('Reply to the message to delete.'); await c.sock.sendMessage(c.jid, { delete: c.quoted.key }); } },
  { name: 'leave', category: 'Group', group: true, owner: true, desc: 'Bot leaves the group', run: async (c) => { await c.reply('👋 Bye!'); await c.sock.groupLeave(c.jid); } },

  // ---- Sticker / media (local conversion only) ----
  { name: 'sticker', aliases: ['s'], category: 'Media', desc: 'Image to sticker (reply to image)', run: async (c) => { const m = await mediaBuffer(c); if (!m || m.type !== 'imageMessage') return c.reply('Reply to an image with .sticker'); await c.sock.sendMessage(c.jid, { sticker: await toSticker(m.buffer) }, { quoted: c.msg }); } },
  { name: 'toimage', aliases: ['img'], category: 'Media', desc: 'Sticker to image (reply to sticker)', run: async (c) => { const m = await mediaBuffer(c); if (!m) return c.reply('Reply to a sticker.'); const sharp = (await import('sharp')).default; await c.sock.sendMessage(c.jid, { image: await sharp(m.buffer).png().toBuffer() }, { quoted: c.msg }); } },
  { name: 'tomp3', category: 'Media', desc: 'Video/audio to mp3 (needs ffmpeg)', run: async (c) => { const m = await mediaBuffer(c); if (!m) return c.reply('Reply to a video or audio.'); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'bot-')); const inp = path.join(dir, 'in'), out = path.join(dir, 'out.mp3'); fs.writeFileSync(inp, m.buffer); try { await ffmpeg(['-y', '-i', inp, '-vn', '-codec:a', 'libmp3lame', out]); await c.sock.sendMessage(c.jid, { audio: fs.readFileSync(out), mimetype: 'audio/mpeg' }, { quoted: c.msg }); } catch { await c.reply('❌ ffmpeg is not installed on this server.'); } finally { fs.rmSync(dir, { recursive: true, force: true }); } } },
  { name: 'setpp', category: 'Media', owner: true, desc: 'Set bot profile picture (reply to image)', run: async (c) => { const m = await mediaBuffer(c); if (!m) return c.reply('Reply to an image.'); await c.sock.updateProfilePicture(c.sock.user.id, m.buffer); return c.reply('✅ Profile picture updated.'); } },

  // ---- Fun (all local) ----
  { name: 'dice', category: 'Fun', desc: 'Roll a dice', run: (c) => c.reply(`🎲 You rolled *${1 + Math.floor(Math.random() * 6)}*`) },
  { name: 'coinflip', aliases: ['flip'], category: 'Fun', desc: 'Flip a coin', run: (c) => c.reply(`🪙 *${Math.random() < 0.5 ? 'Heads' : 'Tails'}*`) },
  { name: '8ball', category: 'Fun', desc: 'Ask the magic 8-ball', run: (c) => c.reply(`🎱 ${pick(EIGHT_BALL)}`) },
  { name: 'pick', aliases: ['choose'], category: 'Fun', desc: 'pick a, b, c — choose one', run: (c) => { const o = c.text.split(',').map((s) => s.trim()).filter(Boolean); return c.reply(o.length ? `🎯 I pick: *${pick(o)}*` : 'Usage: .pick tea, coffee, juice'); } },
  { name: 'rps', category: 'Fun', desc: 'Rock paper scissors', run: (c) => { const mine = pick(['rock', 'paper', 'scissors']); const yours = c.args[0]?.toLowerCase(); if (!['rock', 'paper', 'scissors'].includes(yours)) return c.reply('Usage: .rps rock|paper|scissors'); const win = { rock: 'scissors', paper: 'rock', scissors: 'paper' }; return c.reply(`You: ${yours} | Bot: ${mine}\n${yours === mine ? '🤝 Draw!' : win[yours] === mine ? '🎉 You win!' : '🤖 Bot wins!'}`); } },
  { name: 'truth', category: 'Fun', desc: 'Truth question', run: (c) => c.reply(`🤔 ${pick(TRUTHS)}`) },
  { name: 'dare', category: 'Fun', desc: 'Dare challenge', run: (c) => c.reply(`😈 ${pick(DARES)}`) },
  { name: 'joke', category: 'Fun', desc: 'Random joke', run: (c) => c.reply(`😂 ${pick(JOKES)}`) },
  { name: 'quote', category: 'Fun', desc: 'Random quote', run: (c) => c.reply(`💬 ${pick(QUOTES)}`) },
  { name: 'fact', category: 'Fun', desc: 'Random fact', run: (c) => c.reply(`🧠 ${pick(FACTS)}`) },

  // ---- Tools (all local) ----
  { name: 'calc', category: 'Tools', desc: 'Calculator: .calc 2+3*4', run: (c) => { try { return c.reply(`🧮 ${c.text} = *${calc(c.text)}*`); } catch { return c.reply('Usage: .calc 2+3*4'); } } },
  { name: 'random', category: 'Tools', desc: 'Random number: .random 1 100', run: (c) => { const [a, b] = c.args.map(Number); const lo = Number.isFinite(a) ? a : 1, hi = Number.isFinite(b) ? b : 100; return c.reply(`🎲 *${lo + Math.floor(Math.random() * (hi - lo + 1))}*`); } },
  { name: 'password', category: 'Tools', desc: 'Generate a password', run: (c) => { const len = Math.min(64, Math.max(8, Number(c.args[0]) || 16)); return c.reply(`🔐 \`${crypto.randomBytes(len).toString('base64url').slice(0, len)}\``); } },
  { name: 'reverse', category: 'Tools', desc: 'Reverse text', run: (c) => c.reply([...c.text].reverse().join('') || 'Give some text.') },
  { name: 'upper', category: 'Tools', desc: 'UPPERCASE text', run: (c) => c.reply(c.text.toUpperCase() || 'Give some text.') },
  { name: 'lower', category: 'Tools', desc: 'lowercase text', run: (c) => c.reply(c.text.toLowerCase() || 'Give some text.') },
  { name: 'age', category: 'Tools', desc: 'Age from birth date: .age 2005-01-31', run: (c) => { const d = new Date(c.args[0]); if (isNaN(d)) return c.reply('Usage: .age 2005-01-31'); const now = new Date(); let a = now.getFullYear() - d.getFullYear(); if (now < new Date(now.getFullYear(), d.getMonth(), d.getDate())) a--; return c.reply(`🎂 Age: *${a} years*`); } },
  { name: 'bmi', category: 'Tools', desc: 'BMI: .bmi 70 175 (kg, cm)', run: (c) => { const [kg, cm] = c.args.map(Number); if (!kg || !cm) return c.reply('Usage: .bmi 70 175'); const v = kg / (cm / 100) ** 2; return c.reply(`⚖️ BMI: *${v.toFixed(1)}* (${v < 18.5 ? 'underweight' : v < 25 ? 'healthy' : v < 30 ? 'overweight' : 'obese'})`); } },

  // ---- Owner control ----
  { name: 'mode', category: 'Owner', owner: true, desc: 'mode public|private|group|dm', run: (c) => { const m = c.args[0]?.toLowerCase(); if (!['public', 'private', 'group', 'dm'].includes(m)) return c.reply(`Mode: *${store.get().mode}*\nUsage: .mode public|private|group|dm`); store.get().mode = m; store.save(); return c.reply(`✅ Mode: *${m}*`); } },
  { name: 'settings', category: 'Owner', owner: true, desc: 'Show bot settings', run: (c) => { const s = store.get(); return c.reply(`⚙️ *Settings*\nMode: ${s.mode}\nStatus view: ${s.statusView ? 'on' : 'off'}\nStatus like: ${s.statusLike ? 'on' : 'off'} ${s.statusEmoji}`); } },
  { name: 'status', category: 'Owner', owner: true, desc: 'status view|like on|off, status emoji ❤️', run: (c) => { const s = store.get(); const [a, b] = c.args; if (a === 'view' || a === 'like') { s[a === 'view' ? 'statusView' : 'statusLike'] = b === 'on'; } else if (a === 'emoji' && b) { s.statusEmoji = b; } else return c.reply('Usage: .status view on|off · .status like on|off · .status emoji ❤️'); store.save(); return c.reply('✅ Saved.'); } },
  { name: 'broadcast', aliases: ['bc'], category: 'Owner', owner: true, desc: 'Send a message to all groups', run: async (c) => { if (!c.text) return c.reply('Give the message.'); const groups = Object.keys(await c.sock.groupFetchAllParticipating()); for (const g of groups) await c.sock.sendMessage(g, { text: `📢 ${c.text}` }); return c.reply(`✅ Sent to ${groups.length} groups.`); } },
  { name: 'block', category: 'Owner', owner: true, desc: 'Block a number', run: async (c) => { const t = target(c) || (c.text.replace(/\D/g, '') && `${c.text.replace(/\D/g, '')}@s.whatsapp.net`); if (!t) return c.reply('Mention or give a number.'); await c.sock.updateBlockStatus(t, 'block'); return c.reply('🚫 Blocked.'); } },
  { name: 'unblock', category: 'Owner', owner: true, desc: 'Unblock a number', run: async (c) => { const t = target(c) || (c.text.replace(/\D/g, '') && `${c.text.replace(/\D/g, '')}@s.whatsapp.net`); if (!t) return c.reply('Mention or give a number.'); await c.sock.updateBlockStatus(t, 'unblock'); return c.reply('✅ Unblocked.'); } },
];

function target(c) {
  return c.mentions?.[0] || c.quoted?.key?.participant || null;
}

function toggle(c, key) {
  const g = store.group(c.jid);
  const v = c.args[0]?.toLowerCase();
  if (v === 'on' || v === 'off') { g[key] = v === 'on'; store.save(); }
  return c.reply(`${key}: *${g[key] ? 'on' : 'off'}*`);
}

export function menuText(c) {
  const cats = {};
  for (const cmd of commands) {
    if (cmd.owner && !c.isOwner) continue;
    (cats[cmd.category] ??= []).push(cmd);
  }
  let out = `🤖 *${config.botName}*\n👑 Owner: ${config.ownerName}\n⏱️ Uptime: ${uptime()}\n`;
  for (const [cat, list] of Object.entries(cats)) {
    out += `\n*${cat}*\n` + list.map((x) => `${config.prefix}${x.name} — ${x.desc}`).join('\n') + '\n';
  }
  return (out + '\n🛠️ Created by *ZYKI* · zyki.site').trim();
}
