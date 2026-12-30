import { PostHog } from "posthog-node"
import { IN_DEVELOPMENT } from "@/debug/development"
import type { JournalPage } from "./journalEntries"

const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY

const REGION = process.env.NEXT_PUBLIC_POSTHOG_REGION === "eu" ? "eu" : "us"

const SENDS_IN_DEVELOPMENT = process.env.NEXT_PUBLIC_ANALYTICS_IN_DEV === "true"

const ENVIRONMENT = process.env.VERCEL_ENV ?? "development"

const APP = "christmas-tree"

const NO_PERSON_PROFILE = { process_person_profile: false }

let client: PostHog | null = null

export function analyticsEnabled() {
  return Boolean(KEY) && (!IN_DEVELOPMENT || SENDS_IN_DEVELOPMENT)
}

export async function sendToPosthog(
  { visitor, entries }: JournalPage,
  details: Record<string, unknown>,
  receivedAt: number,
) {
  const posthog = openClient()
  if (!posthog) return
  for (const { id, event, session, millisecondsAgo, properties } of entries) {
    posthog.capture({
      distinctId: visitor,
      uuid: id,
      event,
      timestamp: new Date(receivedAt - millisecondsAgo),
      options: NO_PERSON_PROFILE,
      properties: {
        ...properties,
        ...details,
        $session_id: session,
        app: APP,
        environment: ENVIRONMENT,
      },
    })
  }
  await posthog.flush()
}

function openClient() {
  if (client || !KEY) return client
  client = new PostHog(KEY, { host: `https://${REGION}.i.posthog.com`, disableGeoip: true })
  return client
}
