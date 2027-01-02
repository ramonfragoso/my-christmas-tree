import { type ReactNode, useRef, useState } from "react"
import {
  chooseAutomatic,
  isAutomatic,
  useAutomaticGraphics,
  withChosen,
} from "@/autoGraphics/automaticGraphics"
import type { StepDirection } from "@/input/padButtons"
import { useTouchDevice } from "@/touch/touchDevice"
import { CreditsPage } from "@/credits/CreditsPage"
import { ResetStars } from "@/courseStars/ResetStars"
import { PrivacyPage } from "@/privacy/PrivacyPage"
import { CandyButton } from "@/ui/CandyButton"
import { CoatPanel } from "@/ui/CoatPanel"
import { Hints } from "@/ui/Hints"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { percentOf, Slider } from "@/ui/Slider"
import { useMenuFocus } from "@/ui/useMenuFocus"
import { ControlsGuide } from "./ControlsGuide"
import "./options.css"
import {
  changeSettings,
  isCalm,
  LOOK_SPEED_RANGE,
  type Sharpness,
  SHARPNESS_CHOICES,
  useSettings,
  VOLUME_RANGE,
} from "./settings"

const PAGES = [
  { id: "sound", name: "Sound", Page: SoundPage },
  { id: "camera", name: "Camera", Page: CameraPage },
  { id: "graphics", name: "Graphics", Page: GraphicsPage },
  { id: "comfort", name: "Comfort", Page: ComfortPage },
  { id: "controls", name: "Controls", Page: ControlsGuide },
  { id: "credits", name: "Credits", Page: CreditsPage },
  { id: "privacy", name: "Privacy", Page: PrivacyPage },
] as const

const HINTS = [
  { controls: ["pageLeft", "pageRight"], does: "Page" },
  { controls: ["confirm"], does: "Change" },
  { controls: ["cancel"], does: "Back" },
] as const

const SHARPNESS_NAMES: Record<Sharpness, string> = { low: "Low", medium: "Medium", high: "High" }

export function OptionsPanel({ onClose }: { onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  const [page, setPage] = useState(0)
  const { Page } = PAGES[page]

  function turnPage(step: StepDirection) {
    const next = Math.min(Math.max(page + step, 0), PAGES.length - 1)
    if (next === page) return
    setPage(next)
    playInterfaceSound("uiPress")
  }

  useMenuFocus(panel, {
    cancel() {
      playInterfaceSound("uiBack")
      onClose()
    },
    turnPage,
    startsAgainWith: page,
  })

  return (
    <CoatPanel ref={panel} title="Options" className="options-panel arrives">
      <div role="tablist" className="tabs options-tabs">
        {PAGES.map(({ id, name }, index) => (
          <button
            key={id}
            type="button"
            role="tab"
            className="tab"
            data-sound="uiPress"
            data-first={index === page || undefined}
            aria-selected={index === page}
            onClick={() => setPage(index)}
          >
            {name}
          </button>
        ))}
      </div>
      <div key={page} className="scrolls options-page">
        <Page />
      </div>
      <div className="options-foot">
        <Hints hints={HINTS} />
        <CandyButton tone="green" sound="uiBack" onClick={onClose}>
          Done
        </CandyButton>
      </div>
    </CoatPanel>
  )
}

function SoundPage() {
  const { gameVolume, interfaceVolume, musicVolume } = useSettings()

  return (
    <>
      <SliderRow name="Game sounds" value={gameVolume}>
        <Slider
          name="Game sounds"
          value={gameVolume}
          range={VOLUME_RANGE}
          onChange={(volume) => changeSettings({ gameVolume: volume })}
        />
      </SliderRow>
      <SliderRow name="Music" value={musicVolume}>
        <Slider
          name="Music"
          value={musicVolume}
          range={VOLUME_RANGE}
          onChange={(volume) => changeSettings({ musicVolume: volume })}
        />
      </SliderRow>
      <SliderRow name="Menu sounds" value={interfaceVolume}>
        <Slider
          name="Menu sounds"
          value={interfaceVolume}
          range={VOLUME_RANGE}
          onChange={(volume) => changeSettings({ interfaceVolume: volume })}
        />
      </SliderRow>
    </>
  )
}

function CameraPage() {
  const { lookSpeed, invertLook } = useSettings()

  return (
    <>
      <SliderRow name="Look speed" value={lookSpeed}>
        <Slider
          name="Look speed"
          value={lookSpeed}
          range={LOOK_SPEED_RANGE}
          onChange={(speed) => changeSettings({ lookSpeed: speed })}
        />
      </SliderRow>
      <SwitchRow
        name="Invert up and down"
        on={invertLook}
        onChange={(on) => changeSettings({ invertLook: on })}
      />
    </>
  )
}

function GraphicsPage() {
  const chosen = useSettings()
  const { sharpness, shadows, softShading, glow } = withChosen(chosen, useAutomaticGraphics())

  return (
    <>
      <SwitchRow
        name="Automatic"
        note="Picks what runs smoothly on this device"
        on={isAutomatic(chosen)}
        onChange={chooseAutomatic}
      />
      <p className="options-note">Game running slowly? Turn these off from the top down.</p>
      <SwitchRow
        name="Soft shading"
        note="Darkens corners and creases"
        on={softShading}
        onChange={(on) => changeSettings({ softShading: on })}
      />
      <SwitchRow name="Shadows" on={shadows} onChange={(on) => changeSettings({ shadows: on })} />
      <SwitchRow
        name="Glow"
        note="Light spilling from bright things"
        on={glow}
        onChange={(on) => changeSettings({ glow: on })}
      />
      <div className="row">
        <span className="row-name">Sharpness</span>
        <span className="segments">
          {SHARPNESS_CHOICES.map((choice) => (
            <button
              key={choice}
              type="button"
              className="segment"
              data-sound="uiPress"
              aria-pressed={choice === sharpness}
              onClick={() => changeSettings({ sharpness: choice })}
            >
              {SHARPNESS_NAMES[choice]}
            </button>
          ))}
        </span>
      </div>
    </>
  )
}

function ComfortPage() {
  const { vibration } = useSettings()
  const touch = useTouchDevice()

  return (
    <>
      <SwitchRow
        name="Reduce motion"
        note="Calmer transitions and no camera shake"
        on={isCalm()}
        onChange={(on) => changeSettings({ calm: on })}
      />
      {touch && "vibrate" in navigator && (
        <SwitchRow
          name="Vibration"
          on={vibration}
          onChange={(on) => changeSettings({ vibration: on })}
        />
      )}
      <ResetStars />
    </>
  )
}

type SliderRowProps = { name: string; value: number; children: ReactNode }

function SliderRow({ name, value, children }: SliderRowProps) {
  return (
    <div className="row">
      <span className="row-name">{name}</span>
      <span className="row-value">{percentOf(value)}</span>
      {children}
    </div>
  )
}

type SwitchRowProps = {
  name: string
  note?: string
  on: boolean
  onChange: (on: boolean) => void
}

function SwitchRow({ name, note, on, onChange }: SwitchRowProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      className="row row-switch"
      data-sound="uiPress"
      onClick={() => onChange(!on)}
    >
      <span>
        <span className="row-name">{name}</span>
        {note && <span className="row-note">{note}</span>}
      </span>
      <span className="switch">
        <span className="pompom" />
      </span>
    </button>
  )
}
