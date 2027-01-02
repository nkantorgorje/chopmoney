import jsonServer from 'json-server'
import auth from 'json-server-auth'
import { expenseMiddleware } from './expenseMiddleware.js'
import { savingsMiddleware } from './savingsMiddleware.js'
import { communityMiddleware } from './communityMiddleware.js'
import { reportingMiddleware } from './reportingMiddleware.js'
import { catalogMiddleware } from './catalogMiddleware.js'
import { privacyMiddleware } from './privacyMiddleware.js'

const server = jsonServer.create()
const router = jsonServer.router('db.json')
const middlewares = jsonServer.defaults()

server.db = router.db
server.use(middlewares)
server.use(privacyMiddleware())
server.use(auth)
server.use(jsonServer.bodyParser)
server.use(catalogMiddleware(router.db))
server.use(reportingMiddleware(router.db))
server.use(communityMiddleware(router.db))
server.use(savingsMiddleware(router.db))
server.use(expenseMiddleware(router.db))
server.use(router)

const port = process.env.PORT || 3001
server.listen(port, '0.0.0.0', () => {
  console.log(`API running on port ${port}`)
})