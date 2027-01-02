import { type KeyboardEvent, type PointerEvent, useState } from "react"
import { isHexColor } from "./parseAppearance"
import { hexOf, type Hsv, hsvOf } from "./hsv"

type ColorPickerProps = { hex: string; onPick: (hex: string) => void }

const HUES =
  "linear-gradient(to right, #f00, #ff0 16.6%, #0f0 33.3%, #0ff 50%, #00f 66.6%, #f0f 83.3%, #f00)"

const LAST_HUE = 359.9

const PERCENT = 100

export function ColorPicker({ hex, onPick }: ColorPickerProps) {
  const [picked, setPicked] = useState<Hsv>(() => hsvOf(hex))
  const [typed, setTyped] = useState<string | null>(null)
  const shown = hexOf(picked) === hex ? picked : hsvOf(hex)

  function pick(change: Partial<Hsv>) {
    const next = { ...shown, ...change }
    setPicked(next)
    onPick(hexOf(next))
  }

  function type(text: string) {
    const typedHex = text.startsWith("#") ? text : `#${text}`
    setTyped(text)
    if (isHexColor(typedHex)) onPick(typedHex.toLowerCase())
  }

  return (
    <div className="mt-2 space-y-2">
      <DragArea
        label="Saturation and brightness"
        className="h-28 rounded-xl border-2 border-[var(--ink)]"
        background={`linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${shown.hue} 100% 50%))`}
        across={shown.saturation}
        down={1 - shown.brightness}
        onDrag={(saturation, down) => pick({ saturation, brightness: 1 - down })}
      />
      <DragArea
        label="Hue"
        className="h-8 rounded-full border-2 border-[var(--ink)]"
        background={HUES}
        across={shown.hue / LAST_HUE}
        down={0.5}
        onDrag={(across) => pick({ hue: across * LAST_HUE })}
      />
      <label className="flex items-center gap-2 font-bold">
        Hex
        <input
          className="w-24 rounded-md text-base select-text border-2 border-[var(--ink)] bg-[var(--snow)] px-2 py-1 font-mono text-[var(--ink)]"
          value={typed ?? hex}
          maxLength={7}
          spellCheck={false}
          onChange={(event) => type(event.target.value)}
          onBlur={() => setTyped(null)}
          onKeyDown={keepFromPanel}
        />
      </label>
    </div>
  )
}

type DragAreaProps = {
  label: string
  className: string
  background: string
  across: number
  down: number
  onDrag: (across: number, down: number) => void
}

function DragArea({ label, className, background, across, down, onDrag }: DragAreaProps) {
  function drag(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons === 0) return
    const { offsetX, offsetY } = event.nativeEvent
    const { clientWidth, clientHeight } = event.currentTarget
    onDrag(share(offsetX, clientWidth), share(offsetY, clientHeight))
  }

  return (
    <div
      role="presentation"
      aria-label={label}
      className={`relative w-full cursor-crosshair touch-none ${className}`}
      style={{ background }}
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        drag(event)
      }}
      onPointerMove={drag}
    >
      <span
        className="pointer-events-none absolute h-6 w-6 -translate-x-1/2 -translate-y-1/2 rounded-full border-3 border-white shadow-[0_0_0_2px_var(--ink)]"
        style={{ left: `${across * PERCENT}%`, top: `${down * PERCENT}%` }}
      />
    </div>
  )
}

function share(along: number, length: number) {
  return Math.min(Math.max(along / length, 0), 1)
}

function keepFromPanel(event: KeyboardEvent<HTMLInputElement>) {
  if (event.code !== "Escape") event.stopPropagation()
}
