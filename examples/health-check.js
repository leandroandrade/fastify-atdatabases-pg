const fastify = require('fastify')()

fastify.register(require('..'), {
  connectionString: 'postgres://postgres:postgres@localhost:5432/postgres',
  bigIntMode: 'string'
})

fastify.get('/health/db', async (req, reply) => {
  try {
    await fastify.pg.ensureReady()
    return { status: 'healthy', timestamp: new Date().toISOString() }
  } catch (err) {
    reply.status(503)
    return { status: 'unhealthy', error: err.message, timestamp: new Date().toISOString() }
  }
})

fastify.listen({ port: 3000 }, err => {
  if (err) throw err
  console.log('Health check: http://localhost:3000/health/db')
})
