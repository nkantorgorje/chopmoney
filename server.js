import jsonServer from 'json-server'
import auth from 'json-server-auth'

const server = jsonServer.create()
const router = jsonServer.router('db.json')
const middlewares = jsonServer.defaults()

server.db = router.db
server.use(middlewares)
server.use(auth)
server.use(router)

const port = process.env.PORT || 3001
server.listen(port, '0.0.0.0', () => {
  console.log(`API running on port ${port}`)
})