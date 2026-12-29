import { useFrame } from "@react-three/fiber"
import { useEffect, useMemo, useRef } from "react"
import { type Mesh, Vector3 } from "three"
import { landingStrength } from "@/landing/landingStrength"
import { useLandingTuning } from "@/landing/useLandingTuning"
import { loading } from "@/loading/loading"
import { jumped, landed, stepped } from "@/player/playerMoments"
import { playerSpot } from "@/player/playerSpot"
import { useWalkTuning } from "@/player/useWalkTuning"
import { raiseRing, raiseTrail, weakened } from "./dustBursts"
import { createDustMaterial } from "./dustMaterial"
import { createPuffPool } from "./puffPool"
import { useDustTuning } from "./useDustTuning"

const at = new Vector3()

const heading = new Vector3()

export function useDust() {
  const mesh = useRef<Mesh>(null!)
  const { look, steps, jump, landing } = useDustTuning()
  const { maxWalkSpeed } = useWalkTuning()
  const landingRange = useLandingTuning()
  const pool = useMemo(createPuffPool, [])
  const { material, uniforms } = useMemo(createDustMaterial, [])

  useEffect(
    () => () => {
      pool.geometry.dispose()
      material.dispose()
    },
    [pool, material],
  )

  useEffect(() => {
    uniforms.color.value.set(look.color)
    uniforms.shade.value = look.shade
    uniforms.softness.value = look.softness
    uniforms.drag.value = look.drag
    uniforms.rise.value = look.rise
  }, [uniforms, look])

  useEffect(
    () =>
      stepped.listen(({ foot, speed }) => {
        if (speed < maxWalkSpeed * steps.fromSpeed) return
        at.copy(foot).setY(playerSpot.feet.y)
        heading.copy(playerSpot.velocity).setY(0).normalize()
        raiseTrail(pool, uniforms.now.value, at, heading, steps)
      }),
    [pool, uniforms, steps, maxWalkSpeed],
  )

  useEffect(
    () =>
      jumped.listen(({ feet, fromLedge }) => {
        if (!fromLedge) raiseRing(pool, uniforms.now.value, feet, jump)
      }),
    [pool, uniforms, jump],
  )

  useEffect(
    () =>
      landed.listen(({ feet, drop }) => {
        const strength = landingStrength(drop, landingRange)
        if (strength === 0) return
        const { weakest } = landing
        raiseRing(pool, uniforms.now.value, feet, weakened(landing, strength, weakest))
      }),
    [pool, uniforms, landing, landingRange],
  )

  useFrame((_, delta) => {
    uniforms.now.value += delta
    mesh.current.visible = loading.stage !== "ready" || pool.anyShown(uniforms.now.value)
  })

  return { mesh, geometry: pool.geometry, material }
}
