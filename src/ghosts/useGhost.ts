import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { type Group, MathUtils } from "three"
import { useHairTuning } from "@/hair/useHairTuning"
import { useModel } from "@/models/useModel"
import { PLAYER_HEIGHT, playerSpot } from "@/player/playerSpot"
import { PLAYER_MODEL } from "@/player/playerModel"
import { useRunTuning } from "@/playerAnimation/useRunTuning"
import { sinceStartMs } from "@/timeTrial/attempt"
import { DRAW_ROPES_PRIORITY } from "@/world/physicsSettings"
import type { ShownGhostProps } from "./Ghost"
import { GhostAnimator } from "./ghostAnimator"
import { createGhostLook } from "./ghostLook"
import { createNameTag } from "./nameTag"
import { rivalIsSettled } from "./rival"
import { createPlayback } from "./trailPlayback"
import { useGhostTuning } from "./useGhostTuning"

const FRAMES_TO_SETTLE = 12

const FADE_OUT_TIME = 1.2

const NAME_ABOVE_HEAD = 0.35

const SMALLEST_NAME = 0.2

export function useGhost({ rival, face, skin }: ShownGhostProps) {
  const { scene, animations } = useModel(PLAYER_MODEL)
  const hair = useHairTuning()
  const run = useRunTuning()
  const tuning = useGhostTuning()
  const place = useRef<Group>(null!)
  const frames = useRef(0)
  const shown = useRef(1)
  const ghost = useMemo(() => {
    const look = createGhostLook(scene, rival.appearance, {
      face,
      skin: skin.getSkinSettings(),
      hair,
    })
    return {
      look,
      animator: new GhostAnimator(look.model, animations),
      tag: createNameTag(rival.name),
      placeAt: createPlayback(rival.trail),
    }
  }, [scene, animations, rival, face, skin, hair])

  useEffect(() => {
    ghost.animator.start()
    return () => {
      ghost.animator.stop()
      ghost.look.dispose()
      ghost.tag.dispose()
    }
  }, [ghost])

  useFrame(({ camera }, delta) => {
    frames.current += 1
    if (frames.current === FRAMES_TO_SETTLE) rivalIsSettled()
    const { look, animator, tag, placeAt } = ghost
    const now = placeAt(sinceStartMs())
    place.current.position.copy(now.feet)
    place.current.rotation.y = now.yaw
    animator.update(now, run, delta)
    look.face.update(delta, camera)
    look.update()

    const step = delta / FADE_OUT_TIME
    shown.current = MathUtils.clamp(shown.current + (now.ended ? -step : step), 0, 1)
    const fromPlayer = now.feet.distanceTo(playerSpot.shownFeet)
    const clear = MathUtils.smoothstep(fromPlayer, 0, tuning.clearDistance)
    look.share.value = MathUtils.lerp(tuning.shownNearby, tuning.shown, clear) * shown.current
    place.current.visible = shown.current > 0

    tag.sprite.position.copy(now.feet).y += PLAYER_HEIGHT + NAME_ABOVE_HEAD
    const nameHeight = Math.max(
      camera.position.distanceTo(tag.sprite.position) * tuning.nameSize,
      SMALLEST_NAME,
    )
    tag.sprite.position.y += nameHeight / 2
    tag.show(nameHeight, clear * shown.current)
  }, DRAW_ROPES_PRIORITY)

  return { place, model: ghost.look.model, tag: ghost.tag.sprite }
}
