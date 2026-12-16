# AccessMap – Presentation Deck

Concise slide-by-slide content for a hackathon-style pitch.

---

## Slide 1 — Title

**AccessMap – Making Every Street Accessible**  
Crowdsourced urban accessibility mapping  
Tagline: Spot barriers. Pin them. Help cities act.

---

## Slide 2 — Problem

- Sidewalk barriers are common but poorly documented
- Missing ramps, blocked paths, construction debris, inaccessible entrances
- Planners lack timely, geotagged citizen evidence
- People with mobility needs cannot plan safe routes

---

## Slide 3 — Solution

- A web map where anyone can report accessibility issues
- Color-coded statuses: accessible / partially / inaccessible
- Photos + descriptions attached to map pins
- Admin workflow to verify and resolve reports
- Works immediately with localStorage; optionally syncs via Supabase

---

## Slide 4 — Key Features

1. Explore Map — filters, legend, sample toggle, Leaflet markers  
2. Report Issue — click map or use GPS, validate, upload image  
3. Dashboard — latest reports + category/status charts  
4. Admin — demo passcode, verify / resolve / reopen  
5. Sample Jaipur data — labelled, toggleable, excluded from admin

---

## Slide 5 — Architecture

```
React (Vite) UI
    ↓
src/lib/data.js  →  list / add / update / stats
    ↓                    ↓
localStorage      Supabase (optional)
                         + Storage bucket
```

- Simple page state router (no heavy routing lib)
- OpenStreetMap tiles via Leaflet

---

## Slide 6 — Tech Stack

| Layer | Choice |
|-------|--------|
| UI | React + Vite + Tailwind CSS v4 |
| Map | Leaflet + react-leaflet + OSM |
| Charts | Recharts |
| Icons | lucide-react |
| Data | localStorage / Supabase |

No paid APIs required.

---

## Slide 7 — Demo Flow

1. Open Landing → see live citizen stats  
2. Explore Map → filter category/status, toggle samples  
3. Report Issue → pin location, submit with photo  
4. See new marker on Explore Map  
5. Admin (`admin123`) → Verify → Resolve → stats update  
6. Refresh browser → data persists

---

## Slide 8 — Impact

- Gives residents a voice with map evidence
- Helps municipalities prioritise fixes
- Raises awareness of everyday accessibility barriers
- Demo-ready for civic tech / smart city showcases

---

## Slide 9 — Limitations (demo)

- Client-side admin passcode (not production auth)
- Open Supabase RLS policies for hackathon ease
- Base64 images in localStorage when Storage is off
- No deep links or multi-city admin orgs yet

---

## Slide 10 — Future Scope

- Secure auth & role-based access
- Locked RLS + moderation
- PWA offline sync
- Heatmaps, open-data export, route planning
- Multilingual, WCAG-first UX

---

## Slide 11 — Closing

**AccessMap**  
Making Every Street Accessible  
Try it: report → map → verify → resolve.
