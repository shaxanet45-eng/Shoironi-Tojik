# Шоирони Тоҷик — Shoironi Tojik

Talk with 38 great poets of Tajik literature (including Rudaki, Ferdowsi, Ibn Sino, Nosir Khusrav, Khayyam, Rumi, Sa'di, Hafiz, Kamoli Khujandi, Jami, Bedil, Sadriddin Ayni, Lohuti, Tursunzoda, Loiq Sherali) through AI. Each poet has an animated 3D portrait (built in code with Three.js, `public/bust3d.js`; 2D fallback in `public/avatar.js`). Each poet has an animated portrait, answers in his own voice and style, and speaks the answer aloud.

## Run it
1. Install Node.js 18+.
2. Copy `.env.example` to `.env` and paste a free Gemini key (https://aistudio.google.com/apikey) after `GEMINI_API_KEY=`.
3. Start the server:
   ```
   node server.js
   ```
4. Open http://localhost:3000

Without a key the app runs in **demo mode** with pre-written answers.

Visitors never need to sign up: they open the link and start chatting.

## Put it online (Render, free)
1. Make a free account on https://github.com and create a new repository named `shoironai`.
2. Upload everything in this folder **except `.env`** (it holds your secret key; `.gitignore` already skips it).
3. Make a free account on https://render.com using "Sign in with GitHub".
4. In Render click **New → Blueprint**, pick your `shoironai` repository and click **Apply**. Render reads `render.yaml`.
5. When Render asks for environment values, paste your key into `GEMINI_API_KEY` (or `DEEPSEEK_API_KEY`). Leave the other empty.
6. Wait a few minutes. Your site is live at a link like `https://shoironai.onrender.com`.

Notes:
- The free plan sleeps after 15 minutes without visitors; the first visit after that takes about 30–50 seconds to wake up.
- Each visitor can ask 8 questions per minute and 150 per day, so strangers can't use up your key. Change this with `LIMIT_PER_MIN` / `LIMIT_PER_DAY`.
- To use Claude instead, change the build command in `render.yaml` to `npm install` and add `ANTHROPIC_API_KEY`.

## Help Google find it
1. Open https://search.google.com/search-console and add your site link (choose "URL prefix").
2. Verify it (the "HTML tag" method: copy the `<meta>` tag into `public/index.html` `<head>`, upload, redeploy).
3. Click **URL inspection → Request indexing**. Google usually lists new sites within a few days to a few weeks.

## How it works
- `poets/*.md` — research profile of each poet (life, works, personality, speaking style, knowledge limits). The server puts the whole profile into the AI's instructions, so to improve a poet's answers, edit his profile.
- `server.js` — builds the prompt and streams the answer from DeepSeek, Gemini (free) or Claude (`ANTHROPIC_API_KEY`, needs `npm install`).
- `public/avatar.js` — draws each portrait in SVG; `public/app.js` animates it (breathing, blinking, mouth moves while speaking) and reads the answer aloud with the browser's built-in voice.
- `public/poets.js` — names, greetings, suggested questions and portrait colours.
