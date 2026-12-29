import { useFrame } from "@react-three/fiber"
import { type RefObject, useEffect, useRef } from "react"
import { type Object3D, Vector3 } from "three"
import { audioEngine, preloadSounds } from "@/sound/audioEngine"
import { type PlayingSound, playSoundLasting, prepareSoundLasting } from "@/sound/playSound"
import {
  createEmitter,
  disposeEmitter,
  placeEmitter,
  shapeEmitter,
  type SoundEmitter,
} from "@/sound/soundEmitter"
import type { SoundName } from "@/sound/sounds"
import { useBallPickerOpen } from "./ballPicker"
import type { IrisMotion, MachineCycle } from "./machineCycle"
import type { MachineModel } from "./machineModel"
import { useIrisSoundTuning } from "./useIrisSoundTuning"
import type { PlungerMachineTuning } from "./usePlungerMachineTuning"

type IrisSounds = {
  owners: readonly number[]
  shown: RefObject<(Object3D | null)[]>
  cycles: RefObject<MachineCycle[]>
  model: MachineModel
  tuning: PlungerMachineTuning
}

type Voice = { emitter: SoundEmitter | null; playing: PlayingSound | null; heard: IrisMotion }

const IRIS_SOUND: SoundName = "blades"

const ROLLOFF = 1

const FARTHEST = 200

const irisAt = new Vector3()

export function useIrisSounds({ owners, shown, cycles, model, tuning }: IrisSounds) {
  const { volume, pitch, muffle, nearDistance } = useIrisSoundTuning()
  const { openTime, closeTime } = tuning
  const choosing = useBallPickerOpen()
  const voices = useRef<Voice[]>([])

  useEffect(() => preloadSounds([IRIS_SOUND]), [])

  useEffect(() => {
    if (!choosing) return
    prepareSoundLasting(IRIS_SOUND, openTime, pitch)
    prepareSoundLasting(IRIS_SOUND, closeTime, pitch, true)
  }, [choosing, openTime, closeTime, pitch])

  useEffect(
    () => () => {
      for (const { emitter, playing } of voices.current) {
        playing?.stop()
        if (emitter) disposeEmitter(emitter)
      }
      voices.current = []
    },
    [],
  )

  useFrame(() => {
    const engine = audioEngine()
    if (!engine) return
    owners.forEach((propIndex, machine) => {
      const motion = cycles.current[machine]?.motion ?? "still"
      const voice = (voices.current[machine] ??= { emitter: null, playing: null, heard: "still" })
      voice.emitter ??= createEmitter(engine)
      if (motion === voice.heard) return
      voice.heard = motion
      const object = shown.current[propIndex]
      if (motion === "still" || !object) return
      shapeEmitter(voice.emitter, {
        refDistance: nearDistance,
        rolloff: ROLLOFF,
        maxDistance: FARTHEST,
      })
      placeEmitter(voice.emitter, object.localToWorld(irisAt.copy(model.hole)))
      const closing = motion === "closing"
      voice.playing = playSoundLasting(IRIS_SOUND, closing ? closeTime : openTime, {
        volume,
        pitch,
        muffle,
        from: voice.emitter,
        reversed: closing,
      })
    })
  })
}
