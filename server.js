// server.js — ChopMoney API (JSON-server 0.17.4 + auth + ownership rules)
// Money is ALWAYS whole pesewas (integers). GH₵12.50 = 1250.
const jsonServer = require('json-server');
const path = require('path');
const { hashPassword, verifyPassword, createToken, verifyToken } = require('./auth');

const server = jsonServer.create();
const router = jsonServer.router(path.join(__dirname, 'db.json'));
const db = router.db; // lowdb instance
const PORT = process.env.PORT || 3001;

// Collections whose records belong to one user (have a userId field)
const OWNED = ['transactions', 'budgets', 'jars'];
// Collections any signed-in user may read/write freely (add susu later with its own rules)
const ADMIN_ONLY = ['users'];

const publicUser = ({ passwordHash, ...rest }) => rest;
const nextId = (coll) => db.get(coll).value().reduce((m, r) => Math.max(m, Number(r.id) || 0), 0) + 1;
const isPesewas = (n) => Number.isInteger(n) && n >= 0;

server.use(jsonServer.defaults());
server.use(jsonServer.bodyParser);

// ---------- Public routes ----------
server.get('/health', (_req, res) => res.json({ ok: true }));

const signup = (req, res) => {
  const { name, email, password } = req.body || {};
  if (!name || !email || !password || password.length < 8) {
    return res.status(400).json({ error: 'name, email and a password of 8+ characters are required' });
  }
  const exists = db.get('users').find((u) => u.email.toLowerCase() === String(email).toLowerCase()).value();
  if (exists) return res.status(409).json({ error: 'Email already registered' });

  const user = {
    id: nextId('users'),
    name: String(name).trim(),
    email: String(email).trim().toLowerCase(),
    role: 'student', // role can never be set by the client
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };
  db.get('users').push(user).write();
  const token = createToken(user);
  res.status(201).json({ token, accessToken: token, user: publicUser(user) });
};

const login = (req, res) => {
  const { email, password } = req.body || {};
  const user = db.get('users').find((u) => u.email.toLowerCase() === String(email || '').toLowerCase()).value();
  if (!user || !verifyPassword(password || '', user.passwordHash)) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }
  const token = createToken(user);
  res.json({ token, accessToken: token, user: publicUser(user) });
};

// /register and /login match the sprint issue; /auth/* kept as aliases
server.post(['/register', '/auth/signup'], signup);
server.post(['/login', '/auth/login'], login);

// ---------- Auth gate: everything below needs a valid token ----------
server.use((req, res, next) => {
  const header = req.headers.authorization || '';
  const payload = header.startsWith('Bearer ') ? verifyToken(header.slice(7)) : null;
  if (!payload) return res.status(401).json({ error: 'Sign in required' });
  const user = db.get('users').find({ id: payload.id }).value();
  if (!user) return res.status(401).json({ error: 'Account no longer exists' });
  req.user = user;
  next();
});

server.get('/me', (req, res) => res.json(publicUser(req.user)));

// ---------- Ownership rules ----------
server.use((req, res, next) => {
  const [, coll, id, extra] = req.path.split('/');
  const isAdmin = req.user.role === 'admin';

  if (extra) return res.status(404).json({ error: 'Nested routes are not available' });

  // Block relation expansion — it could leak other users' data
  delete req.query._embed;
  delete req.query._expand;

  if (ADMIN_ONLY.includes(coll)) {
    if (!isAdmin) return res.status(403).json({ error: 'Admins only' });
    return next();
  }

  if (!OWNED.includes(coll)) return res.status(404).json({ error: 'Unknown resource' });

  // Single record: must belong to the caller (admins may read, not write, others' records)
  if (id) {
    const record = db.get(coll).find((r) => String(r.id) === String(id)).value();
    if (!record) return res.status(404).json({ error: 'Not found' });
    const mine = record.userId === req.user.id;
    if (!mine && !(isAdmin && req.method === 'GET')) {
      return res.status(403).json({ error: 'Not your record' });
    }
  }

  if (req.method === 'GET' && !id && !isAdmin) req.query.userId = String(req.user.id); // list: only mine

  if (req.method === 'POST') req.body.userId = req.user.id; // ownership is server-assigned
  if (['PUT', 'PATCH'].includes(req.method) && req.body) req.body.userId = req.user.id; // cannot be reassigned

  // Money validation
  const moneyFields = ['amountPesewas', 'limitPesewas', 'targetPesewas', 'savedPesewas'];
  if (['POST', 'PUT', 'PATCH'].includes(req.method)) {
    for (const f of moneyFields) {
      if (f in (req.body || {}) && !isPesewas(req.body[f])) {
        return res.status(400).json({ error: `${f} must be a whole number of pesewas (>= 0)` });
      }
    }
    if (req.method === 'POST') req.body.createdAt = new Date().toISOString();
  }
  next();
});

// Never leak password hashes, even to admins
router.render = (_req, res) => {
  const strip = (d) => (Array.isArray(d) ? d.map(strip) : d && typeof d === 'object' ? publicUser(d) : d);
  res.jsonp(strip(res.locals.data));
};

server.use(router);
server.listen(PORT, () => console.log(`ChopMoney API on :${PORT}`));
