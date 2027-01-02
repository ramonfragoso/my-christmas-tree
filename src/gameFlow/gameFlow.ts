import type { Course } from "@/courses/course"
import { stopCarrying } from "@/carry/carriedPlunger"
import { dropThing } from "@/carry/carriedThing"
import { enterCourse, putCourseBack, setCourse, standByTree } from "@/courses/chosenCourse"
import { loseStars } from "@/courseStars/loseStars"
import { valueStore } from "@/events/valueStore"
import { type GameMode, isTimeTrial, setGameMode } from "@/gameMode/gameMode"
import { closePanel, isPanelOpen, openPanel, panelJustUsed } from "@/input/openPanel"
import { inputDevice } from "@/input/inputDevice"
import { lockPointer } from "@/input/pointerLockTarget"
import { freezePlayer, posePlayer } from "@/player/playerSpawn"
import { playerSpot } from "@/player/playerSpot"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { roundBegan, roundLeft, type RoundOpening } from "./roundEvents"

export type GameScreen = "loading" | "title" | "playing"

export type CurtainState = "open" | "closing" | "shut" | "opening"

export const CURTAIN_SECONDS = 0.75

const MILLISECONDS = 1000

const screenStore = valueStore<GameScreen>("loading")

const curtainStore = valueStore<CurtainState>("open")

const pausedStore = valueStore(false)

const waiting = { afterCurtain: null as (() => void) | null }

export const useGameScreen = screenStore.use

export const gameScreen = screenStore.get

export const useCurtain = curtainStore.use

export const curtain = curtainStore.get

export const usePaused = pausedStore.use

export const isPaused = pausedStore.get

export function isPlaying() {
  return screenStore.get() === "playing" && !pausedStore.get() && curtainStore.get() !== "shut"
}

export function prepareGame(course: Course | null) {
  setCourse(course)
  standByTree()
  freezePlayer(true)
  if (!isPanelOpen()) openPanel()
}

export function showTitle() {
  if (screenStore.get() === "loading") screenStore.set("title")
}

export function startGame(mode: GameMode) {
  if (inputDevice() === "keyboard") lockPointer()
  behindCurtain(() => {
    setGameMode(mode)
    beginRound("behindCurtain")
  }, closePanel)
}

export function restartGame() {
  if (inputDevice() === "keyboard") lockPointer()
  behindCurtain(() => {
    roundLeft.emit("restart")
    if (!isTimeTrial()) loseStars()
    startCourseAgain()
    beginRound("behindCurtain")
  }, closePanel)
}

export function startOver() {
  if (screenStore.get() !== "playing" || curtainStore.get() !== "open") return
  resumeGame()
  roundLeft.emit("restart")
  startCourseAgain()
  beginRound("atOnce")
}

export function leaveToTitle() {
  behindCurtain(() => {
    roundLeft.emit("title")
    setGameMode("decorate")
    pausedStore.set(false)
    screenStore.set("title")
    startCourseAgain()
    standByTree()
    freezePlayer(true)
  })
}

export function pauseGame(lockedBefore: Element | null) {
  if (screenStore.get() !== "playing" || curtainStore.get() !== "open" || panelJustUsed()) return
  openPanel(lockedBefore)
  pausedStore.set(true)
}

export function resumeGame() {
  if (!pausedStore.get() || curtainStore.get() !== "open") return
  pausedStore.set(false)
  closePanel()
}

export function openCurtain() {
  if (curtainStore.get() !== "shut") return
  curtainStore.set("opening")
  playInterfaceSound("uiCurtain")
  waiting.afterCurtain?.()
  waiting.afterCurtain = null
  window.setTimeout(() => curtainStore.set("open"), CURTAIN_SECONDS * MILLISECONDS)
}

function startCourseAgain() {
  dropThing()
  stopCarrying()
  playerSpot.carrying = false
  putCourseBack()
}

function beginRound(opening: RoundOpening) {
  pausedStore.set(false)
  screenStore.set("playing")
  enterCourse()
  posePlayer(null)
  freezePlayer(false)
  roundBegan.emit(opening)
}

function behindCurtain(change: () => void, afterwards: (() => void) | null = null) {
  if (curtainStore.get() !== "open") return
  curtainStore.set("closing")
  playInterfaceSound("uiCurtain")
  waiting.afterCurtain = afterwards
  window.setTimeout(() => {
    change()
    curtainStore.set("shut")
  }, CURTAIN_SECONDS * MILLISECONDS)
}
