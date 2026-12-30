import { chosenCourse } from "@/courses/chosenCourse"
import { eventChannel } from "@/events/eventChannel"
import type { JournalProperties } from "./journalEntries"
import { track } from "./journal"
import { rounded } from "./measures"

export type PlayRecord = {
  course: string | null
  seconds: number
  completed: boolean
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
    seconds: 0,
    completed: false,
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
    mode: record.course === null ? "free" : "course",
    course: record.course,
    secondsPlayed: rounded(record.seconds),
    progressPercent: record.progress === null ? null : Math.floor(rounded(record.progress * 100)),
    completed: record.completed,
    falls: record.falls,
    jumps: record.jumps,
    throws: record.throws,
  }
}
