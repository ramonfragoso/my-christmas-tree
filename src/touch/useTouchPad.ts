import { useFrame } from "@react-three/fiber"
import { useEffect } from "react"
import { carried } from "@/carry/carriedThing"
import { inputDevice } from "@/input/inputDevice"
import { advanceTouchPad } from "@/input/touchPad"
import { grabbedLedge } from "@/player/playerMoments"
import { READ_TOUCH_PRIORITY } from "@/world/physicsSettings"
import { buzz, FIRM_BUZZ } from "./buzz"
import { carryingStore } from "./carrying"

export function useTouchPad() {
  useEffect(() => {
    inputDevice.current = "touch"
    return grabbedLedge.listen(() => buzz(FIRM_BUZZ))
  }, [])

  useFrame((_, delta) => {
    advanceTouchPad(delta)
    carryingStore.set(carried.thing !== null)
  }, READ_TOUCH_PRIORITY)
}
