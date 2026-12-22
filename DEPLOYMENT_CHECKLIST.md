# ✅ Чеклист готовности к деплою на Vercel

## 🔐 Безопасность

- [x] Удалены все файлы Netlify (`netlify.toml`)
- [x] Удалены упоминания Netlify из кода
- [x] Убран `console.log` с OTP кодами (безопасность)
- [x] `ENCRYPTION_KEY` обязателен (нет fallback)
- [x] Все секретные ключи только в переменных окружения
- [x] `.env` файлы в `.gitignore`

## 📦 Зависимости

- [x] `@supabase/supabase-js` установлен
- [x] `@vercel/node` установлен
- [x] Все зависимости актуальны

## 🗄️ База данных

- [ ] Создан проект в Supabase
- [ ] Применена SQL миграция (`supabase/migrations/001_initial_schema.sql`)
- [ ] Получены ключи доступа (Project URL и service_role key)

## 🔑 Переменные окружения в Vercel

Добавьте следующие переменные в Vercel Dashboard → Settings → Environment Variables:

### Обязательные переменные:

1. **SUPABASE_URL**
   - Значение: ваш Project URL из Supabase (например: `https://xxxxx.supabase.co`)
   - Окружения: Production, Preview, Development

2. **SUPABASE_SERVICE_ROLE_KEY**
   - Значение: ваш service_role key из Supabase
   - Окружения: Production, Preview, Development
   - ⚠️ Секретный ключ! Никогда не публикуйте в коде!

3. **ENCRYPTION_KEY**
   - Значение: 32-байтовый hex ключ (64 символа)
   - Генерация: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`
   - Окружения: Production, Preview, Development
   - ⚠️ Критически важный ключ! Без него невозможно расшифровать данные!

4. **TELEGRAM_BOT_TOKEN**
   - Значение: токен вашего Telegram бота
   - Окружения: Production, Preview, Development

5. **TELEGRAM_CHAT_ID**
   - Значение: ID чата для отправки анкет
   - Окружения: Production, Preview, Development

## 🚀 Деплой

1. **Подключите репозиторий к Vercel:**
   - Перейдите на [vercel.com](https://vercel.com)
   - Нажмите "Add New Project"
   - Импортируйте ваш GitHub репозиторий

2. **Настройте переменные окружения:**
   - После первого деплоя, перейдите в Project Settings → Environment Variables
   - Добавьте все переменные из списка выше
   - Выберите окружения (Production, Preview, Development)

3. **Пересоберите проект:**
   - Перейдите в Deployments
   - Нажмите "..." на последнем деплое → "Redeploy"
   - Или сделайте новый коммит в GitHub (автоматический деплой)

## ✅ Проверка после деплоя

1. **Проверьте работу API:**
   - Откройте ваше приложение
   - Попробуйте отправить тестовую анкету
   - Проверьте, что данные сохраняются в Supabase

2. **Проверьте безопасность:**
   - Убедитесь, что OTP коды не выводятся в консоль
   - Проверьте, что данные шифруются в Supabase
   - Убедитесь, что переменные окружения не видны в клиентском коде

3. **Проверьте Supabase:**
   - Откройте Supabase Dashboard → Table Editor
   - Проверьте, что таблицы созданы
   - Проверьте, что анкеты сохраняются с зашифрованными данными

## 🐛 Устранение проблем

### Ошибка "Supabase URL and Service Role Key must be set"
- Проверьте, что переменные `SUPABASE_URL` и `SUPABASE_SERVICE_ROLE_KEY` добавлены в Vercel
- Убедитесь, что проект был пересобран после добавления переменных

### Ошибка "ENCRYPTION_KEY environment variable is required"
- Проверьте, что переменная `ENCRYPTION_KEY` добавлена в Vercel
- Убедитесь, что ключ сгенерирован правильно (64 символа hex)

### Ошибка "relation does not exist"
- Убедитесь, что SQL миграция была выполнена в Supabase
- Проверьте в Supabase Dashboard → Table Editor, что таблицы существуют

### Данные не сохраняются
- Проверьте логи в Vercel Dashboard → Functions
- Проверьте логи в Supabase Dashboard → Logs
- Убедитесь, что RLS политики настроены правильно

## 📝 Дополнительные настройки

### Настройка Telegram Webhook (для автоматической отправки OTP)

1. **Примените дополнительную SQL миграцию:**
   - Откройте Supabase Dashboard → SQL Editor
   - Скопируйте содержимое файла `supabase/migrations/002_add_telegram_chat_ids.sql`
   - Вставьте и выполните (Run)

2. **Настройте webhook после деплоя:**
   ```bash
   curl -X POST "https://api.telegram.org/bot<YOUR_BOT_TOKEN>/setWebhook" \
     -H "Content-Type: application/json" \
     -d '{"url": "https://your-domain.vercel.app/api/telegram/webhook"}'
   ```

3. **Попросите пользователей написать боту `/start`:**
   - Это необходимо для сохранения их `chat_id`
   - После этого OTP коды будут отправляться автоматически

### Настройка отправки OTP

В файле `api/auth/send-otp.ts` нужно реализовать отправку OTP:

**Для Telegram:**
```typescript
const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
if (BOT_TOKEN && contactType === 'telegram') {
  await fetch(`https://api.telegram.org/bot${BOT_TOKEN}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text: `Ваш код подтверждения: ${otp}`,
    }),
  });
}
```

**Для SMS:**
Используйте сервис типа Twilio, AWS SNS или аналогичный.

## 🎉 Готово!

После выполнения всех шагов ваш проект готов к работе на Vercel с безопасным хранением данных в Supabase!
