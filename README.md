# ZYKI-MD-PUBLIC-BASE

A simple single-bot WhatsApp Multi-Device bot built with [Baileys](https://github.com/WhiskeySockets/Baileys).
Pairing-code login, about 50 basic commands, **no external APIs** — every command works locally or through WhatsApp itself.

## Features

- 📋 Menu, alive, ping, runtime, owner info
- 👥 Group admin: kick, add, promote, demote, tagall, hidetag, admins, group info, invite link, set name/description, open/close group, antilink, welcome messages, delete
- 🖼️ Sticker maker (image → sticker, sticker → image), video/audio → mp3 (needs ffmpeg)
- 🎲 Fun: dice, coinflip, 8ball, pick, rock-paper-scissors, truth, dare, joke, quote, fact
- 🧮 Tools: calculator, random number, password generator, reverse/upper/lower text, age, BMI
- 👑 Owner control: public/private/group/dm mode, settings, auto status view/like, broadcast to groups, block/unblock
- 🌐 Simple website with bot status and pairing-code page (admin-token protected)

## Setup

Requirements: Node.js 20+ (ffmpeg optional, only for `.tomp3`).

```bash
git clone https://github.com/zykiofc/ZYKI-MD-PUBLIC-BASE.git
cd ZYKI-MD-PUBLIC-BASE
npm install
cp .env.example .env
```

Edit `.env`:

```env
BOT_NAME=My Bot
OWNER_NAME=Your Name
OWNER_NUMBERS=94770000000
PHONE_NUMBER=94770000000
PREFIX=.
PORT=3000
ADMIN_TOKEN=choose-a-long-random-token
```

Start the bot:

```bash
npm start
```

A pairing code will print in the terminal. On your phone open
**WhatsApp → Settings → Linked devices → Link a device → Link with phone number instead**
and enter the code.

You can also open `http://localhost:3000` to see the status and request a pairing code
(enter your `ADMIN_TOKEN`).

Then send `.menu` to the bot.

## Commands

Send `.menu` in WhatsApp for the full list. Default prefix is `.` (change it with `PREFIX` in `.env`).

## Developers

Want to add your own commands or change how the bot works?
See [DEVELOPERS.md](DEVELOPERS.md) — how to add a command, the helper
functions you can use, owner/group/admin command flags, and how
settings are saved.

## Deploy

Any host that runs Node.js 20+ works (VPS, Heroku, Railway, Render, Termux...).
Set the same environment variables from `.env.example` on the host.
Keep the `sessions/` folder persistent, or you will need to pair again after every restart.

### Railway

1. Deploy this repo and add the variables from `.env.example`
   (`PHONE_NUMBER`, `OWNER_NUMBERS`, `ADMIN_TOKEN`, ...).
2. Add a **Volume** to the service with mount path `/data`, and set
   `SESSION_DIR=/data/sessions` — otherwise the session is wiped on
   every redeploy and you must pair again.
3. Open the service URL, enter your number + `ADMIN_TOKEN`, and pair
   with the code shown.

**Pair again / session stuck?** You cannot delete files on Railway,
so use a variable instead — either one works:

- Change `SESSION_ID` to a new value (e.g. `1` → `2`) and redeploy, or
- Set `RESET_SESSION=true`, redeploy and pair, then **remove it**
  (or set it to `false`) — if you leave it on, every restart deletes
  the session again.

## Notes

- Never share your `sessions/` folder or `.env` file — anyone with them can control your WhatsApp.
- Use a spare number for the bot if possible. Unofficial bots can get numbers banned.
- This is a single-bot version: one process, one number.

## Credits

- Created by **ZYKI** — https://zyki.site · @zykiofc
- Built with [Baileys](https://github.com/WhiskeySockets/Baileys)

## License

MIT
