import { useFrame, useThree } from "@react-three/fiber"
import { useMemo, useRef } from "react"
import { MathUtils, type PerspectiveCamera, Vector3 } from "three"
import { curtain, CURTAIN_SECONDS, gameScreen } from "@/gameFlow/gameFlow"
import { isCalm } from "@/options/settings"
import { playerSpawn, posePlayer } from "@/player/playerSpawn"
import { useTitleShotTuning } from "./useTitleShotTuning"

const FULL_TURN = Math.PI * 2

const TALL_ASPECT = 0.8

const WIDE_ASPECT = 1.3

export function useTitleShot() {
  const camera = useThree((state) => state.camera) as PerspectiveCamera
  const tuning = useTitleShotTuning()
  const rushing = useRef(0)
  const lookAt = useMemo(() => new Vector3(), [])
  const aside = useMemo(() => new Vector3(), [])

  useFrame(({ clock }, delta) => {
    if (gameScreen() === "playing") return
    posePlayer(MathUtils.degToRad(tuning.turn + tuning.playerTurn) + Math.PI)
    const calm = isCalm()
    const leaving = curtain() === "closing" && !calm
    rushing.current = leaving ? Math.min(rushing.current + delta / CURTAIN_SECONDS, 1) : 0
    const drift = calm ? 0 : Math.sin((clock.elapsedTime / tuning.swayTime) * FULL_TURN)
    const turn = MathUtils.degToRad(tuning.turn + drift * tuning.sway)
    const distance = tuning.distance - tuning.rush * rushing.current ** 2
    const { feet } = playerSpawn
    const beside = MathUtils.smoothstep(camera.aspect, TALL_ASPECT, WIDE_ASPECT)
    aside.set(-Math.cos(turn), 0, Math.sin(turn)).multiplyScalar(tuning.aside * beside)
    camera.position.set(
      feet.x + Math.sin(turn) * distance,
      tuning.height,
      feet.z + Math.cos(turn) * distance,
    )
    lookAt.set(feet.x, tuning.aimHeight, feet.z).add(aside)
    camera.position.add(aside)
    camera.lookAt(lookAt)
    if (camera.fov === tuning.fov) return
    camera.fov = tuning.fov
    camera.updateProjectionMatrix()
  })
}
