# NEXORA AI

Mobile-friendly starter for NEXORA AI: static frontend on GitHub Pages, Node.js API on Render, Gemini API on the backend, and optional Supabase Auth.

## 1. Configure frontend

Edit `frontend/config.js`:
- `API_BASE_URL`: your Render service URL
- `SUPABASE_URL`: Supabase Project URL
- `SUPABASE_PUBLISHABLE_KEY`: Supabase Publishable/anon key

Only public Supabase values belong in frontend config. Never put Supabase Secret/service-role keys, Gemini API keys, or database passwords in frontend files or GitHub.

## 2. Deploy backend to Render

Create a **Web Service** from this GitHub repository:
- Root Directory: `backend`
- Build Command: `npm install`
- Start Command: `npm start`

Add Render Environment Variables:
- `GEMINI_API_KEY`: your Gemini key
- `GEMINI_MODEL`: `gemini-2.5-flash` (change if unavailable in your AI Studio account)
- `FRONTEND_URL`: `https://YOUR-GITHUB-USERNAME.github.io`

After deploy, test `https://YOUR-RENDER-SERVICE.onrender.com/api/health`.

## 3. Enable GitHub Pages

In GitHub repository: Settings → Pages → Build and deployment → Source: **GitHub Actions**.
The workflow deploys the `frontend/` directory whenever it changes on `main`.

## 4. Supabase Auth

Use the Project URL and Publishable key in `frontend/config.js`. In Supabase Authentication → URL Configuration, add your GitHub Pages URL to Site URL / Redirect URLs as appropriate.

## Important limitations

This starter includes a working Gemini chat endpoint and basic Supabase email/password auth UI. It does **not** yet implement browser automation, persistent chat history, user-specific database tables, or production-grade rate limiting. Those should be added with authentication checks, Row Level Security, and explicit user confirmation before the agent takes actions on websites.
