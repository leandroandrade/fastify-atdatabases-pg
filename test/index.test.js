'use strict'

const { test } = require('node:test')
const Fastify = require('fastify')
const fastifyAtdatabasesPg = require('..')

const options = {
  connectionString: 'postgres://postgres:postgres@localhost:5432/postgres',
  bigIntMode: 'string'
}

test('fastify-atdatabases-pg is correctly defined', async t => {
  const fastify = Fastify()
  t.after(async () => { await fastify.close() })

  await fastify.register(fastifyAtdatabasesPg, options)

  await fastify.ready()
  t.assert.ok(fastify.pg)
})

test('fastify-atdatabases-pg should connect to databse', async t => {
  const fastify = Fastify()
  t.after(async () => { await fastify.close() })

  await fastify.register(fastifyAtdatabasesPg, options)

  try {
    const result = await fastify.pg.db.query(fastify.pg.sql`SELECT NOW()`)
    t.assert.ok(result.length)
  } catch (err) {
    t.assert.ifError(err)
  }
})

test('fastify-atdatabases-pg ensure database is ready', async t => {
  const fastify = Fastify()
  t.after(async () => { await fastify.close() })

  await fastify.register(fastifyAtdatabasesPg, options)

  try {
    const db = await fastify.pg.ensureReady()
    const result = await db.query(fastify.pg.sql`SELECT NOW()`)
    t.assert.ok(result.length)
  } catch (err) {
    t.assert.ifError(err)
  }
})

test('fastify-atdatabases-pg throw error when cannot ensure that database is ready', async t => {
  const fastify = Fastify()
  t.after(async () => { await fastify.close() })

  await fastify.register(fastifyAtdatabasesPg, {
    connectionString: 'postgres://user:mock@localhost:5432/mock',
    bigIntMode: 'string'
  })

  try {
    const db = await fastify.pg.ensureReady()
    const result = await db.query(fastify.pg.sql`SELECT NOW()`)
    t.assert.ifError(result)
  } catch (err) {
    t.assert.ok(err)
    t.assert.match(err.message, /^fastify-atdatabases-pg cannot ensure that database is ready:/)
  }
})

test('fastify-atdatabases-pg ensure database is ready with different namespaces', async t => {
  const fastify = Fastify()
  t.after(async () => { await fastify.close() })

  await fastify.register(fastifyAtdatabasesPg, { ...options, namespace: 'conn1' })
  await fastify.register(fastifyAtdatabasesPg, { ...options, namespace: 'conn2' })

  try {
    const db1 = await fastify.pg.conn1.ensureReady()
    const resultConn1 = await db1.query(fastify.pg.conn1.sql`SELECT NOW()`)
    t.assert.ok(resultConn1.length)

    const db2 = await fastify.pg.conn2.ensureReady()
    const resultConn2 = await db2.query(fastify.pg.conn2.sql`SELECT NOW()`)
    t.assert.ok(resultConn2.length)
  } catch (err) {
    t.assert.ifError(err)
  }
})

test('fastify-atdatabases-pg throw error when default namespace already registered', async t => {
  const fastify = Fastify()
  t.after(async () => { await fastify.close() })

  try {
    await fastify.register(fastifyAtdatabasesPg, options)
    await fastify.register(fastifyAtdatabasesPg, options)
  } catch (err) {
    t.assert.ok(err)
    t.assert.equal(err.message, 'fastify-atdatabases-pg has default namespace "pg" is already registered')
  }
})

test('fastify-atdatabases-pg throw error when same namespace already registered', async t => {
  const fastify = Fastify()
  t.after(async () => { await fastify.close() })

  try {
    await fastify.register(fastifyAtdatabasesPg, { ...options, namespace: 'conn1' })
    await fastify.register(fastifyAtdatabasesPg, { ...options, namespace: 'conn1' })
  } catch (err) {
    t.assert.ok(err)
    t.assert.equal(err.message, 'fastify-atdatabases-pg has already been registered with namespace "conn1"')
  }
})

test('fastify-atdatabases-pg should connect to databse with different namespaces', async t => {
  const fastify = Fastify()
  t.after(async () => { await fastify.close() })

  await fastify.register(fastifyAtdatabasesPg, { ...options, namespace: 'conn1' })
  await fastify.register(fastifyAtdatabasesPg, { ...options, namespace: 'conn2' })

  try {
    const resultConn1 = await fastify.pg.conn1.db.query(fastify.pg.conn1.sql`SELECT NOW()`)
    t.assert.ok(resultConn1.length)

    const resultConn2 = await fastify.pg.conn2.db.query(fastify.pg.conn2.sql`SELECT NOW()`)
    t.assert.ok(resultConn2.length)
  } catch (err) {
    t.assert.ifError(err)
  }
})
