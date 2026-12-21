require('dotenv').config();
const TelegramBot = require('node-telegram-bot-api');
const express = require('express');
const path = require('path');

const BOT_TOKEN = process.env.BOT_TOKEN;
const MINIAPP_URL = process.env.MINIAPP_URL || '';
const PORT = process.env.PORT || 3000;

if (!BOT_TOKEN || BOT_TOKEN === 'your_test_bot_token_here') {
  console.error('❌ .env faylida BOT_TOKEN ko‘rsatilmagan!');
  process.exit(1);
}

// Local static server (if needed)
const app = express();
app.use(express.static(path.join(__dirname, 'public')));
app.get('/health', (_req, res) => res.json({ ok: true }));
app.listen(PORT, () => {
  console.log(`🌐 Web server: http://localhost:${PORT}`);
});

// Telegram Test Bot
const bot = new TelegramBot(BOT_TOKEN, { polling: true });
console.log('🤖 My • IUSI Test Bot ishga tushdi!');

// In-memory test store (keyin Supabase ga ulanadi)
const users = new Map();
const pendingStep = new Map(); // chatId -> 'name' | 'group'

const GROUPS_SAMPLE = [
  '26-01 YURISPRUDENSIYA',
  '26-02 IQTISODIYOT',
  '26-03 Sun\'iy intellekt',
  '26-04 Axborot xavfsizligi',
  '26-05 КИБЕРБЕЗОПАСНОСТЬ',
  '26-08 TURIZM',
  '26K-01 YURISPRUDENSIYA (Kechki)'
];

function getUser(userId) {
  const id = String(userId);
  if (!users.has(id)) {
    users.set(id, { lang: null, name: null, course: null, group: null });
  }
  return users.get(id);
}

function buildMiniAppUrl(u) {
  if (!MINIAPP_URL || !MINIAPP_URL.startsWith('https://')) return null;
  const url = new URL(MINIAPP_URL);
  url.searchParams.set('v', String(Date.now()));
  if (u.name) url.searchParams.set('name', u.name);
  if (u.course) url.searchParams.set('course', u.course);
  if (u.group) url.searchParams.set('group', u.group);
  return url.toString();
}

function sendMiniAppLaunch(chatId, u) {
  const webUrl = buildMiniAppUrl(u);
  const summary =
    `🎓 <b>Talaba kartangiz tayyor!</b>\n\n` +
    `👤 <b>Ism:</b> ${u.name}\n` +
    `📚 <b>Kurs:</b> ${u.course}\n` +
    `🏫 <b>Guruh:</b> ${u.group}\n\n` +
    `Universitetga kirish uchun pastdagi tugmani bosing:`;

  if (webUrl) {
    return bot.sendMessage(chatId, summary, {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [[{ text: '🚀 My • IUSI ga kirish', web_app: { url: webUrl } }]]
      }
    });
  }

  return bot.sendMessage(
    chatId,
    summary + `\n\n<i>⚠️ Hozircha .env da HTTPS MINIAPP_URL kiritilmagan.</i>`,
    { parse_mode: 'HTML' }
  );
}

function askName(chatId, msgFrom) {
  const fullName = [msgFrom.first_name, msgFrom.last_name].filter(Boolean).join(' ') || 'Talaba';
  return bot.sendMessage(
    chatId,
    `👤 <b>Ism-familiyangizni tasdiqlang yoki boshqasini yozing:</b>`,
    {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: [
          [{ text: `✅ ${fullName}`, callback_data: `name:use:${fullName.slice(0, 40)}` }],
          [{ text: '✍️ Boshqa ism yozish', callback_data: 'name:custom' }]
        ]
      }
    }
  );
}

function askCourse(chatId) {
  return bot.sendMessage(chatId, '📚 <b>Nechanchi kursda o‘qiysiz?</b>', {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [
        [
          { text: '1-kurs', callback_data: 'course:1-kurs' },
          { text: '2-kurs', callback_data: 'course:2-kurs' }
        ],
        [
          { text: '3-kurs', callback_data: 'course:3-kurs' },
          { text: '4-kurs', callback_data: 'course:4-kurs' }
        ]
      ]
    }
  });
}

function askGroup(chatId) {
  pendingStep.set(String(chatId), 'group');
  return bot.sendMessage(
    chatId,
    `🏫 <b>Guruhingiz raqami yoki nomini yozing</b> (masalan: <code>26-04</code>):`,
    { parse_mode: 'HTML' }
  );
}

bot.onText(/\/start/, async (msg) => {
  const chatId = msg.chat.id;
  pendingStep.delete(String(chatId));
  getUser(msg.from.id);

  await bot.sendMessage(chatId, '🌐 <b>Tilni tanlang / Выберите язык:</b>', {
    parse_mode: 'HTML',
    reply_markup: {
      inline_keyboard: [[
        { text: '🇺🇿 O‘zbekcha', callback_data: 'lang:uz' },
        { text: '🇷🇺 Русский', callback_data: 'lang:ru' }
      ]]
    }
  });
});

bot.on('callback_query', async (query) => {
  const chatId = query.message.chat.id;
  const userId = query.from.id;
  const data = query.data || '';
  const u = getUser(userId);

  await bot.answerCallbackQuery(query.id).catch(() => {});

  if (data.startsWith('lang:')) {
    u.lang = data.split(':')[1];
    return askName(chatId, query.from);
  }

  if (data.startsWith('name:')) {
    if (data === 'name:custom') {
      pendingStep.set(String(chatId), 'name');
      return bot.sendMessage(chatId, '✍️ <b>Ism-familiyangizni yozib yuboring:</b>', { parse_mode: 'HTML' });
    }
    u.name = data.slice('name:use:'.length);
    return askCourse(chatId);
  }

  if (data.startsWith('course:')) {
    u.course = data.split(':')[1];
    return askGroup(chatId);
  }

  if (data.startsWith('grp:')) {
    u.group = data.slice('grp:'.length);
    pendingStep.delete(String(chatId));
    return sendMiniAppLaunch(chatId, u);
  }
});

bot.on('message', async (msg) => {
  if (!msg.text || msg.text.startsWith('/')) return;
  const chatId = msg.chat.id;
  const step = pendingStep.get(String(chatId));
  const u = getUser(msg.from.id);

  if (step === 'name') {
    pendingStep.delete(String(chatId));
    u.name = msg.text.trim();
    return askCourse(chatId);
  }

  if (step === 'group') {
    const norm = (s) => s.toLowerCase().replace(/['‘ʻʼ’`]/g, '');
    const q = norm(msg.text.trim());
    const matches = GROUPS_SAMPLE.filter((g) => norm(g).includes(q));
    if (matches.length === 0) {
      u.group = msg.text.trim();
      pendingStep.delete(String(chatId));
      return sendMiniAppLaunch(chatId, u);
    }
    return bot.sendMessage(chatId, '👇 <b>Guruhingizni tanlang:</b>', {
      parse_mode: 'HTML',
      reply_markup: {
        inline_keyboard: matches.map((g) => [{ text: `🏫 ${g}`, callback_data: `grp:${g.slice(0, 48)}` }])
      }
    });
  }
});
