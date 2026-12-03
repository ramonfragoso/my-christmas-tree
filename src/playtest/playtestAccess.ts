import { IN_DEVELOPMENT } from "@/debug/development"

const PLAYTEST_FLAG = "playtest"

export function playtestAllowed() {
  if (IN_DEVELOPMENT) return true
  return new URLSearchParams(window.location.search).has(PLAYTEST_FLAG)
}
