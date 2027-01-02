import { readFileSync } from "node:fs"
import { neon } from "@neondatabase/serverless"

const SCHEMAS = ["live", "testing"]

const connection = process.env.NEON_CONNECTION_STRING

if (!connection) {
  console.error("NEON_CONNECTION_STRING is missing; put it in .env.local")
  process.exit(1)
}

const sql = neon(connection)
const tables = readFileSync(new URL("./tables.sql", import.meta.url), "utf8")

for (const schema of SCHEMAS) {
  const statements = tables
    .replaceAll(":schema", schema)
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean)
  await sql.transaction(statements.map((statement) => sql.query(statement)))
  console.log(`${schema}: ${statements.length} statements done`)
}
