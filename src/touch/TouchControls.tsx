import { type PointerEvent, Suspense, useEffect, useRef, useState } from "react"
import { IN_DEVELOPMENT } from "@/debug/development"
import {
  cancelTouchThrow,
  pressTouchButton,
  releaseTouchButton,
  setAimLinger,
  stopTouchAim,
  toggleTouchAim,
} from "@/input/touchPad"
import { useInputDevice } from "@/input/inputDevice"
import { usePanelOpen } from "@/input/openPanel"
import { interactPrompt } from "@/interact/interactPrompt"
import { aimingStore } from "@/throwing/aimState"
import { buttonPlace } from "./buttonPlace"
import { carryingStore } from "./carrying"
import { AimIcon, CancelIcon, JumpIcon, ThrowIcon } from "./icons"
import { TouchButton } from "./TouchButton"
import { useTouchDevice } from "./touchDevice"
import { setTouchFeel } from "./touchFeel"
import { TouchStick } from "./TouchStick"
import { type TouchTuning, useTouchTuning } from "./useTouchTuning"

type Tuned = { tuning: TouchTuning; laidOut: boolean }

const PLACEHOLDER = "Grab"

const WHOLE_STAGE = "inset-0"

const PHONE_BESIDE_THE_PANEL =
  "bottom-4 left-[max(1rem,calc((100%-370px-844px)/2))] h-[390px] w-[844px] rounded-3xl border-2 border-dashed border-white/80"

export function TouchControls() {
  const touch = useTouchDevice()
  if (!touch && !IN_DEVELOPMENT) return null

  return (
    <Suspense fallback={null}>
      <TunedTouchControls touch={touch} />
    </Suspense>
  )
}

function TunedTouchControls({ touch }: { touch: boolean }) {
  const tuning = useTouchTuning()
  const laidOut = !touch && tuning.showOnComputer
  const panelOpen = usePanelOpen()
  const withFingers = useInputDevice() === "touch"

  useEffect(() => {
    setTouchFeel(tuning)
    setAimLinger(tuning.aimLingers)
  }, [tuning])

  useEffect(() => {
    if (!touch) return
    const keepFromPage = (event: Event) => event.preventDefault()
    window.addEventListener("contextmenu", keepFromPage)
    return () => window.removeEventListener("contextmenu", keepFromPage)
  }, [touch])

  if (panelOpen || !(laidOut || (touch && withFingers))) return null

  return (
    <div
      className={`pointer-events-none fixed z-20 ${laidOut ? PHONE_BESIDE_THE_PANEL : WHOLE_STAGE}`}
    >
      <TouchStick tuning={tuning} />
      <TouchButton
        label="Jump"
        place={buttonPlace(tuning, "jump")}
        onPress={() => pressTouchButton("jump")}
        onRelease={() => releaseTouchButton("jump")}
        onLose={() => releaseTouchButton("jump")}
      >
        <JumpIcon />
      </TouchButton>
      <InteractButton tuning={tuning} laidOut={laidOut} />
      <ThrowButtons tuning={tuning} laidOut={laidOut} />
    </div>
  )
}

function InteractButton({ tuning, laidOut }: Tuned) {
  const prompts = interactPrompt.use()
  const offered = prompts?.find(({ control }) => control === "interact")
  const does = laidOut ? PLACEHOLDER : offered?.does
  if (!does) return null

  return (
    <TouchButton
      label={does}
      tone="green"
      place={buttonPlace(tuning, "interact")}
      onPress={() => pressTouchButton("interact")}
      onRelease={() => releaseTouchButton("interact")}
      onLose={() => releaseTouchButton("interact")}
    />
  )
}

function ThrowButtons({ tuning, laidOut }: Tuned) {
  const carrying = carryingStore.use()
  const aiming = aimingStore.use()
  const [holding, setHolding] = useState(false)
  const cancel = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!carrying) stopTouchAim()
  }, [carrying])

  if (!carrying && !laidOut) return null

  const letGo = (event: PointerEvent<HTMLElement>) => {
    setHolding(false)
    if (isOver(event, cancel.current)) cancelTouchThrow()
    else releaseTouchButton("throw")
  }

  const drop = () => {
    setHolding(false)
    cancelTouchThrow()
  }

  return (
    <>
      <TouchButton
        label="Throw"
        place={buttonPlace(tuning, "throw")}
        onPress={() => {
          setHolding(true)
          pressTouchButton("throw")
        }}
        onRelease={letGo}
        onLose={drop}
      >
        <ThrowIcon />
      </TouchButton>
      {(holding || laidOut) && (
        <TouchButton
          ref={cancel}
          label="Cancel"
          place={buttonPlace(tuning, "cancel")}
          onPress={drop}
        >
          <CancelIcon />
        </TouchButton>
      )}
      {!holding && (
        <TouchButton
          label="Aim"
          place={buttonPlace(tuning, "aim")}
          onPress={toggleTouchAim}
          tone={aiming ? "gold" : "green"}
        >
          <AimIcon />
        </TouchButton>
      )}
    </>
  )
}

function isOver(event: PointerEvent<HTMLElement>, target: HTMLElement | null) {
  if (!target) return false
  const { left, right, top, bottom } = target.getBoundingClientRect()
  const { clientX, clientY } = event
  return clientX >= left && clientX <= right && clientY >= top && clientY <= bottom
}
