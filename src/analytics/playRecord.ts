import { chosenCourse } from "@/courses/chosenCourse"
import { eventChannel } from "@/events/eventChannel"
import type { JournalProperties } from "./journalEntries"
import { track } from "./journal"
import { rounded, secondsSince } from "./measures"

export type PlayRecord = {
  course: string | null
  startedAt: number
  completedAfter: number | null
  progress: number | null
  falls: number
  jumps: number
  throws: number
}

export const playStarted = eventChannel<PlayRecord>()

let record: PlayRecord | null = null

export const playRecord = () => record

export function startPlayRecord() {
  record = {
    course: chosenCourse()?.name ?? null,
    startedAt: performance.now(),
    completedAfter: null,
    progress: null,
    falls: 0,
    jumps: 0,
    throws: 0,
  }
  playStarted.emit(record)
}

export function trackPlay(event: Parameters<typeof track>[0], properties: JournalProperties = {}) {
  track(event, { ...playProperties(), ...properties })
}

export function playProperties(): JournalProperties {
  if (!record) return { played: false }
  return {
    played: true,
    mode: record.course === null ? "customize" : "course",
    course: record.course,
    secondsPlayed: secondsSince(record.startedAt),
    progressPercent: record.progress === null ? null : Math.floor(rounded(record.progress * 100)),
    completed: record.completedAfter !== null,
    falls: record.falls,
    jumps: record.jumps,
    throws: record.throws,
  }
}
