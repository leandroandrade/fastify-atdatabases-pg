const fp = require('fastify-plugin')
const createConnectionPool = require('@databases/pg')

async function fastifyAtdatabasesPg (fastify, options) {
  const { namespace, ...opts } = options

  const { sql } = createConnectionPool
  const db = createConnectionPool(opts)

  fastify.addHook('onClose', (_, done) => {
    db.dispose().then(done)
  })

  async function ensureReady () {
    try {
      await db.query(sql`SELECT 1`)
      return db
    } catch (err) {
      throw new Error(`fastify-atdatabases-pg cannot ensure that database is ready: ${err.message}`)
    }
  }

  const decoratorObject = {
    sql,
    db,
    ensureReady
  }

  if (namespace) {
    if (!fastify.pg) {
      fastify.decorate('pg', {})
    }

    if (fastify.pg[namespace]) {
      throw new Error(`fastify-atdatabases-pg has already been registered with namespace "${namespace}"`)
    }

    fastify.pg[namespace] = decoratorObject
  } else {
    if (fastify.pg) {
      throw new Error('fastify-atdatabases-pg has default namespace "pg" is already registered')
    }

    fastify.decorate('pg', decoratorObject)
  }
}

module.exports = fp(fastifyAtdatabasesPg, {
  fastify: '5.x',
  name: 'fastify-atdatabases-pg'
})

module.exports.default = fastifyAtdatabasesPg
module.exports.fastifyAtdatabasesPg = fastifyAtdatabasesPg
