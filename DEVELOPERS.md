# Developer Guide

How to add your own commands and change this bot. Everything is plain
JavaScript (ES modules), no build step.

Created by **ZYKI** — https://zyki.site · @zykiofc

## Project layout

```
index.js            Bot start, pairing, message handler, simple website
config.js           Settings from .env (bot name, owner, prefix...)
lib/store.js        Saved settings (database/settings.json)
lib/helpers.js      Shared helpers (pick, uptime, mediaBuffer...)
lib/loader.js       Auto-loads every file in plugins/
plugins/            One file per command: menu.js, alive.js, dice.js...
```

## How a command works

Every command is one file in `plugins/`, named after the command.
For example `plugins/dice.js`:

```js
export default { name: 'dice', category: 'Fun', desc: 'Roll a dice',
  run: (c) => c.reply(`🎲 You rolled *${1 + Math.floor(Math.random() * 6)}*`) };
```

`lib/loader.js` loads every `.js` file in `plugins/` automatically
at startup, so there is no list to register your command in.

| Field      | Meaning                                                        |
|------------|----------------------------------------------------------------|
| `name`     | Command name, without prefix (`.dice`)                         |
| `aliases`  | Optional other names, e.g. `aliases: ['s']` for `.sticker`    |
| `category` | Menu section: Main, Group, Media, Fun, Tools, Owner (or your own) |
| `desc`     | Short description shown in `.menu`                             |
| `owner`    | `true` = only the bot owner can use it                         |
| `group`    | `true` = only works inside a group                             |
| `admin`    | `true` = only group admins (owner always allowed)              |
| `run(c)`   | Your code. Can be `async`.                                     |

The menu builds itself from this list, so a new command shows up in
`.menu` automatically. Owner commands are hidden from other users.

## Add a new command (example)

Say you want `.hello` that greets the user by name, and
`.shout hello` that replies in capital letters.

Create one file per command. First `plugins/hello.js`:

```js
export default { name: 'hello', category: 'Fun', desc: 'Say hello',
  run: (c) => c.reply(`👋 Hello @${c.sender.split('@')[0]}!`) };
```

Then `plugins/shout.js`:

```js
export default { name: 'shout', aliases: ['yell'], category: 'Fun', desc: 'Shout your text',
  run: (c) => c.reply(c.text ? c.text.toUpperCase() + '!!!' : 'Give me some text.') };
```

Save, restart the bot (`npm start`), and try `.hello` and
`.shout good morning`. That is all — the loader picks the new files
up automatically and they appear in `.menu`. To remove a command,
delete its file.

## The context object `c`

Your `run(c)` function receives one object with everything about the
message:

| Field       | What it is                                                        |
|-------------|-------------------------------------------------------------------|
| `c.reply(text)` | Reply to the message (quoted). Returns a promise.             |
| `c.args`    | Words after the command: `.bmi 70 175` → `['70', '175']`         |
| `c.text`    | Same words joined: `.shout good morning` → `'good morning'`       |
| `c.jid`     | Chat ID the message came from (group or person)                   |
| `c.sender`  | Sender's WhatsApp ID, e.g. `94770000000@s.whatsapp.net`           |
| `c.isOwner` | `true` if the sender is the owner                                 |
| `c.isGroup` | `true` if the message is in a group                               |
| `c.mentions`| Array of mentioned user IDs (`@user` in the message)              |
| `c.quoted`  | The replied-to message `{ key, message }`, or `null`              |
| `c.msg`     | Raw Baileys message object                                        |
| `c.sock`    | Baileys socket — send anything, group actions, etc.               |
| `c.commands`| All loaded commands (used by `.menu`)                             |

Useful `c.sock` calls (from Baileys):

```js
await c.sock.sendMessage(c.jid, { text: 'hi' });                    // plain message
await c.sock.sendMessage(c.jid, { image: buffer, caption: '📷' });  // image
await c.sock.sendMessage(c.jid, { sticker: buffer });               // sticker
await c.sock.sendMessage(c.jid, { text: 'hi @9477...', mentions: [userJid] });
const meta = await c.sock.groupMetadata(c.jid);                     // group info + members
await c.sock.groupParticipantsUpdate(c.jid, [userJid], 'remove');   // kick ('add'/'promote'/'demote' too)
```

If your command throws an error, the bot replies
"❌ Something went wrong." and logs the error — it will not crash.

## Helper functions in lib/helpers.js

Import the ones you need at the top of your plugin file:

```js
import { pick, mediaBuffer } from '../lib/helpers.js';
```

- `pick(array)` — random item from an array (jokes, quotes...)
- `uptime()` — how long the bot has been running, as text
- `mediaBuffer(c)` — download the replied image/video/sticker/audio.
  Returns `{ buffer, type }` or `null`. This is how `.sticker` works:

  ```js
  run: async (c) => {
    const m = await mediaBuffer(c);
    if (!m) return c.reply('Reply to an image.');
    // m.buffer is the file bytes, m.type is like 'imageMessage'
  }
  ```

- `toSticker(buffer)` — image buffer → 512×512 WebP sticker (sharp)
- `target(c)` — the mentioned user, or the author of the replied
  message, or `null` (used by `.kick`, `.promote`, `.block`)
- `toggle(c, key)` — on/off switch per group (used by `.antilink`,
  `.welcome`); reads `.antilink on|off` and saves it
- `calc(expr)` — safe calculator used by `.calc`

Also available everywhere:

- `config` from `config.js` — `config.botName`, `config.ownerName`,
  `config.prefix`, `config.timezone`, `config.ownerNumbers`, ...
- `store` from `lib/store.js` — saved settings (next section)

## Owner-only, group-only, admin-only commands

Just add flags to the command object; `index.js` checks them before
your code runs:

```js
// plugins/secret.js — only the owner (OWNER_NUMBERS in .env, or the bot number itself)
export default { name: 'secret', category: 'Owner', owner: true, desc: 'Owner only',
  run: (c) => c.reply('🤫') };

// plugins/members.js — only inside groups
export default { name: 'members', category: 'Group', group: true, desc: 'Count members',
  run: async (c) => {
    const meta = await c.sock.groupMetadata(c.jid);
    return c.reply(`👥 ${meta.participants.length} members`);
  } };

// plugins/pin.js — only group admins (combine with group: true)
export default { name: 'pin', category: 'Group', group: true, admin: true, desc: 'Admins only',
  run: (c) => c.reply('📌') };
```

Note: for admin commands to actually do something (kick, delete,
antilink), the **bot itself must be a group admin** too.

Bot mode also applies to everyone except the owner: in `private`
mode only the owner gets replies, `group` mode ignores DMs, `dm`
mode ignores groups. Change it with `.mode` (owner command).

## Settings and the store

Settings that must survive restarts live in `database/settings.json`,
managed by `lib/store.js`:

```js
import { store } from '../lib/store.js';

store.get()          // whole settings object:
                     // { mode, statusView, statusLike, statusEmoji, groups }
store.get().mode = 'private';
store.save();        // write to database/settings.json

store.group(c.jid)   // per-group settings, created if missing:
                     // { antilink: false, welcome: false }
store.group(c.jid).antilink = true;
store.save();
```

To add your own setting: add a default in `lib/store.js`
(`defaults` object), then read/write it with `store.get()` +
`store.save()`. For a per-group on/off switch, add the key to
`store.group()` defaults and reuse the `toggle(c, 'yourkey')` helper.

Static settings (bot name, owner, prefix, port) belong in `.env`,
not the store — see `.env.example` and `config.js`.

## Tips

- Keep commands API-free if you want the bot to work anywhere; if you
  add an API, put its key in `.env` and read it in `config.js` —
  never hardcode keys or phone numbers in code.
- Never commit `sessions/`, `.env`, or `database/settings.json`
  (already in `.gitignore`).
- Test in a group where you are admin, with a spare number if you can.

## Credits

Created by **ZYKI** — https://zyki.site · @zykiofc
Built with [Baileys](https://github.com/WhiskeySockets/Baileys).
