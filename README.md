# ChopMoney API

JSON-server 0.17.4 + custom `server.js` (auth + ownership rules).

    npm install
    npm start            # http://localhost:3001

Env (Render): `TOKEN_SECRET` (required in production), `PORT` (set by Render).

Seed logins (password for all: `chopmoney123`):
admin@chopmoney.test (admin), kofi@chopmoney.test, abena@chopmoney.test

## Endpoints
| Method | Path | Notes |
|---|---|---|
| GET | /health | public |
| POST | /register | `{name,email,password(8+)}` -> `{token,accessToken,user}`; role always `student` (alias: /auth/signup) |
| POST | /login | `{email,password}` -> `{token,accessToken,user}` (alias: /auth/login) |
| GET | /me | current user |
| CRUD | /transactions, /budgets, /jars | token required; users only see/edit their own |
| CRUD | /users | admin only; hashes never returned |

Send `Authorization: Bearer <token>`.

## Rules
- Money fields (`amountPesewas`, `limitPesewas`, `targetPesewas`, `savedPesewas`) must be whole integers.
- `userId` is set by the server on create and cannot be changed.
- No nested routes, `_embed`, or `_expand`.
- New seed user hash: `node scripts/hash.js "password"`.
