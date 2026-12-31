import { valueStore } from "@/events/valueStore"
import { keepJukeboxChoices, keptJukeboxChoices } from "./jukeboxMemory"
import { createSongPicker, orderAfter, type SongOrder } from "./songOrder"
import {
  chooseSong,
  pauseSong,
  playSong,
  songEnded,
  songSeconds,
  songStopped,
  startSongAgain,
} from "./songPlayback"
import { SONGS } from "./songs"

export type JukeboxPlace = "away" | "arriving" | "here"

const PREVIOUS_STARTS_AGAIN_AFTER = 3

const PAUSE_SECONDS = 0.15

const placeStore = valueStore<JukeboxPlace>("away")

const songStore = valueStore(0)

const playingStore = valueStore(false)

const orderStore = valueStore<SongOrder>("inOrder")

const picker = createSongPicker(SONGS.length)

export const jukeboxPlace = placeStore.get

export const useJukeboxPlace = placeStore.use

export const useSong = () => SONGS[songStore.use()]

export const currentSong = () => SONGS[songStore.get()]

export const songChanged = songStore.listen

export const useSongPlaying = playingStore.use

export const isSongPlaying = playingStore.get

export const songPlayingChanged = playingStore.listen

export const useSongOrder = orderStore.use

export function bringJukebox(fadeInSeconds: number) {
  if (placeStore.get() !== "away") return
  const { paused, order } = keptJukeboxChoices()
  orderStore.set(order)
  placeStore.set("arriving")
  chooseSong(currentSong().url)
  if (!paused) play(fadeInSeconds)
}

export function showJukebox() {
  if (placeStore.get() === "arriving") placeStore.set("here")
}

export function takeJukeboxAway(fadeOutSeconds: number) {
  if (placeStore.get() === "away") return
  placeStore.set("away")
  pause(fadeOutSeconds)
}

export function resumeSongs() {
  play(PAUSE_SECONDS)
  keepChoices()
}

export function pauseSongs() {
  pause(PAUSE_SECONDS)
  keepChoices()
}

export function toggleSongs() {
  if (playingStore.get()) pauseSongs()
  else resumeSongs()
}

export function nextSong() {
  changeSong(picker.after(songStore.get(), orderStore.get()))
}

export function previousSong() {
  if (songSeconds() > PREVIOUS_STARTS_AGAIN_AFTER) changeSong(songStore.get())
  else changeSong(picker.before(songStore.get(), orderStore.get()))
}

export function changeSongOrder() {
  orderStore.set(orderAfter(orderStore.get()))
  picker.startAgain()
  keepChoices()
}

export function followSongs() {
  const stops = [
    songEnded.listen(() => {
      if (orderStore.get() === "repeat") changeSong(songStore.get())
      else nextSong()
    }),
    songStopped.listen(pauseSongs),
  ]
  return () => stops.forEach((stop) => stop())
}

function changeSong(index: number) {
  songStore.set(index)
  chooseSong(SONGS[index].url)
  startSongAgain()
  resumeSongs()
}

function play(fadeInSeconds: number) {
  playingStore.set(true)
  playSong(fadeInSeconds)
}

function pause(fadeOutSeconds: number) {
  playingStore.set(false)
  pauseSong(fadeOutSeconds)
}

function keepChoices() {
  keepJukeboxChoices({ paused: !playingStore.get(), order: orderStore.get() })
}
