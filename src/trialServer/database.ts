import { neon, type NeonQueryFunction } from "@neondatabase/serverless"

export type Row = Record<string, unknown>

type Statement = { text: string; values: readonly unknown[] }

const CONNECTION = process.env.NEON_CONNECTION_STRING

const SCHEMA = process.env.VERCEL_ENV === "production" ? "live" : "testing"

export const TABLES = {
  attempts: `${SCHEMA}.attempts`,
  entries: `${SCHEMA}.entries`,
  requestCounts: `${SCHEMA}.request_counts`,
  bans: `${SCHEMA}.bans`,
}

let client: NeonQueryFunction<false, false> | null = null

export async function query(text: string, values: readonly unknown[] = []) {
  return (await database().query(text, [...values])) as Row[]
}

export async function transaction(statements: readonly Statement[]) {
  const sql = database()
  return (await sql.transaction(
    statements.map(({ text, values }) => sql.query(text, [...values])),
  )) as Row[][]
}

export function statement(text: string, values: readonly unknown[] = []): Statement {
  return { text, values }
}

function database() {
  if (!CONNECTION) throw new Error("NEON_CONNECTION_STRING is not set")
  client ??= neon(CONNECTION)
  return client
}
