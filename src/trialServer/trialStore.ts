import type {
  BeginRequest,
  FinishRequest,
  GhostAnswer,
  LeaderboardAnswer,
  Standing,
  StarRequest,
} from "@/timeTrial/trialRequests"
import type { TrialDevice } from "@/leaderboard/devices"
import type { WornAppearance } from "@/wardrobe/parseAppearance"
import type { Arrivals } from "./checkTimes"
import { query, type Row, statement, TABLES, transaction } from "./database"

const { attempts, entries, requestCounts, bans } = TABLES

const LEADERBOARD_LENGTH = 100

export type OpenAttempt = { arrivals: Arrivals; finished: boolean }

export async function wakeDatabase() {
  await query("select 1")
}

export async function countRequest(address: string) {
  const [row] = await query(
    `insert into ${requestCounts} (address, minute, requests)
     values ($1, date_trunc('minute', now()), 1)
     on conflict (address, minute) do update set requests = ${requestCounts}.requests + 1
     returning requests`,
    [address],
  )
  return Number(row.requests)
}

export async function isBanned(player: string, address: string) {
  const rows = await query(
    `select 1 from ${bans} where mark = any($1::text[]) and until > now() limit 1`,
    [[player, address]],
  )
  return rows.length > 0
}

export async function beginAttempt(
  { attempt, player }: BeginRequest,
  version: string,
  address: string,
) {
  await transaction([
    statement(`delete from ${attempts} where player = $1 and id <> $2 and finished_at is null`, [
      player,
      attempt,
    ]),
    statement(`update ${attempts} set trail = null where player = $1 and trail is not null`, [
      player,
    ]),
    statement(
      `insert into ${attempts} (id, player, course_version, address)
       values ($1, $2, $3, $4) on conflict (id) do nothing`,
      [attempt, player, version, address],
    ),
    ...statementsThatForget(),
  ])
}

export async function abandonAttempt(attempt: string, player: string) {
  await query(`delete from ${attempts} where id = $1 and player = $2 and finished_at is null`, [
    attempt,
    player,
  ])
}

export async function noteStar({ attempt, player, star }: StarRequest) {
  const rows = await query(
    `update ${attempts}
     set star_arrivals = jsonb_build_object(
       $3::text, (extract(epoch from now() - started_at) * 1000)::int
     ) || star_arrivals
     where id = $1 and player = $2 and finished_at is null
     returning id`,
    [attempt, player, star],
  )
  return rows.length > 0
}

export async function openAttempt(attempt: string, player: string): Promise<OpenAttempt | null> {
  const [row] = await query(
    `select star_arrivals, finished_at is not null as finished
     from ${attempts} where id = $1 and player = $2`,
    [attempt, player],
  )
  return row ? { arrivals: row.star_arrivals as Arrivals, finished: row.finished === true } : null
}

export async function finishAttempt(finish: FinishRequest) {
  const { attempt, player, timeMs, splits, device, appearance, trail } = finish
  await query(
    `update ${attempts}
     set finished_at = now(), time_ms = $3, splits = $4::jsonb, device = $5,
       appearance = $6::jsonb, trail = decode($7, 'base64')
     where id = $1 and player = $2 and finished_at is null`,
    [attempt, player, timeMs, JSON.stringify(splits), device, JSON.stringify(appearance), trail],
  )
}

export async function saveEntry(attempt: string, player: string, name: string) {
  const rows = await query(
    `insert into ${entries}
       (player, attempt, name, time_ms, device, splits, appearance, course_version, trail)
     select player, id, $3, time_ms, device, splits, appearance, course_version, trail
     from ${attempts}
     where id = $1 and player = $2 and finished_at is not null and trail is not null
     on conflict (player) do update set
       attempt = excluded.attempt, name = excluded.name, time_ms = excluded.time_ms,
       device = excluded.device, splits = excluded.splits, appearance = excluded.appearance,
       course_version = excluded.course_version, trail = excluded.trail, saved_at = now()
     where excluded.time_ms <= ${entries}.time_ms
     returning player`,
    [attempt, player, name],
  )
  return rows.length > 0
}

export async function standingOf(player: string): Promise<Standing | null> {
  const [row] = await query(
    `select mine.attempt, mine.name, mine.time_ms, mine.device,
       (select count(*) from ${entries} other
        where (other.time_ms, other.saved_at) < (mine.time_ms, mine.saved_at)) + 1 as rank
     from ${entries} mine where mine.player = $1`,
    [player],
  )
  return row ? { ...entryOf(row), rank: Number(row.rank) } : null
}

export async function readLeaderboard(): Promise<LeaderboardAnswer> {
  const [rows, [count]] = await transaction([
    statement(
      `select attempt, name, time_ms, device from ${entries} order by time_ms, saved_at limit $1`,
      [LEADERBOARD_LENGTH],
    ),
    statement(`select count(*) as total from ${entries}`),
  ])
  return { entries: rows.map(entryOf), total: Number(count.total) }
}

export async function readGhost(attempt: string): Promise<GhostAnswer | null> {
  const [row] = await query(
    `select name, appearance, encode(trail, 'base64') as trail from ${entries} where attempt = $1`,
    [attempt],
  )
  if (!row) return null
  return {
    name: String(row.name),
    appearance: row.appearance as WornAppearance,
    trail: String(row.trail).replaceAll("\n", ""),
  }
}

function statementsThatForget() {
  return [
    statement(
      `delete from ${attempts}
       where finished_at is null and started_at < now() - interval '1 day'`,
    ),
    statement(
      `update ${attempts} set address = null
       where address is not null and started_at < now() - interval '30 days'`,
    ),
    statement(`delete from ${requestCounts} where minute < now() - interval '1 hour'`),
    statement(`delete from ${bans} where until < now()`),
  ]
}

function entryOf(row: Row) {
  return {
    attempt: String(row.attempt),
    name: String(row.name),
    timeMs: Number(row.time_ms),
    device: row.device as TrialDevice,
  }
}
