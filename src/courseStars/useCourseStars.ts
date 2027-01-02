import { useFrame, useThree } from "@react-three/fiber"
import { type RefObject, useEffect, useMemo, useRef } from "react"
import { Matrix4, type Object3D, Quaternion, Vector3 } from "three"
import type { Prop } from "@/courses/course"
import { isTimeTrial, useGameMode } from "@/gameMode/gameMode"
import { holdControls, isPanelOpen } from "@/input/openPanel"
import { loading } from "@/loading/loading"
import { holdPlayerStill, isPlayerFrozen } from "@/player/playerSpawn"
import { useKeptInstances } from "@/render/keptInstances"
import { preloadSounds } from "@/sound/audioEngine"
import { playSound } from "@/sound/playSound"
import {
  burstOfSparkles,
  glowAround,
  pullSparklesIn,
  ringFrom,
  sparkleFrom,
  twinkleOn,
} from "@/sparkles/sparkleBursts"
import { STAR_KINDS } from "@/stars/starKinds"
import { courseStarFactor, courseStarHalf } from "@/stars/starSizes"
import { useStarParts } from "@/stars/useStarParts"
import { useStarTuning } from "@/stars/useStarTuning"
import { setStationsOn } from "@/starStation/stationPower"
import { revealStation, stopRevealingStation } from "@/starStation/stationReveal"
import { DRAW_PROPS_PRIORITY } from "@/world/physicsSettings"
import { type CatchPhase, type CatchPose, catchPose } from "./catchMotion"
import { catchShot, stopWatchingStar, watchStar } from "./catchShot"
import { touchesStar } from "./catchStar"
import { collectedStars, collectStar, useCollectedStars } from "./collectedStars"
import { courseStarLooks, MOST_STARS_PER_KIND } from "./courseStarLooks"
import { hideStarBanner, setStarShowRunning, showStarBanner, starCaught } from "./starShow"
import { allFound, setStarTally, starTally, tallyOf } from "./starTally"
import { useStarCatchTuning } from "./useStarCatchTuning"

type CourseStars = {
  props: readonly Prop[]
  shown: RefObject<(Object3D | null)[]>
  active: boolean
}

type Show = {
  index: number
  time: number
  phase: CatchPhase
  sparklesDue: number
  counted: boolean
  last: boolean
}

const SECONDS_BEFORE_CATCHING = 0.4

const COUNTED_AT = 0.7

const SECONDS_TO_CELEBRATE = 1.7

const SPINNING_SPARKLES = 60

const TRAIL_SPARKLES = 90

const PULLED_SPARKLES = 26

const LAUNCH_SPARKLES = 44

const TWINKLES_PER_SECOND = 1.3

const TWINKLES_WITHIN = 45

const FULL_TURN = Math.PI * 2

const BOB_SECONDS = 2.6

const APART = 0.7

const UP = new Vector3(0, 1, 0)

const HIDDEN = new Matrix4().makeScale(0, 0, 0)

const matrix = new Matrix4()

const model = new Matrix4()

const center = new Vector3()

const placed = new Vector3()

const sizes = new Vector3()

const stretch = new Vector3()

const turn = new Quaternion()

const placedTurn = new Quaternion()

const unturned = new Quaternion()

const still: CatchPose = {
  phase: "spinning",
  progress: 0,
  turn: 0,
  tall: 1,
  wide: 1,
  lift: 0,
  shown: 1,
}

export function useCourseStars({ props, shown, active }: CourseStars) {
  const parts = useStarParts()
  const { courseSpin, bob } = useStarTuning()
  const tuning = useStarCatchTuning()
  const camera = useThree((state) => state.camera)
  const collected = useCollectedStars()
  const trying = useGameMode() === "timeTrial"
  const looks = useMemo(() => courseStarLooks(parts), [parts])
  const instances = useKeptInstances(
    STAR_KINDS.map((kind) => ({
      name: `star:${kind}`,
      geometry: looks[kind].geometry,
      material: looks[kind].material,
      capacity: MOST_STARS_PER_KIND,
    })),
  )
  const owners = useMemo(
    () =>
      STAR_KINDS.map((kind) =>
        props
          .flatMap((prop, index) => (prop.star?.kind === kind ? [index] : []))
          .slice(0, MOST_STARS_PER_KIND),
      ),
    [props],
  )
  const show = useRef<Show | null>(null)
  const awaitingReveal = useRef(false)
  const pose = useMemo<CatchPose>(() => ({ ...still }), [])
  const sinceMounted = useRef(0)

  useEffect(() => preloadSounds(["starCatch", "starStation"]), [])

  useEffect(() => {
    if (!active) {
      setStationsOn(true)
      return
    }
    const tally = tallyOf(props, collected)
    setStarTally(tally)
    if (!awaitingReveal.current) setStationsOn(allFound(tally) && !trying)
  }, [props, collected, active, trying])

  useEffect(() => {
    if (!active) return
    return () => {
      setStarTally(null)
      stopRevealingStation()
      hideStarBanner()
      letGo()
    }
  }, [active])

  useFrame(({ clock }, delta) => {
    sinceMounted.current += delta
    const ready = sinceMounted.current > SECONDS_BEFORE_CATCHING
    const free = active && ready && !isPlayerFrozen() && !isPanelOpen()
    if (show.current) advance(show.current, delta)
    const spinning = clock.elapsedTime
    owners.forEach((members, slot) => {
      const mesh = instances[slot]
      const { shares } = looks[STAR_KINDS[slot]]
      members.forEach((index, instance) => {
        const { star, scale } = props[index]
        const object = shown.current[index]
        const caught = show.current?.index === index
        if (!star || !object || (active && !caught && collectedStars().has(star.id))) {
          mesh.setMatrixAt(instance, HIDDEN)
          return
        }
        object.updateWorldMatrix(true, false)
        object.getWorldPosition(center)
        const width = courseStarHalf(star.kind)[0] * 2 * scale
        const height = courseStarHalf(star.kind)[1] * scale
        const phase = index * APART
        if (active) center.y += Math.sin((spinning / BOB_SECONDS) * FULL_TURN + phase) * bob
        const mayCatch = free && !caught && (!show.current || isTimeTrial())
        if (mayCatch && touchesStar(center, width, tuning.reach)) begin(index, center)
        const posed = show.current?.index === index ? pose : still
        if (posed === pose) followCaught(show.current!, center, width, delta)
        else if (active) twinkleNow(center, width, delta)
        const resting = active ? spinning * courseSpin + phase : 0
        placed.copy(center)
        placed.y += posed.lift - height * (1 - posed.tall)
        turn.setFromAxisAngle(UP, resting + posed.turn)
        object.getWorldQuaternion(placedTurn)
        turn.multiply(placedTurn)
        const factor = courseStarFactor(star.kind) * scale
        matrix.compose(placed, unturned, stretch.set(posed.wide, posed.tall, posed.wide))
        model.compose(center.set(0, 0, 0), turn, sizes.setScalar(factor))
        mesh.setMatrixAt(instance, matrix.multiply(model))
        shares.setX(instance, posed.shown)
        if (posed === pose && pose.shown === 0) mesh.setMatrixAt(instance, HIDDEN)
      })
      const warming = loading.stage !== "ready" && members.length === 0
      if (warming) mesh.setMatrixAt(0, HIDDEN)
      mesh.count = warming ? 1 : members.length
      mesh.instanceMatrix.needsUpdate = true
      shares.needsUpdate = true
    })
  }, DRAW_PROPS_PRIORITY)

  function begin(index: number, at: Vector3) {
    const star = props[index].star!
    const { found = 0, total = 0 } = starTally() ?? {}
    const last = found + 1 === total
    const begun: Show = {
      index,
      time: 0,
      phase: "spinning",
      sparklesDue: 0,
      counted: false,
      last,
    }
    show.current = begun
    awaitingReveal.current = last && !isTimeTrial() && nearestStation(at) !== null
    catchPose(pose, 0, tuning)
    if (!isTimeTrial()) watchFrom(at)
    collectStar(star.id)
    starCaught.emit(star.id)
    playSound("starCatch")
    const width = courseStarHalf(star.kind)[0] * 2 * props[index].scale
    glowAround(at, width * 3.2, tuning.spinUpTime + tuning.squashTime)
  }

  function advance(running: Show, delta: number) {
    running.time += delta
    catchPose(pose, running.time, tuning)
    if (pose.phase === "gone") finish(running)
  }

  function followCaught(running: Show, at: Vector3, width: number, delta: number) {
    const entered = pose.phase !== running.phase
    running.phase = pose.phase
    placed.copy(at).y += pose.lift
    catchShot.star.copy(placed)
    if (pose.phase === "spinning") {
      running.sparklesDue += SPINNING_SPARKLES * pose.progress * delta
    }
    if (pose.phase === "squashing" && entered) pullSparklesIn(at, width, PULLED_SPARKLES)
    if (pose.phase === "shooting") {
      if (entered) launchFrom(at, width)
      catchShot.rising = 1
      running.sparklesDue += TRAIL_SPARKLES * pose.shown * delta
      if (pose.progress >= COUNTED_AT) count(running)
    }
    for (; running.sparklesDue >= 1; running.sparklesDue--) sparkleFrom(placed, width)
  }

  function launchFrom(at: Vector3, width: number) {
    burstOfSparkles(at, width, LAUNCH_SPARKLES)
    glowAround(at, width * 5, 0.5)
    ringFrom(at, width * 4.5, 0.55)
  }

  function watchFrom(at: Vector3) {
    holdPlayerStill(true)
    holdControls(true)
    setStarShowRunning(true)
    watchStar(at)
  }

  function count(running: Show) {
    if (running.counted) return
    running.counted = true
    const tally = starTally()
    if (tally && !isTimeTrial()) showStarBanner({ found: tally.found, total: tally.total })
  }

  function finish(running: Show) {
    count(running)
    if (isTimeTrial()) {
      show.current = null
      return
    }
    stopWatchingStar()
    if (!running.last || !awaitingReveal.current) {
      show.current = null
      letGo()
      return
    }
    if (running.time < catchTime() + SECONDS_TO_CELEBRATE) return
    const station = nearestStation(catchShot.caughtAt)
    show.current = null
    awaitingReveal.current = false
    if (!station) {
      setStationsOn(true)
      letGo()
      return
    }
    revealStation(station.object, station.scale, letGo)
  }

  function catchTime() {
    return tuning.spinUpTime + tuning.squashTime + tuning.shotTime
  }

  function nearestStation(from: Vector3) {
    let nearest: { object: Object3D; scale: number } | null = null
    let nearestGap = Infinity
    props.forEach(({ kind, scale }, index) => {
      const object = shown.current[index]
      if (kind !== "star-station" || !object) return
      const gap = object.getWorldPosition(placed).distanceTo(from)
      if (gap >= nearestGap) return
      nearest = { object, scale }
      nearestGap = gap
    })
    return nearest as { object: Object3D; scale: number } | null
  }

  function twinkleNow(at: Vector3, width: number, delta: number) {
    if (Math.random() >= TWINKLES_PER_SECOND * delta) return
    if (camera.position.distanceTo(at) < TWINKLES_WITHIN) twinkleOn(at, width)
  }
}

function letGo() {
  stopWatchingStar()
  holdPlayerStill(false)
  holdControls(false)
  setStarShowRunning(false)
}
