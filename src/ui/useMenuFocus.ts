import { type RefObject, useEffect, useRef } from "react"
import type { StepDirection } from "@/input/padButtons"
import { usePanelControls } from "@/input/usePanelControls"
import { pointOnStage } from "@/touch/stage"

export const STEP_EVENT = "step"

const FOCUSABLE = "button:not(:disabled), input, [role=slider], a[href], [data-reads]"

const FIRST = "[data-first]"

const SCROLLER = ".scrolls"

const SIDEWAYS_COST = 3

type MenuFocus = {
  cancel?: () => void
  turnPage?: (step: StepDirection) => void
  startsAgainWith?: unknown
}

type Spot = { x: number; y: number }

export function useMenuFocus(
  menu: RefObject<HTMLElement | null>,
  { cancel, turnPage, startsAgainWith }: MenuFocus,
) {
  const lastFocused = useRef<HTMLElement | null>(null)

  useEffect(() => {
    const first = menu.current?.querySelector<HTMLElement>(FIRST) ?? focusables(menu)[0]
    first?.focus({ preventScroll: true })
  }, [menu, startsAgainWith])

  function focused() {
    const current = document.activeElement
    if (current instanceof HTMLElement && menu.current?.contains(current)) {
      lastFocused.current = current
      return current
    }
    return null
  }

  usePanelControls({
    move(across, upward) {
      const from = focused()
      if (!from) {
        const kept = lastFocused.current
        const target = kept && menu.current?.contains(kept) ? kept : focusables(menu)[0]
        target?.focus()
        return
      }
      if (across !== 0 && from.role === "slider") {
        from.dispatchEvent(new CustomEvent(STEP_EVENT, { detail: across }))
        return
      }
      const among = focusables(menu)
      const scroller = from.closest(SCROLLER)
      const beside = scroller ? among.filter((element) => scroller.contains(element)) : []
      const next =
        nearestToward(from, beside, across, upward) ??
        nearestToward(from, among, across, upward) ??
        (across === 0 ? among[among.indexOf(from) - upward] : null)
      next?.focus({ preventScroll: true })
      next?.scrollIntoView({ block: "nearest" })
    },
    confirm() {
      focused()?.click()
    },
    cancel: () => cancel?.(),
    turnPage,
  })
}

function focusables(menu: RefObject<HTMLElement | null>) {
  return [...(menu.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])]
}

function nearestToward(
  from: HTMLElement,
  among: readonly HTMLElement[],
  across: StepDirection,
  upward: StepDirection,
) {
  const start = middleOf(from)
  let nearest: HTMLElement | null = null
  let lowestCost = Infinity
  for (const candidate of among) {
    if (candidate === from) continue
    const at = middleOf(candidate)
    const right = at.x - start.x
    const down = at.y - start.y
    const ahead = across === 0 ? -upward * down : across * right
    const aside = Math.abs(across === 0 ? right : down)
    if (ahead <= 1) continue
    const cost = ahead + aside * (across === 0 ? 1 / SIDEWAYS_COST : SIDEWAYS_COST)
    if (cost >= lowestCost) continue
    lowestCost = cost
    nearest = candidate
  }
  return nearest
}

function middleOf(element: HTMLElement): Spot {
  const { left, top, width, height } = element.getBoundingClientRect()
  return pointOnStage({ clientX: left + width / 2, clientY: top + height / 2 })
}
