const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Environment variables validation
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const CHAT_ID = process.env.TELEGRAM_CHAT_ID;

if (!BOT_TOKEN || !CHAT_ID) {
  console.error('Error: TELEGRAM_BOT_TOKEN and TELEGRAM_CHAT_ID must be set in environment variables.');
  process.exit(1);
}

// Input validation function
function validateFormData(data) {
  const errors = [];

  if (!data.name || typeof data.name !== 'string' || data.name.trim().length < 2) {
    errors.push('Name is required and must be at least 2 characters long');
  }

  if (!data.email || typeof data.email !== 'string' || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
    errors.push('Valid email is required');
  }

  if (!data.message || typeof data.message !== 'string' || data.message.trim().length < 10) {
    errors.push('Message is required and must be at least 10 characters long');
  }

  if (data.phone && (typeof data.phone !== 'string' || data.phone.trim().length < 10)) {
    errors.push('Phone number must be at least 10 characters long if provided');
  }

  return errors;
}

// Markdown escaping function
function escapeMarkdown(str = '') {
  return String(str).replace(/([_\*\[\]()~`>#+\-=|{}\.!])/g, '\\$1');
}

app.post('/api/send-message', async (req, res) => {
  try {
    const { name, email, phone, message } = req.body || {};

    // Validate input
    const validationErrors = validateFormData({ name, email, phone, message });
    if (validationErrors.length > 0) {
      return res.status(400).json({
        ok: false,
        error: 'validation_error',
        details: validationErrors
      });
    }

    // Sanitize inputs
    const sanitizedName = name.trim();
    const sanitizedEmail = email.trim().toLowerCase();
    const sanitizedPhone = phone ? phone.trim() : 'Не указан';
    const sanitizedMessage = message.trim();

    const text = `📩 Новая заявка%0A%0A*Имя:* ${escapeMarkdown(sanitizedName)}%0A*Email:* ${escapeMarkdown(sanitizedEmail)}%0A*Телефон:* ${escapeMarkdown(sanitizedPhone)}%0A*Сообщение:* ${escapeMarkdown(sanitizedMessage)}`;

    const url = `https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`;

    const response = await axios.get(url, {
      params: {
        chat_id: CHAT_ID,
        text,
        parse_mode: 'Markdown'
      },
      timeout: 10000 // 10 second timeout
    });

    if (response.data && response.data.ok) {
      console.log(`Message sent successfully from ${sanitizedEmail}`);
      return res.json({ ok: true });
    }

    console.error('Telegram API error:', response.data);
    return res.status(500).json({
      ok: false,
      error: 'telegram_error',
      detail: response.data.description || 'Unknown Telegram error'
    });
  } catch (err) {
    console.error('Error sending message to Telegram:', err.message || err);

    if (err.code === 'ECONNABORTED') {
      return res.status(504).json({ ok: false, error: 'timeout_error' });
    }

    return res.status(500).json({
      ok: false,
      error: 'internal_error',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ ok: false, error: 'not_found' });
});

// Error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    ok: false,
    error: 'internal_error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
  });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
});
