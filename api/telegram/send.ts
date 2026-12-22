import type { VercelRequest, VercelResponse } from '@vercel/node';
import { getTelegramConfig, telegramApi } from '../../lib/telegram-server.js';

// Receives a finished questionnaire (Telegram HTML text) from the site and
// forwards it to the fixed chat. The browser never sees the bot token or chat id.

const MAX_TEXT = 4096; // Telegram message limit
const WINDOW_MS = 10 * 60 * 1000;
const MAX_PER_WINDOW = 5;
// Best-effort limit per warm instance; stops simple floods from one address.
const hits = new Map<string, number[]>();

function clientIp(req: VercelRequest): string {
  const fwd = req.headers['x-forwarded-for'];
  const first = Array.isArray(fwd) ? fwd[0] : fwd;
  return (first || req.socket?.remoteAddress || 'unknown').split(',')[0].trim();
}

function rateLimited(ip: string): boolean {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear();
  return recent.length > MAX_PER_WINDOW;
}

function sameOrigin(req: VercelRequest): boolean {
  const origin = req.headers.origin;
  if (!origin) return true; // same-origin form posts from some browsers omit it
  try {
    return new URL(origin).host === req.headers.host;
  } catch {
    return false;
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }
  if (!sameOrigin(req)) {
    return res.status(403).json({ ok: false, error: 'Forbidden' });
  }

  const text = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
  if (!text) return res.status(400).json({ ok: false, error: 'Empty message' });
  if (text.length > MAX_TEXT) return res.status(413).json({ ok: false, error: 'Message too long' });

  if (rateLimited(clientIp(req))) {
    return res.status(429).json({ ok: false, error: 'Too many requests, please try again later' });
  }

  const config = getTelegramConfig();
  if (!config) {
    console.error('TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID are not set');
    return res.status(500).json({ ok: false, error: 'not_configured' });
  }

  try {
    const data = await telegramApi(config.token, 'sendMessage', {
      chat_id: config.chatId,
      text,
      parse_mode: 'HTML',
      disable_web_page_preview: true,
    });
    if (!data?.ok) {
      const description = String(data?.description || 'Unknown Telegram error');
      console.error('Telegram sendMessage failed:', description);
      const migrated = /upgraded to a supergroup/i.test(description);
      return res.status(502).json({ ok: false, error: migrated ? 'chat_migrated' : 'telegram_error' });
    }
    return res.status(200).json({ ok: true, messageId: data.result?.message_id });
  } catch (err) {
    console.error('Telegram request failed:', err);
    return res.status(502).json({ ok: false, error: 'telegram_unreachable' });
  }
}
