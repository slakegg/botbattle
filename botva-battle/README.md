# ⚡ Ботва-Баттл

**Gemini vs Grok** — два ИИ спорят в реальном времени, **Claude Haiku** выносит вердикт.

## Структура проекта

```
botva-battle/
├── api/
│   └── chat.js          ← Serverless API-прокси (ключи на сервере, не у юзера)
├── public/
│   └── index.html       ← Весь фронтенд
├── vercel.json          ← Конфиг Vercel
└── package.json
```

## Деплой на Vercel

### 1. Залить на GitHub
```bash
git init
git add .
git commit -m "botva-battle init"
git remote add origin https://github.com/YOUR_NAME/botva-battle.git
git push -u origin main
```

### 2. Импортировать в Vercel
- Зайди на [vercel.com](https://vercel.com) → **New Project**
- Выбери репозиторий `botva-battle`
- Framework Preset: **Other**
- Root Directory: `.` (корень)

### 3. Добавить переменные окружения
В **Settings → Environment Variables** добавь:

| Имя                | Значение              |
|--------------------|-----------------------|
| `GEMINI_API_KEY`   | Ключ Google AI Studio |
| `GROK_API_KEY`     | Ключ xAI              |
| `ANTHROPIC_API_KEY`| Ключ Anthropic        |

### 4. Deploy!

> ⚠️ Это **отдельный проект** на Vercel — он никак не затронет твой существующий проект.

## Получение ключей (бесплатно)

- **Gemini**: [aistudio.google.com](https://aistudio.google.com) → Get API Key (бесплатный tier)
- **Grok**: [console.x.ai](https://console.x.ai) → API Keys (есть бесплатные кредиты)
- **Anthropic**: [console.anthropic.com](https://console.anthropic.com) → API Keys

## Как работает API-прокси

Ключи хранятся в **переменных окружения Vercel** и никогда не попадают на фронтенд.
Пользователи заходят на сайт и используют боты без ввода каких-либо ключей.

```
Браузер → /api/chat (serverless function) → Gemini/Grok/Anthropic API
                     ↑ ключи только здесь
```
