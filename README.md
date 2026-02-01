# Weather Analytics Dashboard

A React-based weather dashboard that displays current weather, forecasts, historical trends, and interactive visualizations for one or more locations.

## Features

- **Dashboard** – Summary cards for multiple cities with current temp, condition icon, humidity, wind. Real-time updates every 60s.
- **Detailed view** – Per-city page with 5–7 day forecast, hour-by-hour forecast, and stats (pressure, dew point, UV index).
- **Search & favorites** – API-based city search with autocomplete; pin favorites to the dashboard. Favorites persist in `localStorage`.
- **Charts** – Recharts: temperature trends (hourly & daily), precipitation chance, wind speed. Tooltips and responsive layout.
- **Settings** – Toggle between Celsius and Fahrenheit (persisted).
- **Caching** – Weather data cached for 60 seconds to meet “real-time” requirement and reduce API calls.
- **API** – **[Open-Meteo](https://open-meteo.com/)** – free, no API key required.

## Tech stack

- React 18 (hooks)
- Redux Toolkit (weather, favorites, temp unit)
- React Router 6
- Recharts
- Tailwind CSS
- TypeScript
- Vite

## Setup

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Run** (no API key or `.env` needed)

   ```bash
   npm run dev
   ```

   Open the URL shown (e.g. `http://localhost:5173`).

## Deploy on Vercel

1. Push the project to **GitHub**, **GitLab**, or **Bitbucket**.
2. Go to [vercel.com](https://vercel.com) and sign in.
3. Click **Add New** → **Project** and import your repo.
4. Vercel will detect **Vite** and set:
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
5. Click **Deploy**. No env vars are needed (Open-Meteo needs no API key).

The repo includes a `vercel.json` that routes all paths to `index.html` so React Router works (e.g. `/city/London`, `/settings`).

## Scripts

- `npm run dev` – Start dev server
- `npm run build` – Production build
- `npm run preview` – Preview production build

## Bonus (optional)

- **Google Sign-In** – Can be added via Firebase Auth or `@react-oauth/google`.
- **Real-time** – Data is refreshed every 60s and cache TTL is 60s so data is not older than 60s when displayed.
