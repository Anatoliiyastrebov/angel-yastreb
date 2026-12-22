// Server-side only: the bot token never reaches the browser.
// Prefer TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID; the old VITE_* names are read
// only as a fallback during the switch (they are never bundled into the page,
// because no client code references them any more).

export function getTelegramConfig(): { token: string; chatId: string } | null {
  const token = (process.env.TELEGRAM_BOT_TOKEN || process.env.VITE_TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = (process.env.TELEGRAM_CHAT_ID || process.env.VITE_TELEGRAM_CHAT_ID || '').trim();
  if (!token || !chatId) return null;
  return { token, chatId };
}

export function getTelegramBotToken(): string | null {
  return (process.env.TELEGRAM_BOT_TOKEN || process.env.VITE_TELEGRAM_BOT_TOKEN || '').trim() || null;
}

export async function telegramApi(token: string, method: string, body: unknown): Promise<any> {
  const res = await fetch(`https://api.telegram.org/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
  return res.json();
}
