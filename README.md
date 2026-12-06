# Huurbaken — Standalone Admin Portal

> **Dedicated, domain-independent React + TypeScript Admin Panel for Huurbaken** — built to run on its own port (`:5174`) locally and deploy to its own private domain (e.g., `admin.huurbaken.de`) on Vercel.

Enables Huurbaken's acquisition team to monitor and manage every property owner inquiry, callback request, bilingual case study, testimonial, FAQ, and live homepage KPI directly in real time.

---

## Architecture Overview

```mermaid
flowchart LR
    Staff["Huurbaken Acquisition Team<br/>Separate Admin Domain / :5174"]
    Auth["AuthContext<br/>Token Authentication Guard"]
    Pages["Admin Modules<br/>Dashboard · Leads · Callbacks<br/>Case Studies · Testimonials · FAQs · KPIs"]
    API["Django Admin REST API<br/>/api/admin/* (Render / :8000)"]
    Public["Public Website (:5173 / Vercel)<br/>Reflects CMS & KPI Changes Live"]

    Staff --> Auth --> Pages
    Pages -->|"Authorization: Token ..."| API
    API -.->|"Live /api/overview/"| Public
```

---

## Tech Stack

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Core** | React `19` + TypeScript `5.8` (`.tsx`) | Strict type-safe admin dashboard |
| **Build Tool** | Vite `6.3` | Dedicated `port: 5174` + `/api` proxy to Django |
| **Styling** | Tailwind CSS `4.1` (`@tailwindcss/vite`) | Logo-matched HuurBaken Maritime Navy (`#0F2D4E`) & Beacon Amber (`#D87E2A`) theme |
| **Typography** | **Playfair Display** + **DM Sans** | Real-estate editorial serif headings paired with clean geometric dashboard sans-serif |
| **Animations** | Framer Motion `12` | Smooth card entrances and responsive mobile sidebar drawer |
| **Routing** | React Router DOM `7.5` | Protected route guards (`ProtectedLayout`) & modular admin views |
| **Icons** | `lucide-react` | Dashboard & action iconography |
| **Security** | DRF Token Auth + `X-Robots-Tag: noindex` | Staff-only API access + prevents search-engine indexing of admin domain |

---

## Brand Identity (Typography & Logo-Matched Colors)

### Typography
- **Display & Headings:** `Playfair Display` (Google Fonts — weights `500`, `600`, `700`)
- **Dashboard UI, Tables & Forms:** `DM Sans` (Google Fonts — weights `400`, `500`, `600`, `700`)

### Color Palette (Extracted from `logo.png`)
| Role | Name | Hex Code | Usage |
| :--- | :--- | :--- | :--- |
| **Primary Brand** | Maritime Navy | `#0F2D4E` | Sidebar, login screen, modal headers, primary buttons |
| **Primary Hover** | Harbour Navy | `#183E68` | Hover states, dark surfaces |
| **Deep Surface** | Midnight Navy | `#091D34` | Modal & drawer overlays |
| **Primary Accent** | Beacon Amber | `#D87E2A` | Active accents, icons, focus rings |
| **Accent Glow** | Sunlit Beacon Gold | `#E8A33D` | Active sidebar pill, dark-background highlights |
| **Soft Highlight** | Warm Beacon Tint | `#FDF3E4` | Subtle warm callouts |
| **Workspace Canvas** | Ivory Snow | `#F8F9FB` | Main dashboard background |
| **Secondary Surface** | Harbour Mist | `#EEF2F6` | Table headers & secondary panels |
| **Border** | Harbour Stone | `#D8E0EA` | Card & table dividers |
| **Primary Text** | Deep Slate Ink | `#0D1B2A` | Table rows & primary UI text |
| **Secondary Text** | Harbour Slate | `#4F6072` | Subtitles & metadata |

---

## Key Features

- **Secure Admin Login (`/login`):** Token-authenticated login against Django staff/superuser accounts with session verification (`/api/admin/auth/me/`), password visibility toggle, and clean sign-out revocation.
- **Live Acquisition Dashboard (`/`):** Real-time metrics for total property inquiries, unread new leads, pending callbacks, total residential units offered, total submitted monthly rent (€), and recent activity tables.
- **Property Owner Inquiries (`/inquiries`):** Search by owner name, email, phone, city, or `HB-` reference code; filter by status; update lead pipeline stage (`New Lead` → `Contacted` → `Offer Sent` → `Closed`); view full details & save internal notes in a native `<dialog>` modal; delete records.
- **Callback Requests (`/callbacks`):** Searchable table of owners requesting 24-hour phone calls with one-click `tel:` links and live status toggles (`Pending` → `Called` → `Completed`).
- **Full Bilingual CMS (`NL` & `EN`):**
  - **Case Studies (`/acquisitions`):** Create, edit, feature/hide, and delete acquired properties.
  - **Testimonials (`/testimonials`):** Create, edit, and delete bilingual seller testimonials.
  - **FAQs (`/faqs`):** Create, edit, and delete categorized bilingual FAQs.
  - **Dynamic Site KPIs (`/metrics`):** Edit the public homepage's animated hero metrics (`€420M+`, `24h`, `0%`, `18 days`) directly from the browser.

---

## Folder Structure

```text
Admin/
├── public/
│   └── favicon.png
├── src/
│   ├── assets/                  # Official HuurBaken logo.png & favicon.png
│   ├── components/
│   │   └── StatusBadge.tsx      # Accessible lead & callback status badges
│   ├── Context/
│   │   ├── authContextInstance.ts
│   │   └── AuthContext.tsx      # Token persistence & session verification
│   ├── hooks/
│   │   └── useAuth.ts
│   ├── Layouts/
│   │   └── AdminLayout.tsx      # Responsive sidebar, mobile drawer, live status bar
│   ├── pages/
│   │   ├── LoginPage.tsx        # Staff sign-in screen
│   │   ├── DashboardPage.tsx    # Live acquisition overview
│   │   ├── InquiriesPage.tsx    # Property owner leads table + detail modal
│   │   ├── CallbacksPage.tsx    # Callback requests management
│   │   ├── AcquisitionsPage.tsx # Bilingual Case Studies CRUD
│   │   ├── TestimonialsPage.tsx # Bilingual Testimonials CRUD
│   │   ├── FaqsPage.tsx         # Bilingual FAQs CRUD
│   │   └── SiteMetricsPage.tsx  # Live Homepage KPI editor
│   ├── routers/
│   │   └── AdminRouter.tsx      # Auth-protected routes
│   ├── services/
│   │   └── adminApi.ts          # Typed REST client for /api/admin/*
│   ├── App.tsx
│   ├── index.css
│   ├── main.tsx
│   └── vite-env.d.ts
├── .env.example                 # Env template for separate-domain deployment
├── eslint.config.js
├── index.html
├── package.json
├── tsconfig.json
├── vercel.json                  # SPA rewrites + noindex + security headers
└── vite.config.ts               # Dedicated Port 5174 + /api proxy
```

---

## Localhost Setup

### Prerequisites
- **Node.js 20+** and **npm 10+**
- **Huurbaken Backend** running at `http://127.0.0.1:8000` (with migrations & `seed_huurbaken` applied)

### 1. Clone & Install Packages
```powershell
git clone https://github.com/<YOUR_USERNAME>/huurbaken-admin.git
cd huurbaken-admin
npm install
```

### 2. Configure Environment
Copy `.env.example` to `.env`:
```powershell
Copy-Item .env.example .env
```
```env
VITE_API_BASE_URL=/api
VITE_PUBLIC_SITE_URL=http://localhost:5173
```

### 3. Start Admin Portal (Port 5174)
```powershell
npm run dev
```
Open **`http://localhost:5174`** in your browser.

**Default Local Credentials (seeded via `seed_huurbaken`):**
- **Username:** `admin`
- **Password:** `Huurbaken@2026`

### 4. Production Build & Lint Check
```powershell
npm run build
npm run lint
npm run preview
```

---

## Environment Variables

| Variable | Local Default | Production (Vercel) | Description |
| :--- | :--- | :--- | :--- |
| `VITE_API_BASE_URL` | `/api` (Vite proxy) | `https://<your-backend>.onrender.com/api` | Base URL of the Django REST API |
| `VITE_PUBLIC_SITE_URL` | `http://localhost:5173` | `https://<your-frontend>.vercel.app` | Link target for the "View Public Website" button |

---

## Deploying to Vercel on a Separate Domain

1. Push this repository to its own GitHub repo (`huurbaken-admin`).
2. Open **Vercel → Add New Project** and import it (**Framework Preset: Vite**).
3. Add Environment Variables:
   - `VITE_API_BASE_URL` = `https://<your-render-backend>.onrender.com/api`
   - `VITE_PUBLIC_SITE_URL` = `https://<your-frontend>.vercel.app`
4. Attach your custom admin domain (e.g., `admin.huurbaken.de`) under **Vercel Project → Settings → Domains**.
5. Add that live Admin URL to `CORS_ALLOWED_ORIGINS` and `CSRF_TRUSTED_ORIGINS` on your Render Backend service.
