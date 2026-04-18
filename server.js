const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const BOT_TOKEN = '8528187071:AAGdS-qf_r0e6uOPnbMBlKWFrLQsOnrEBfg';
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

if (!BOT_TOKEN || !CHAT_ID) {
  console.warn('Warning: TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not set in environment.');
}

app.post('/api/send-message', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body || {};

    if (!name || !email || !message) {
      return res.status(400).json({ ok: false, error: 'missing_fields' });
    }

    const text = `📩 Новая заявка%0A%0A*Имя:* ${escapeMarkdown(name)}%0A*Email:* ${escapeMarkdown(email)}%0A*Телефон:* ${escapeMarkdown(phone || 'Не указан')}%0A*Сообщение:* ${escapeMarkdown(message)}`;

    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;

    const response = await axios.get(url, {
      params: {
        chat_id: CHAT_ID,
        text,
        parse_mode: 'Markdown'
      }
    });

    if (response.data && response.data.ok) {
      return res.json({ ok: true });
    }

    return res.status(500).json({ ok: false, error: 'telegram_error', detail: response.data });
  } catch (err) {
    console.error('Error sending message to Telegram:', err.message || err);
    return res.status(500).json({ ok: false, error: 'internal_error' });
  }
});

function escapeMarkdown(str = '') {
  return String(str).replace(/([_\*\[\]()~`>#+\-=|{}\.!])/g, '\\$1');
}

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
