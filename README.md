# ChopMoney

Know how many days your money will last.

ChopMoney is a mobile-first web app that tells a Ghanaian university student how many days their allowance will last and how much they can safely spend today.

CSM399 Web-Based Concepts and Development, Group 44, KNUST.

> **Status:** skeleton. Lines marked **TODO** are not yet confirmed.

## Features (version 1)

- Days Until Broke countdown and daily safe-to-spend amount
- Budgets by category, with in-app alerts at 80% and 100%
- Savings jars and yearly fees spread over months
- Spending charts and a what-if view
- Mobile Money (MoMo) fee calculator
- Susu groups and bill splitting
- Admin dashboard with anonymous campus totals
- Dark mode and a responsive layout (phone, tablet, desktop)

Version 1 does not move real money or link to MoMo or banks. All transactions are entered by hand.

## Tech stack

| Part | Tool |
|---|---|
| Front end | React with Vite, React Router, React Context, plain CSS |
| Charts | Recharts |
| API | json-server **0.17.4** with json-server-auth |
| Data | `db.json` |
| Tests | Vitest, ESLint |

Do not upgrade json-server. Version 1.0 beta behaves differently and will break the app.

## Setup

### You need

- Git
- Node.js and npm (**TODO:** confirm the Node version)

### Install

```bash
git clone <TODO: repository URL>
cd chopmoney
git checkout dev
npm ci
```

### Configure

Create a file named `.env.local` in the project folder:

```
VITE_API_URL=http://localhost:3001
```

### Run

Open two terminals in the project folder.

```bash
# Terminal 1: API
npm run api
```

```bash
# Terminal 2: front end
npm run dev
```

Open the address that Vite prints (usually http://localhost:5173).

### Open on a phone (same Wi-Fi)

1. Find the laptop's IP address (`ipconfig` on Windows, `ifconfig` or `ip addr` on macOS and Linux).
2. In `.env.local`, set `VITE_API_URL=http://<laptop-ip>:3001`. On a phone, `localhost` means the phone itself.
3. Restart the front end with `npm run dev -- --host`, with the API still running.
4. On the phone, open `http://<laptop-ip>:5173`.

**TODO:** confirm that `npm run api` accepts connections from other devices.

## Demo accounts

**TODO:** add the seeded student and admin logins. Use demo passwords only.

## Tests

```bash
npm test        # TODO: confirm script name
npm run lint    # TODO: confirm script name
```

## Project structure

```
chopmoney/
  db.json          data and seed records
  server.js        API, login, /stats and /admin routes
  routes.json      who may read and write each collection
  src/
    api/           all fetch calls
    lib/money.js   calculation functions
    context/       signed-in user and theme
    components/    shared components
    pages/         one per screen
    styles/        colour tokens and base styles
  tests/           unit and permission tests
```

## Deployment

| What | Where | Link |
|---|---|---|
| Front end | Vercel (from `main`) | **TODO** |
| API | Render | **TODO** |

The Render copy resets to the seed data whenever it redeploys or restarts.

## Troubleshooting

**TODO:** add problems found during setup testing, with their fixes.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Team

| Role | Member |
|---|---|
| Project Manager | Edith Dziwornu |
| UI/UX Designer | Hilda Okyem Akomeah |
| Front-end | Nathaniel Ofori Acheampong |
| Front-end | Kelvin Owusu Bediako |
| Front-end | Manasseh Asiwomeh Azumah |
| Back-end | Frimpong Edmund Ansong |
| QA Engineer | Linnex Brempong Nsowah |
| Documentation Lead | Kwabena Antwi Otu-Danquah |
| DevOps / Git Lead | Nathaniel Aniweh Kumuriye Kantorgorje |
