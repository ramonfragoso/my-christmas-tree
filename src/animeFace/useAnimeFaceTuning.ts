import { useFrame } from "@react-three/fiber"
import { button, folder, levaStore } from "leva"
import { type RefObject, useEffect, useRef } from "react"
import type { Vector3Tuple } from "three"
import { IN_DEVELOPMENT } from "@/debug/development"
import { slider } from "@/debug/slider"
import { leaveUnsaved } from "@/tuning/unsavedTuning"
import { useTuningControls } from "@/tuning/useTuningControls"
import type { AnimeFace } from "./AnimeFace"
import {
  EFFECT_LABELS,
  EXPRESSION_NAMES,
  type ExpressionName,
  EXPRESSIONS,
  FACE_EFFECTS,
  MOUTH_SHAPES,
  type MouthShape,
  STARTING_EFFECTS,
  STARTING_EXPRESSION,
} from "./faceExpressions"
import { LOOK_MODES, type LookMode } from "./faceLook"
import {
  FACE_PARTS,
  type FacePart,
  facePart,
  mirroredValue,
  PLACEMENT_KEYS,
  type PlacementKey,
} from "./faceParts"
import {
  effectPath,
  EXPRESSION_PATH,
  FACE_FOLDER,
  FACE_STATE_FOLDERS,
  MIRROR_PATH,
  MOUTH_PATH,
  placementFromPanel,
  placementInputKey,
  placementPath,
  toPanel,
} from "./faceTuningPaths"
import { DEFAULT_BLUSH_COLOR, DEFAULT_BROW_WEIGHT, DEFAULT_IRIS_COLOR } from "./faceUniforms"
import { fitFaceToHead, type HeadFit } from "./headFit"
import { usePointerLook } from "./usePointerLook"

leaveUnsaved(...FACE_STATE_FOLDERS)

type PanelContext = { initial: boolean; fromPanel: boolean; get: (path: string) => unknown }

type FacePanel = {
  autoBlink: boolean
  floatAll: number
  browWeight: number
  irisColor: string
  blushColor: string
  centerOffset: Vector3Tuple
  radius: number
  showHeadGuide: boolean
  lookMode: LookMode
}

type PlacementRange = {
  min: number
  max: number
  step: number
  label: string
  hint: string
}

const PLACEMENT_RANGES: Record<PlacementKey, PlacementRange> = {
  yaw: {
    min: -1.4,
    max: 1.4,
    step: 0.5,
    label: "Around (°)",
    hint: "Degrees around the head; negative is the viewer's left. Stored in radians",
  },
  pitch: {
    min: -0.9,
    max: 1.1,
    step: 0.5,
    label: "Up/down (°)",
    hint: "Degrees up the head from its front. Stored in radians",
  },
  float: {
    min: 0,
    max: 0.4,
    step: 0.005,
    label: "Float",
    hint: "Head radii the part hovers off the head sphere",
  },
  size: {
    min: 0.3,
    max: 3,
    step: 0.01,
    label: "Size",
    hint: "Scale of the part's patch",
  },
  roll: {
    min: -1.57,
    max: 1.57,
    step: 0.5,
    label: "Rotate (°)",
    hint: "Degrees the part turns in place. Stored in radians",
  },
}

const COLLAPSED = { collapsed: true }

const CENTER_OFFSET_STEP = 0.005

const RADIUS_DECIMALS = 1e4

export function useAnimeFaceTuning(face: AnimeFace, head: HeadFit) {
  const tuned = useRef(face)
  const values = useTuningControls(FACE_FOLDER, faceSchema(tuned, head), COLLAPSED)
  const panel = values as unknown as FacePanel & Record<string, unknown>

  useEffect(() => {
    tuned.current = face
  }, [face])

  useEffect(() => face.subscribe(() => showFaceState(face)), [face])

  useEffect(() => {
    face.setAutoBlink(panel.autoBlink)
    for (const part of FACE_PARTS) face.setPlacement(part.id, placementFromPanel(panel, part))
    face.setFloatAll(panel.floatAll)
    face.setBrowWeight(panel.browWeight)
    face.setIrisColor(panel.irisColor)
    face.setBlushColor(panel.blushColor)
    fitFaceToHead(face, head, panel.centerOffset, panel.radius)
    face.showHeadGuide(IN_DEVELOPMENT && panel.showHeadGuide)
    face.setLookMode(panel.lookMode)
  }, [face, head, panel])

  usePointerLook(face, panel.lookMode === "pointer")
  useToneMappingFollowing(face)
}

function useToneMappingFollowing(face: AnimeFace) {
  const { faceFollowsToneMapping } = useTuningControls("Render", {
    Color: folder({
      faceFollowsToneMapping: {
        value: true,
        label: "face parts follow tone mapping",
        hint: "Off pre-compensates the face colors so the tone mapper gives back the prototype's pure white and #141418 ink (Linear, Reinhard, Cineon, ACESFilmic; AgX and Neutral cannot be inverted and keep following). Also flips the face materials' toneMapped flag, which WebGPU ignores",
      },
    }),
  })

  useFrame(({ gl }) => {
    face.followToneMapping(faceFollowsToneMapping, gl.toneMapping, gl.toneMappingExposure)
  })
}

function faceSchema(tuned: RefObject<AnimeFace>, head: HeadFit) {
  const face = () => tuned.current
  return {
    Expression: folder({
      expression: {
        value: STARTING_EXPRESSION,
        options: EXPRESSION_NAMES,
        onChange: fromPanelOnly((name: ExpressionName) => face().setExpression(name)),
      },
    }),
    Effects: folder(
      Object.fromEntries(
        FACE_EFFECTS.map((effect) => [
          effect,
          {
            value: STARTING_EFFECTS[effect],
            label: EFFECT_LABELS[effect],
            onChange: fromPanelOnly((on: boolean) => face().setEffect(effect, on)),
          },
        ]),
      ),
    ),
    Mouth: folder({
      mouth: {
        value: EXPRESSIONS[STARTING_EXPRESSION].mouth as MouthShape,
        options: [...MOUTH_SHAPES],
        onChange: fromPanelOnly((shape: MouthShape) => face().setMouth(shape)),
      },
    }),
    Blink: folder({
      Blink: button(() => face().blink()),
      autoBlink: { value: true, label: "Auto-blink" },
    }),
    Placement: folder({
      mirror: { value: true, label: "Mirror left/right pairs" },
      ...Object.fromEntries(
        FACE_PARTS.map((part) => [part.label, folder(partSchema(part), COLLAPSED)]),
      ),
      "Copy placement JSON": button(() => logPlacements(face())),
    }),
    Global: folder({
      floatAll: {
        ...slider(
          0,
          -0.05,
          0.3,
          0.005,
          "Head radii added to every part's float; a part's total float never goes below 0",
        ),
        label: "Float all",
      },
      browWeight: {
        ...slider(DEFAULT_BROW_WEIGHT, 0.08, 0.3, 0.005, "Thickness of the brows"),
        label: "Brow weight",
      },
      irisColor: { value: DEFAULT_IRIS_COLOR, label: "Iris color" },
      blushColor: { value: DEFAULT_BLUSH_COLOR, label: "Blush color" },
    }),
    "Head fit": folder({
      centerOffset: {
        value: [0, 0, 0] as Vector3Tuple,
        step: CENTER_OFFSET_STEP,
        label: "center offset",
        hint: "Meters from the head mesh's bounding-box center: x to the viewer's right, y up, z out of the face",
      },
      radius: {
        ...slider(
          Math.round(head.radius * RADIUS_DECIMALS) / RADIUS_DECIMALS,
          0.05,
          0.6,
          0.001,
          "Meters; defaults to the average half-size of the head mesh. Every part floats this far from the center, plus its float",
        ),
        label: "radius",
      },
      showHeadGuide: { value: false, label: "show head guide" },
    }),
    Look: folder({
      lookMode: {
        value: "glances" as LookMode,
        options: [...LOOK_MODES],
        label: "look mode",
        hint: "glances: idle glances only. camera: the eyes follow the active camera, glancing after 2.5 s still. pointer: the eyes follow the mouse, as in the prototype",
      },
    }),
  }
}

function partSchema(part: FacePart) {
  const sliders = PLACEMENT_KEYS.map((key) => {
    const range = PLACEMENT_RANGES[key]
    return [
      placementInputKey(part, key),
      {
        ...slider(
          toPanel(key, part.placement[key]),
          toPanel(key, range.min),
          toPanel(key, range.max),
          range.step,
          range.hint,
        ),
        label: range.label,
        onChange: mirrorToPair(part, key),
        transient: false as const,
      },
    ]
  })
  return {
    ...Object.fromEntries(sliders),
    [`Reset ${part.id}`]: { ...button(() => resetPlacement(part)), label: "Reset" },
  }
}

function fromPanelOnly<Value>(apply: (value: Value) => void) {
  return (value: Value, _path: string, context: PanelContext) => {
    if (context.initial || !context.fromPanel) return
    apply(value)
  }
}

function mirrorToPair(part: FacePart, key: PlacementKey) {
  return fromPanelOnly((value: number) => {
    if (!part.pair || !levaStore.get(MIRROR_PATH)) return
    setPanelValue(placementPath(facePart(part.pair), key), mirroredValue(key, value))
  })
}

function resetPlacement(part: FacePart) {
  const mirrored = part.pair && levaStore.get(MIRROR_PATH)
  const resetting = mirrored && part.pair ? [part, facePart(part.pair)] : [part]
  for (const reset of resetting) {
    for (const key of PLACEMENT_KEYS) {
      setPanelValue(placementPath(reset, key), toPanel(key, reset.placement[key]))
    }
  }
}

function showFaceState(face: AnimeFace) {
  setPanelValue(EXPRESSION_PATH, face.expression)
  for (const effect of FACE_EFFECTS) setPanelValue(effectPath(effect), face.isOn(effect))
  setPanelValue(MOUTH_PATH, face.mouth)
}

function setPanelValue(path: string, value: unknown) {
  if (!levaStore.getInput(path)) return
  levaStore.setValueAtPath(path, value, false)
}

function logPlacements(face: AnimeFace) {
  const placements = JSON.stringify(face.placements, null, 2)
  // eslint-disable-next-line no-console
  console.log(placements)
  void navigator.clipboard?.writeText(placements).catch(() => undefined)
}
