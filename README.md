# AccessMap – Making Every Street Accessible

Crowdsourced urban accessibility mapping for sidewalks, ramps, and public spaces.

## Problem

Cities often lack timely, location-specific data on accessibility barriers. Residents encounter broken footpaths, missing wheelchair ramps, blocked sidewalks, and inaccessible entrances—but that information rarely reaches planners in a structured, map-ready form.

## Solution

AccessMap lets citizens pin accessibility issues on an interactive OpenStreetMap-based map, attach photos and status labels, and helps demo “city” admins verify and resolve reports. The app works offline-capable via **localStorage** by default, with optional **Supabase** for shared persistence and image storage.

## Features

- **Landing page** with live citizen-report stats and a 3-step how-it-works flow
- **Explore Map** with color-coded Leaflet CircleMarkers, filters, sample-data toggle, legend, and popups
- **Report Issue** with map click / geolocation pin, validation, optional image upload, and success redirect
- **User Dashboard** with latest citizen report cards and Recharts breakdowns by category and status
- **Admin** (demo passcode) with pending / verified / resolved actions that update data and stats
- **Sample reports** around Jaipur (configurable) clearly labelled and excluded from admin

## Tech stack

- React + Vite (JavaScript)
- Tailwind CSS v4 (`@tailwindcss/vite`)
- Leaflet + react-leaflet + OpenStreetMap tiles
- lucide-react icons
- Recharts (dashboard charts)
- Optional Supabase (Postgres + Storage)

## Setup

```bash
npm install
cp .env.example .env   # optional
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

### Environment variables

See `.env.example`:

| Variable | Purpose |
|----------|---------|
| `VITE_SUPABASE_URL` | Supabase project URL (optional) |
| `VITE_SUPABASE_ANON_KEY` | Supabase anon key (optional) |
| `VITE_ADMIN_PASS` | Admin passcode (default `admin123`) |

Without Supabase vars, all data persists in `localStorage` under `accessmap_reports`.

### Optional Supabase

1. Create a free Supabase project.
2. Run `supabase/schema.sql` in the SQL editor (creates `reports`, RLS demo policies, and `report-images` bucket).
3. Copy project URL and anon key into `.env`.
4. Restart `npm run dev`.

## Scripts

```bash
npm run dev      # development server
npm run build    # production build
npm run preview  # preview production build
```

## Deploy to Vercel

1. Push this repo to GitHub (or import the folder in Vercel).
2. Create a new Vercel project → Framework Preset: **Vite**.
3. Add env vars from `.env.example` if using Supabase / custom admin pass.
4. Deploy. Build command: `npm run build`, output: `dist`.

## Demo-only limitations

- Admin gate is a **client-side passcode** (`VITE_ADMIN_PASS`) — not real auth.
- Supabase schema ships with **open RLS policies** for hackathon demos — lock down before production.
- Image uploads without Supabase store **compressed base64** in localStorage (size-limited).
- Routing is simple in-app state (no deep-linkable URLs).

## Future scope

- Real auth (email / OAuth) and role-based admin
- Strict RLS, moderation queue, and abuse reporting
- Mobile PWA + offline queue sync
- City dashboards, heatmaps, and export to open data portals
- Multilingual UI and WCAG-oriented route planning

## Not completed / deferred

- Deep-linkable routes / shareable report URLs
- Production-grade authentication and locked-down RLS
- Automated E2E test suite (manual browser verification performed instead)
- Multi-city admin orgs / heatmaps / PWA offline queue

## Architecture / backend

No custom server. The React app talks directly to **Supabase** (hosted Postgres + Storage, the backend-as-a-service) when `VITE_SUPABASE_*` is set. Without it, data stays in the browser's localStorage (single-device demo only). For a shared, crowdsourced demo, configure Supabase.
