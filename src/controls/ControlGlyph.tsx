import type { ReactNode } from "react"
import { useInputDevice } from "@/input/inputDevice"
import {
  AimIcon,
  DragIcon,
  HandIcon,
  JumpIcon,
  MusicIcon,
  PauseIcon,
  StickIcon,
  TapIcon,
  ThrowIcon,
} from "@/touch/icons"
import "./controls.css"
import { type Control, CONTROL_GLYPHS, type FingerIcon, type Glyph } from "./controls"

const FINGER_ICONS: Record<FingerIcon, () => ReactNode> = {
  stick: StickIcon,
  drag: DragIcon,
  tap: TapIcon,
  jump: JumpIcon,
  aim: AimIcon,
  throw: ThrowIcon,
  interact: HandIcon,
  music: MusicIcon,
  pause: PauseIcon,
}

const FACE_SHAPES: Record<string, ReactNode> = {
  cross: <path d="M7 7l10 10M17 7L7 17" />,
  circle: <circle cx="12" cy="12" r="5.6" />,
  triangle: <path d="M12 6l6.4 11H5.6z" />,
  square: <rect x="7" y="7" width="10" height="10" rx="0.6" />,
}

export function ControlGlyph({ control }: { control: Control }) {
  const glyphs = CONTROL_GLYPHS[useInputDevice()][control]
  if (glyphs.length === 0) return null

  return (
    <span className="glyphs">
      {glyphs.map((glyph, index) => (
        <GlyphPicture key={index} glyph={glyph} />
      ))}
    </span>
  )
}

function GlyphPicture({ glyph }: { glyph: Glyph }) {
  switch (glyph.kind) {
    case "key":
      return <kbd className="glyph-key">{glyph.label}</kbd>
    case "mouse":
      return <MouseGlyph part={glyph.part} />
    case "face":
      return (
        <span className="glyph-face" data-color={glyph.color} aria-label={glyph.label} role="img">
          {FACE_SHAPES[glyph.label] ? (
            <svg viewBox="0 0 24 24" aria-hidden>
              {FACE_SHAPES[glyph.label]}
            </svg>
          ) : (
            glyph.label
          )}
        </span>
      )
    case "shoulder":
      return <span className="glyph-shoulder">{glyph.label}</span>
    case "stick":
      return <span className="glyph-stick">{glyph.label}</span>
    case "start":
      return <span className="glyph-start">{glyph.label}</span>
    case "dpad":
      return (
        <svg className="glyph-dpad" viewBox="0 0 24 24" role="img" aria-label="D-pad">
          <path d="M9 2.5h6v6.5h6.5v6H15v6.5H9V15H2.5V9H9z" />
        </svg>
      )
    case "finger": {
      const FingerPicture = FINGER_ICONS[glyph.icon]
      return (
        <span className="glyph-finger">
          <FingerPicture />
        </span>
      )
    }
  }
}

const MOUSE_NAMES = { left: "Left mouse button", right: "Right mouse button", move: "Mouse" }

function MouseGlyph({ part }: { part: "left" | "right" | "move" }) {
  return (
    <svg className="glyph-mouse" viewBox="0 0 26 32" role="img" aria-label={MOUSE_NAMES[part]}>
      <rect className="glyph-mouse-body" x="3" y="2" width="20" height="28" rx="10" />
      {part === "left" && <path className="glyph-mouse-lit" d="M12 3.2A9 9 0 0 0 4.2 12V14H12z" />}
      {part === "right" && (
        <path className="glyph-mouse-lit" d="M14 3.2A9 9 0 0 1 21.8 12V14H14z" />
      )}
      <path className="glyph-mouse-line" d="M13 2v12M3 14h20" />
      {part === "move" && (
        <path className="glyph-mouse-line" d="M9 22h8M9 22l2-2M9 22l2 2M17 22l-2-2M17 22l-2 2" />
      )}
    </svg>
  )
}
