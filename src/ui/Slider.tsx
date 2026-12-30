import { type PointerEvent, useEffect, useRef } from "react"
import { playInterfaceSound } from "./interfaceSounds"
import { STEP_EVENT } from "./useMenuFocus"

type SliderProps = {
  name: string
  value: number
  range: { least: number; most: number; step: number }
  onChange: (value: number) => void
}

const PERCENT = 100

const POMPOM_MARGIN_EM = 1.1

export function Slider({ name, value, range, onChange }: SliderProps) {
  const { least, most, step } = range
  const slider = useRef<HTMLDivElement>(null)
  const latest = useRef({ value, onChange })
  const share = (value - least) / (most - least)

  const left = `calc(${POMPOM_MARGIN_EM}em + (100% - ${2 * POMPOM_MARGIN_EM}em) * ${share})`

  useEffect(() => {
    latest.current = { value, onChange }
  }, [value, onChange])

  useEffect(() => {
    const element = slider.current!
    const stepBy = (event: Event) =>
      moveTo(latest.current.value + (event as CustomEvent<number>).detail * step)
    element.addEventListener(STEP_EVENT, stepBy)
    return () => element.removeEventListener(STEP_EVENT, stepBy)
  })

  function moveTo(wanted: number) {
    const steps = Math.round((wanted - least) / step)
    const next = Math.min(Math.max(least + steps * step, least), most)
    const tidy = Math.round(next * PERCENT) / PERCENT
    if (tidy === latest.current.value) return
    latest.current.value = tidy
    latest.current.onChange(tidy)
    playInterfaceSound("uiHover", (tidy - least) / (most - least))
  }

  function drag(event: PointerEvent<HTMLDivElement>) {
    if (event.buttons === 0) return
    const margin = parseFloat(getComputedStyle(event.currentTarget).fontSize) * POMPOM_MARGIN_EM
    const length = event.currentTarget.clientWidth - 2 * margin
    moveTo(least + ((event.nativeEvent.offsetX - margin) / length) * (most - least))
  }

  return (
    <div
      ref={slider}
      role="slider"
      tabIndex={0}
      aria-label={name}
      aria-valuemin={least}
      aria-valuemax={most}
      aria-valuenow={value}
      aria-valuetext={percentOf(value)}
      className="slider"
      onPointerDown={(event) => {
        event.currentTarget.setPointerCapture(event.pointerId)
        drag(event)
      }}
      onPointerMove={drag}
    >
      <div className="slider-track">
        <div className="slider-fill" style={{ width: `${share * PERCENT}%` }} />
      </div>
      <span className="pompom pointer-events-none" style={{ left }} />
    </div>
  )
}

export function percentOf(value: number) {
  return `${Math.round(value * PERCENT)}%`
}
