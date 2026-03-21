import { migrate } from "drizzle-orm/node-postgres/migrator"

import { db, pool } from "./client"

async function runMigrations() {
  await migrate(db, {
    migrationsFolder: "./drizzle",
  })

  await pool.end()
}

runMigrations().catch((error) => {
  // Keep output explicit for CI/CD logs.
  console.error("Failed to run migrations", error)
  process.exit(1)
})
