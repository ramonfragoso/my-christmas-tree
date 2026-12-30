import { useFrame } from "@react-three/fiber"
import { useLayoutEffect, useMemo, useRef } from "react"
import { type Group, MathUtils, Vector3 } from "three"
import { loading } from "@/loading/loading"
import { fadeNearCamera } from "@/nearFade/nearFade"
import { isCalm } from "@/options/settings"
import { fogWithRoom } from "@/roomFog/roomFog"
import { burstOfSparkles, glowAround } from "@/sparkles/sparkleBursts"
import { starPanelTurn } from "@/starStation/starPanel"
import { chosenStar } from "./chosenStar"
import { FIRST_STAR, STAR_KINDS, type StarKind } from "./starKinds"
import { setCourseStarWidths, starFactor, starHeightOverSpike } from "./starSizes"
import { starSpot } from "./starSpot"
import { useStarParts } from "./useStarParts"
import { useStarTuning } from "./useStarTuning"

const LEAVES_IN = 0.25

const ARRIVES_IN = 0.8

const LEAVING_TURN = 9

const BOUNCES = 2.5

const BOUNCE_FADES = 5

const SPARKLES_ON_ARRIVAL = 30

const HIDDEN = 0.0001

const center = new Vector3()

export function useTreeStar() {
  const parts = useStarParts()
  const tuning = useStarTuning()
  const groups = useRef<Partial<Record<StarKind, Group | null>>>({})
  const swap = useRef({
    shown: FIRST_STAR as StarKind,
    leaving: 0,
    arriving: 1,
    turn: 0,
  })

  const stars = useMemo(
    () =>
      STAR_KINDS.map((kind) => ({
        kind,
        geometry: parts[kind].geometry,
        material: fogWithRoom(fadeNearCamera(parts[kind].material)),
      })),
    [parts],
  )

  useLayoutEffect(() => setCourseStarWidths(tuning.courseWidths), [tuning.courseWidths])

  useFrame((_, delta) => {
    const state = swap.current
    const chosen = chosenStar()
    if (chosen !== state.shown) {
      state.leaving = Math.min(state.leaving + delta / LEAVES_IN, 1)
      state.turn += LEAVING_TURN * state.leaving * delta
      if (state.leaving === 1 || loading.stage !== "ready") {
        state.shown = chosen
        state.leaving = 0
        state.arriving = loading.stage === "ready" ? 0 : 1
      }
    }
    const width = tuning.treeWidths[state.shown]
    const factor = starFactor(state.shown, width)
    starSpot.height =
      starSpot.spikeTip + starHeightOverSpike(state.shown, factor, starSpot.spikeRadius)
    if (state.arriving === 0) {
      center.set(starSpot.x, starSpot.height, starSpot.z)
      glowAround(center, width * 2.4, ARRIVES_IN)
      burstOfSparkles(center, width, SPARKLES_ON_ARRIVAL)
    }
    state.arriving = Math.min(state.arriving + delta / ARRIVES_IN, 1)
    state.turn += tuning.treeSpin * delta
    const size = factor * bouncedIn(state.arriving) * (1 - state.leaving)
    for (const kind of STAR_KINDS) {
      const group = groups.current[kind]
      if (!group) continue
      const shown = kind === state.shown
      group.visible = shown || loading.stage !== "ready"
      group.scale.setScalar(shown ? Math.max(size, HIDDEN) : HIDDEN)
      group.position.set(starSpot.x, starSpot.height, starSpot.z)
      group.rotation.y = state.turn + starPanelTurn.angle
    }
  })

  return { stars, groups }
}

function bouncedIn(share: number) {
  if (share === 1) return 1
  if (isCalm()) return MathUtils.smoothstep(share, 0, 1)
  return 1 - Math.exp(-BOUNCE_FADES * share) * Math.cos(Math.PI * BOUNCES * share)
}
