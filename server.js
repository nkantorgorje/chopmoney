import { readFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import jsonServer from 'json-server'
import auth from 'json-server-auth'

// json-server-auth hardcodes its signing secret and ignores JWT_SECRET_KEY, which
// would let anyone forge tokens. Its code reads the constant at call time, so we
// overwrite it here before any request is handled.
const require = createRequire(import.meta.url)
const constants = require('json-server-auth/dist/constants')
const jwt = require('jsonwebtoken')

const secret = process.env.JWT_SECRET_KEY
if (process.env.NODE_ENV === 'production' && (!secret || secret.length < 32)) {
  console.error('Refusing to start: set JWT_SECRET_KEY (32+ random characters).')
  process.exit(1)
}
if (secret) constants.JWT_SECRET_KEY = secret

const server = jsonServer.create()
const router = jsonServer.router('db.json')
const middlewares = jsonServer.defaults()

// Ownership rules live in routes.json (600 = only the owner can read/write,
// 644 = everyone reads, 640 = signed-in users read, owner writes).
// Records are owned through their `userId` field (for users, their own `id`).
const rules = auth.rewriter(JSON.parse(readFileSync(new URL('./routes.json', import.meta.url))))

server.db = router.db
server.use(middlewares)
server.use(jsonServer.bodyParser)

// Nobody can pick their own role: every new account is a student.
// (The admin account is seeded in db.json.)
server.post(['/register', '/signup', '/users'], (req, _res, next) => {
  if (req.body) req.body.role = 'student'
  next()
})

// json-server-auth guards single records, but NOT list requests: without this,
// GET /transactions would return every student's rows. So we:
//  - hide the guard-prefixed paths (/600/..., /644/...) that would skip these rules
//  - force list requests to the caller's own records
//  - stop clients re-assigning a record to someone else
//  - drop _expand/_embed (they could pull in users and their password hashes)
// The token's signature is verified by json-server-auth right after this runs;
// here we only read `sub` to scope the query.
const OWNED = ['allowances', 'transactions', 'budgets', 'jars', 'fees']

// Returns the verified user id from the Bearer token, or null.
function callerId(req) {
  try {
    const token = (req.headers.authorization || '').split(' ')[1]
    const claims = jwt.verify(token, constants.JWT_SECRET_KEY, { algorithms: ['HS256'] })
    return Number(claims.sub)
  } catch {
    return null
  }
}

server.use((req, res, next) => {
  const [, coll, id] = req.path.split('/')
  if (/^\d{3}$/.test(coll)) return res.status(404).jsonp('Not found')

  // The query string is re-read from req.url further down, so edit the URL itself.
  const url = new URL(req.url, 'http://localhost')
  url.searchParams.delete('_expand')
  url.searchParams.delete('_embed')
  delete req.query._expand
  delete req.query._embed

  if (OWNED.includes(coll)) {
    const me = callerId(req)
    if (me === null) return res.status(401).jsonp('Sign in required')

    if (id) {
      // Missing record: 404 instead of letting the guard crash.
      if (!router.db.get(coll).getById(id).value()) return res.status(404).jsonp('Not found')
    } else if (req.method === 'GET') {
      // json-server-auth's list guard only checks that the caller owns *some* record
      // anywhere in the collection (a new student would get 403 on an empty list, and
      // others' rows would leak). So we scope the list to the caller and serve it here.
      url.searchParams.set('userId', String(me))
      req.query.userId = String(me)
      req.url = url.pathname + url.search
      return router(req, res, next)
    }

    if (['PUT', 'PATCH'].includes(req.method) && req.body?.userId !== undefined && Number(req.body.userId) !== me) {
      return res.status(403).jsonp('You cannot change a record owner')
    }
  }

  // A student may PATCH their own profile (theme, campus) but never their role.
  if (coll === 'users' && id && ['PUT', 'PATCH'].includes(req.method) && req.body) {
    const existing = router.db.get('users').getById(id).value()
    if (existing) {
      if (req.body.role !== undefined && req.body.role !== existing.role) {
        return res.status(403).jsonp('You cannot change your role')
      }
      req.body.role = existing.role
    }
  }
  req.url = url.pathname + url.search
  next()
})

server.use(rules)
server.use(auth)

// Never send password hashes back, even to the account owner.
router.render = (_req, res) => {
  const strip = (d) => {
    if (Array.isArray(d)) return d.map(strip)
    if (d && typeof d === 'object') {
      const rest = { ...d }
      delete rest.password
      return rest
    }
    return d
  }
  res.jsonp(strip(res.locals.data))
}

server.use(router)

const port = process.env.PORT || 3001
server.listen(port, '0.0.0.0', () => {
  console.log(`API running on port ${port}`)
})
