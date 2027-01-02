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

`json-server` is pinned to exactly `0.17.4`, and `json-server-auth` is pinned too.

> **Warning:** keep json-server at exactly 0.17.4. Do not run `npm i json-server` or `npm audit fix --force`. Both could break the API. Install with `npm install` (no package names).

## Setup

### You need

- Git
- Node.js 24 (CI runs on Node 24) and npm. Check yours with `node -v`.

### Install

```bash
git clone <TODO: repository URL>
cd chopmoney
git checkout dev
npm install
```

### Configure

Copy the example file to `.env.local`:

```bash
cp .env.example .env.local        # Windows (cmd): copy .env.example .env.local
```

It should contain:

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

`npm run api` accepts connections from other devices, because the API binds to `0.0.0.0` in the current `server.js`. Keep that binding when the real `server.js` lands.

## Demo accounts

Use these seeded accounts to log in. They hold demo data only.

| Email | Password |
|---|---|
| `test1@chopmoney.test` | `Test1234!` |
| `test2@chopmoney.test` | `Test1234!` |
| `test3@chopmoney.test` | `Test1234!` |

**TODO:** confirm the passwords for `test2` and `test3`, and add the admin login if there is one.

## Security

`json-server-auth` is a teaching-level security layer for a course project with no real money or data. `npm audit` may report vulnerabilities in its dependencies. The team is keeping the pinned versions and not forcing a fix.

Mitigations:

- A strong `JWT_SECRET_KEY` set on Render
- Login tokens that expire after 1 hour

`json-server-auth` does not read `JWT_SECRET_KEY` from the environment by itself; its key is hard-coded as `json-server-auth-123456`. If `server.js` does not apply the variable, setting it on Render does nothing.

**For Frimpong's `server.js`.** This project is an ES module (`"type": "module"`), so use `import`, not `require`. Add this near the other imports:

```js
import constants from 'json-server-auth/dist/constants.js'

if (process.env.JWT_SECRET_KEY) {
  constants.JWT_SECRET_KEY = process.env.JWT_SECRET_KEY
}
```

**Not yet tested in the team's `server.js`.** Once it is added, check that a token signed with the old public key is rejected (401).

## Tests

```bash
npm test
npm run lint
```

## Project structure

```
chopmoney/
  db.json          data and seed records
  server.js        API setup: login and the middleware below
  expenseMiddleware.js    expense rules
  savingsMiddleware.js    jar and fee deposits (POST /savings/deposit)
  communityMiddleware.js  susu groups, bills and settlements
  reportingMiddleware.js  anonymous campus totals (GET /reports/campus)
  catalogMiddleware.js    categories and MoMo rates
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

`main` and `dev` are protected:

- Open a pull request into `dev`
- One approval is required
- The `lint-and-test` check must pass
- No direct pushes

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
