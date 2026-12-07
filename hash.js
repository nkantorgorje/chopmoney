// Usage: node scripts/hash.js "somePassword"  -> paste the output into db.json as passwordHash
const { hashPassword } = require('../auth');
console.log(hashPassword(process.argv[2] || 'chopmoney123'));
