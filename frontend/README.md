# DisasterLink Dashboard

React command-center dashboard for the DisasterLink API at `http://localhost:3000/api`.

## Setup

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Open `http://localhost:5173`.

By default, `/` opens the public citizen incident report form. Citizens do not need to log in. Staff can use `Staff login` or go to `/login`.

## Environment

```env
VITE_API_URL=http://localhost:3000/api
VITE_SOCKET_URL=http://localhost:3000
```

## Seed Login

- Phone: `+919876543210`
- PIN: `1234`

## Features

- JWT login, persisted auth, protected routes, role-based navigation
- Dark sidebar, topbar user profile, socket connection indicator
- Dashboard summary, recent incidents, map preview
- Full Leaflet incident map with severity-colored pins and filters
- Incident table, filters, sort, detail modal, updates, new incident form with click-map location
- Resource grid, add/edit modal, incident assignment
- Assignment Kanban with valid next-state actions
- Admin analytics with pie, bar, and donut charts
