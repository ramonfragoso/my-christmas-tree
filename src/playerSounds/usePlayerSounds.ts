import { useEffect, useRef } from "react"
import { MathUtils } from "three"
import { grabbedThing } from "@/carry/carriedThing"
import { landingStrength } from "@/landing/landingStrength"
import { useLandingTuning } from "@/landing/useLandingTuning"
import { grabbedLedge, jumped, landed, stepped } from "@/player/playerMoments"
import { useWalkTuning } from "@/player/useWalkTuning"
import { preloadSounds } from "@/sound/audioEngine"
import { type PlayingSound, playSoundLasting, prepareSoundLasting } from "@/sound/playSound"
import type { SoundName } from "@/sound/sounds"
import { playVaried } from "@/sound/variedSound"
import { chargeEnded, chargeStarted, throwStarted } from "@/throwing/aimState"
import { secondsToCharge } from "@/throwing/throwMath"
import { useAimTuning } from "@/throwing/useAimTuning"
import { usePlayerSoundTuning } from "./usePlayerSoundTuning"

const PLAYER_SOUNDS: SoundName[] = [
  "step",
  "swish",
  "fall",
  "ledgeGrab",
  "grab",
  "charging",
  "throw",
]

const THROW_LENGTHS = 8

const MILLISECONDS_BETWEEN_PREPARED = 40

export function usePlayerSounds() {
  const { step, jump, landing, ledgeGrab, grab, charge, thrown } = usePlayerSoundTuning()
  const { maxWalkSpeed } = useWalkTuning()
  const landingRange = useLandingTuning()
  const aim = useAimTuning()
  const charging = useRef<PlayingSound | null>(null)

  useEffect(() => preloadSounds(PLAYER_SOUNDS), [])

  useEffect(
    () =>
      stepped.listen(({ speed }) => {
        const share = MathUtils.clamp(speed / maxWalkSpeed, 0, 1)
        playVaried("step", step, { volume: MathUtils.lerp(step.slowVolume, 1, share) })
      }),
    [step, maxWalkSpeed],
  )

  useEffect(() => jumped.listen(() => void playVaried("swish", jump)), [jump])

  useEffect(
    () =>
      landed.listen(({ drop }) => {
        const strength = landingStrength(drop, landingRange)
        if (strength === 0) return
        playVaried("fall", landing, {
          volume: MathUtils.lerp(landing.weakestVolume, 1, strength),
          pitch: landing.hardPitch * strength,
        })
      }),
    [landing, landingRange],
  )

  useEffect(() => grabbedLedge.listen(() => void playVaried("ledgeGrab", ledgeGrab)), [ledgeGrab])

  useEffect(() => grabbedThing.listen(() => void playVaried("grab", grab)), [grab])

  useEffect(
    () =>
      chargeStarted.listen(({ secondsToFull }) => {
        charging.current?.stop()
        charging.current = playSoundLasting("charging", secondsToFull, charge)
      }),
    [charge],
  )

  useEffect(
    () =>
      chargeEnded.listen(() => {
        charging.current?.stop()
        charging.current = null
      }),
    [],
  )

  useEffect(
    () =>
      throwStarted.listen(({ charge: power }) => {
        playSoundLasting("throw", throwSeconds(thrown, Math.round(power * THROW_LENGTHS)), {
          ...thrown,
          volume: thrown.volume * MathUtils.lerp(thrown.tapVolume, 1, power),
        })
      }),
    [thrown],
  )

  useEffect(() => {
    let waiting: number[] = []
    const forget = () => waiting.forEach((timeout) => window.clearTimeout(timeout))
    const stopListening = grabbedThing.listen(() => {
      forget()
      const preparations = [
        () => prepareSoundLasting("charging", secondsToCharge(aim), charge.pitch),
        ...Array.from({ length: THROW_LENGTHS + 1 }, (_, step) => () => {
          prepareSoundLasting("throw", throwSeconds(thrown, step), thrown.pitch)
        }),
      ]
      waiting = preparations.map((prepare, index) =>
        window.setTimeout(prepare, (index + 1) * MILLISECONDS_BETWEEN_PREPARED),
      )
    })
    return () => {
      stopListening()
      forget()
    }
  }, [aim, charge.pitch, thrown])

  useEffect(() => () => charging.current?.stop(), [])
}

type ThrowDurations = { tapDuration: number; fullDuration: number }

function throwSeconds({ tapDuration, fullDuration }: ThrowDurations, step: number) {
  return MathUtils.lerp(tapDuration, fullDuration, step / THROW_LENGTHS)
}
