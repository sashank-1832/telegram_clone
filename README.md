# Telegram Clone

Real-time 1-to-1 messaging app styled like Telegram Web.
**Stack:** React (Vite) · Node.js/Express · Socket.IO · Supabase (Postgres + Auth)

```
telegram-clone/
├── supabase/schema.sql     # database tables, trigger, RLS
├── backend/                # Express API + Socket.IO (port 4000)
└── frontend/               # React UI (port 5173)
```

## 1. Supabase setup
1. Create a project at https://supabase.com
2. SQL Editor → paste `supabase/schema.sql` → Run
3. Authentication → Providers → Email → turn **off** "Confirm email" (easier for testing)
4. Settings → API → copy **Project URL**, **anon key**, **service_role key**

## 2. Run backend
```bash
cd backend
cp .env.example .env     # fill SUPABASE_URL and SUPABASE_SERVICE_KEY
npm install
npm run dev
```

## 3. Run frontend
```bash
cd frontend
cp .env.example .env     # fill VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm install
npm run dev
```
Open http://localhost:5173, sign up two users (use a second browser/incognito window) and chat.

## 4. Push to GitHub
```bash
git init
git add .
git commit -m "Telegram clone: React + Express + Supabase"
git branch -M main
git remote add origin https://github.com/<your-username>/telegram-clone.git
git push -u origin main
```
`.env` files are git-ignored, so your secret keys are never uploaded.

## 5. Deploy (optional)
- Frontend → Vercel/Netlify (set `VITE_*` env vars, `VITE_API_URL` = backend URL)
- Backend → Render/Railway (set env vars, `CLIENT_URL` = frontend URL)
- Database → already hosted on Supabase

## How it works
Login uses Supabase Auth. The frontend sends the user's JWT to the backend, which verifies it, saves messages in Supabase, and pushes them instantly to both users through Socket.IO.
