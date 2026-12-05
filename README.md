# Huurbaken — Standalone Admin Portal (Port 5174 / Separate Domain)

Dedicated React + TypeScript Admin Panel for managing Huurbaken property owner leads, callbacks, bilingual CMS content, and live homepage KPIs. Ready for standalone deployment on **Vercel** on its own domain (e.g., `admin.huurbaken.de`).

## Deploy on Vercel
1. Push this `Admin/` folder to its own GitHub repository.
2. Import the repo in Vercel (Framework Preset: **Vite**).
3. Add Environment Variables:
   - `VITE_API_BASE_URL=https://your-backend.onrender.com/api`
   - `VITE_PUBLIC_SITE_URL=https://your-frontend.vercel.app`
4. Deploy! (`vercel.json` handles SPA routing, `X-Robots-Tag: noindex, nofollow`, and security headers.)

## Run Locally
```bash
npm install
npm run dev
```
Runs at `http://localhost:5174`.
