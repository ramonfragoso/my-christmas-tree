import { button, buttonGroup, folder, levaStore } from "leva"
import { type RefObject, useEffect, useRef } from "react"
import { IN_DEVELOPMENT } from "@/debug/development"
import { slider } from "@/debug/slider"
import { leaveUnsaved } from "@/tuning/unsavedTuning"
import { useTuningControls } from "@/tuning/useTuningControls"
import type { PlayerSkin } from "./PlayerSkin"
import { SKIN_COLOR_INPUTS, type SkinColorInput } from "./skinColors"
import {
  DEFAULT_SKIN_SETTINGS,
  SKIN_MODES,
  SKIN_PRESETS,
  SKIN_VIEWS,
  type SkinView,
  WARM_ZONE_IDS,
  WARM_ZONE_LABELS,
  WARM_ZONE_PAIRS,
  type WarmZoneId,
} from "./skinSettings"
import {
  MIRROR_ZONES_PATH,
  panelEntries,
  SKIN_FOLDER,
  settingsFromPanel,
  UNSAVED_SKIN_PATHS,
  zoneInputKey,
  zonePath,
  type ZoneKey,
} from "./skinTuningPaths"

leaveUnsaved(...UNSAVED_SKIN_PATHS)

type PanelContext = { initial: boolean; fromPanel: boolean }

type SkinPanel = {
  showAO: boolean
  showGizmos: boolean
  view: SkinView
}

const COLLAPSED = { collapsed: true }

const ZONE_STEP = 0.005

const OFFSET_STEP = 0.005

const defaults = DEFAULT_SKIN_SETTINGS

export function useSkinTuning(skin: PlayerSkin) {
  const tuned = useRef(skin)
  const values = useTuningControls(
    SKIN_FOLDER,
    { Skin: folder(skinSchema(tuned), COLLAPSED) },
    COLLAPSED,
  )
  const { skinColorInput } = useTuningControls("Render", {
    Color: folder({
      skinColorInput: {
        value: SKIN_COLOR_INPUTS[0] as SkinColorInput,
        options: [...SKIN_COLOR_INPUTS],
        label: "skin color input",
        hint: "How the picked skin hex becomes a shader color: as sRGB (converted to linear, correct) or used as linear values (too light, for comparison)",
      },
    }),
  })
  const panel = values as unknown as SkinPanel & Record<string, unknown>

  useEffect(() => {
    tuned.current = skin
  }, [skin])

  useEffect(() => skin.subscribe(() => showSkinInPanel(skin)), [skin])

  useEffect(() => {
    const next = settingsFromPanel(panel)
    if (JSON.stringify(next) !== JSON.stringify(skin.getSkinSettings()))
      skin.applySkinSettings(next)
    skin.setView(IN_DEVELOPMENT ? panel.view : "final")
    skin.showAO(IN_DEVELOPMENT && panel.showAO)
    skin.showZoneGizmos(IN_DEVELOPMENT && panel.showGizmos)
  }, [skin, panel])

  useEffect(() => {
    skin.setColorInput(skinColorInput)
  }, [skin, skinColorInput])
}

function skinSchema(tuned: RefObject<PlayerSkin>) {
  const skin = () => tuned.current
  return {
    Color: folder({
      skinColor: { value: defaults.skinColor, label: "skin color" },
      presets: buttonGroup({
        label: "presets",
        opts: Object.fromEntries(
          Object.entries(SKIN_PRESETS).map(([name, hex]) => [name, () => skin().setSkinColor(hex)]),
        ),
      }),
      paintDetail: {
        ...slider(
          defaults.paintDetail,
          0,
          1,
          0.01,
          "How much of the painted lines and nails (the texture's brightness against its authored skin tone) shows on any skin color",
        ),
        label: "paint detail",
      },
      shadowHueShift: {
        ...slider(
          defaults.shadowHueShift,
          0,
          1,
          0.01,
          "Share of the way the shadow's hue turns toward red; blue skin goes violet, natural skin redder",
        ),
        label: "shadow hue shift",
      },
      shadowSaturation: {
        ...slider(
          defaults.shadowSaturation,
          0,
          1,
          0.01,
          "Share of the way the shadow's saturation rises toward full",
        ),
        label: "shadow saturation",
      },
      shadowDarkness: {
        ...slider(
          defaults.shadowDarkness,
          0,
          0.9,
          0.01,
          "Share of the skin's lightness the shadow loses",
        ),
        label: "shadow darkness",
      },
      shadowColorOverride: { value: defaults.shadowColorOverride, label: "shadow override" },
      shadowColor: { value: defaults.shadowColor, label: "shadow color" },
    }),
    Shading: folder(
      {
        mode: { value: defaults.mode, options: [...SKIN_MODES], label: "mode" },
        roughness: { ...slider(defaults.roughness, 0, 1, 0.01, "PBR only"), label: "roughness" },
        specular: {
          ...slider(defaults.specular, 0, 2, 0.01, "PBR only: scales the 4% reflectance of skin"),
          label: "specular",
        },
        wrap: {
          ...slider(
            defaults.wrap,
            0,
            1,
            0.01,
            "Wrap only: how far light wraps past the terminator",
          ),
          label: "wrap",
        },
        softness: {
          ...slider(
            defaults.softness,
            0.01,
            1,
            0.01,
            "Wrap: half-width of the shadow-to-lit blend. PBR: width of the tinted terminator",
          ),
          label: "softness",
        },
        offset: {
          ...slider(defaults.offset, 0, 1, 0.01, "Wrap only: where the blend is centered"),
          label: "offset",
        },
        bandPosition: {
          ...slider(
            defaults.bandPosition,
            0,
            1,
            0.01,
            "Toon ramp only: where the shadow ends, 0 at the far side",
          ),
          label: "band position",
        },
        bandSoftness: {
          ...slider(defaults.bandSoftness, 0, 0.5, 0.01, "Toon ramp only: half-width of the band"),
          label: "band softness",
        },
        steps: {
          ...slider(
            defaults.steps,
            1,
            6,
            1,
            "Toon ramp only: 1 is a smooth gradient, more is banded",
          ),
          label: "steps",
        },
        terminatorWarmth: {
          ...slider(
            defaults.terminatorWarmth,
            0,
            1,
            0.01,
            "Warm, saturated band where light turns to shadow, like light scattering under the skin",
          ),
          label: "terminator warmth",
        },
        ambientWarmth: {
          ...slider(
            defaults.ambientWarmth,
            0,
            1,
            0.01,
            "Wrap and Toon ramp: share of the ambient, hemisphere and environment light that takes the shadow color instead of the skin color",
          ),
          label: "ambient warmth",
        },
      },
      COLLAPSED,
    ),
    Head: folder(
      {
        sphereNormalAmount: {
          ...slider(
            defaults.sphereNormalAmount,
            0,
            1,
            0.01,
            "Shades the head mesh as a ball around its center, so the face reads as one soft gradient",
          ),
          label: "sphere normals",
        },
        headCenterOffset: {
          value: defaults.headCenterOffset,
          step: OFFSET_STEP,
          label: "center offset",
          hint: "Meters from the head mesh's bounding-box center, in the Player Model's space",
        },
      },
      COLLAPSED,
    ),
    "Warm zones": folder(
      {
        warmStrength: { ...slider(defaults.warmStrength, 0, 2, 0.01), label: "strength" },
        warmTintOverride: { value: defaults.warmTintOverride, label: "tint override" },
        warmTint: { value: defaults.warmTint, label: "tint" },
        mirrorZones: { value: true, label: "mirror L/R" },
        showGizmos: { value: false, label: "show zone gizmos" },
        ...Object.fromEntries(
          WARM_ZONE_IDS.map((id) => [WARM_ZONE_LABELS[id], folder(zoneSchema(id), COLLAPSED)]),
        ),
      },
      COLLAPSED,
    ),
    AO: folder(
      {
        aoStrength: {
          ...slider(
            defaults.aoStrength,
            0,
            1.5,
            0.01,
            "How much the baked ambient occlusion darkens",
          ),
          label: "strength",
        },
        aoTint: {
          ...slider(
            defaults.aoTint,
            0,
            1,
            0.01,
            "0 darkens creases toward black, 1 toward the shadow color",
          ),
          label: "tint toward shadow",
        },
        showAO: { value: false, label: "show AO" },
      },
      COLLAPSED,
    ),
    Rim: folder(
      {
        rimStrength: { ...slider(defaults.rimStrength, 0, 2, 0.01), label: "strength" },
        rimPower: {
          ...slider(defaults.rimPower, 0.5, 8, 0.1, "Higher keeps the rim thinner"),
          label: "power",
        },
        rimColorOverride: { value: defaults.rimColorOverride, label: "color override" },
        rimColor: { value: defaults.rimColor, label: "color" },
        rimLightDirOnly: {
          value: defaults.rimLightDirOnly,
          label: "light-dir only",
          hint: "Shows the rim only on the side facing the Key Light",
        },
      },
      COLLAPSED,
    ),
    Debug: folder(
      {
        "Copy skin JSON": button(() => logSkinSettings(skin())),
        view: { value: "final" as SkinView, options: [...SKIN_VIEWS], label: "view" },
      },
      COLLAPSED,
    ),
  }
}

function zoneSchema(id: WarmZoneId) {
  const zone = defaults.zones[id]
  return {
    [zoneInputKey(id, "position")]: {
      value: zone.position,
      step: ZONE_STEP,
      label: "position",
      onChange: mirrorZone(id, "position"),
      transient: false as const,
    },
    [zoneInputKey(id, "radius")]: {
      ...slider(zone.radius, 0.01, 0.3, 0.005),
      label: "radius",
      onChange: mirrorZone(id, "radius"),
      transient: false as const,
    },
    [zoneInputKey(id, "strength")]: {
      ...slider(zone.strength, 0, 1, 0.01),
      label: "strength",
      onChange: mirrorZone(id, "strength"),
      transient: false as const,
    },
  }
}

function mirrorZone(id: WarmZoneId, key: ZoneKey) {
  return (value: unknown, _path: string, context: PanelContext) => {
    const pair = WARM_ZONE_PAIRS[id]
    if (context.initial || !context.fromPanel || !pair || !levaStore.get(MIRROR_ZONES_PATH)) return
    const mirrored = key === "position" ? mirroredPosition(value as number[]) : value
    levaStore.setValueAtPath(zonePath(pair, key), mirrored, false)
  }
}

function mirroredPosition([x, y, z]: number[]) {
  return [-x, y, z]
}

function showSkinInPanel(skin: PlayerSkin) {
  for (const [path, value] of panelEntries(skin.getSkinSettings())) {
    if (!levaStore.getInput(path)) continue
    if (JSON.stringify(levaStore.get(path)) === JSON.stringify(value)) continue
    levaStore.setValueAtPath(path, value, false)
  }
}

function logSkinSettings(skin: PlayerSkin) {
  const settings = JSON.stringify(skin.getSkinSettings(), null, 2)
  // eslint-disable-next-line no-console
  console.log(settings)
  void navigator.clipboard?.writeText(settings).catch(() => undefined)
}
