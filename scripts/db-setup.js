/*
Database setup runner for local or CI environments.
Requires environment variable DATABASE_URL (Postgres connection string).

Usage:
  Set DATABASE_URL and run:
    node ./scripts/db-setup.js

This script will run scripts/001_create_tables.sql then scripts/002_seed_rwanda_districts.sql
and report table counts.
*/

const fs = require('fs')
const path = require('path')
const { Client } = require('pg')

async function run() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error('Missing DATABASE_URL environment variable. Example: postgres://postgres:password@db.host:5432/postgres')
    process.exit(1)
  }

  const client = new Client({ connectionString: databaseUrl })
  await client.connect()

  try {
    const base = path.join(__dirname)
    const createSql = fs.readFileSync(path.join(base, '001_create_tables.sql'), 'utf8')
    const seedSql = fs.readFileSync(path.join(base, '002_seed_rwanda_districts.sql'), 'utf8')

    console.log('Running create tables...')
    // run create tables as a single batch
    await client.query(createSql)
    console.log('Create tables executed.')

    console.log('Running seed (statements executed sequentially)...')
    // split seed SQL into statements and execute sequentially
    const statements = seedSql
      .split(/;\s*\n/)
      .map((s) => s.trim())
      .filter((s) => s.length > 0)

    let insertedDistricts = 0
    for (const stmt of statements) {
      // If this is the main INSERT into districts, run it with RETURNING to count inserted rows
      if (/^INSERT INTO\s+districts/i.test(stmt)) {
        const stmtWithReturning = stmt.replace(/ON CONFLICT \(name\) DO NOTHING;?$/i, 'ON CONFLICT (name) DO NOTHING RETURNING id;')
        const r = await client.query(stmtWithReturning)
        if (r && r.rowCount) insertedDistricts += r.rowCount
        console.log(`Executed INSERT statement, inserted ${r.rowCount || 0} rows`)
      } else {
        await client.query(stmt)
      }
    }

    console.log(`Seed executed. districts inserted (this run): ${insertedDistricts}`)

    const countRes = await client.query('SELECT count(*) FROM public.districts')
    console.log('districts total count:', countRes.rows[0].count)
  } catch (err) {
    console.error('Error running DB setup:', err)
    process.exitCode = 1
  } finally {
    await client.end()
  }
}

run()
