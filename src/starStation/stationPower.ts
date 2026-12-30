import { uniform } from "three/tsl"

const LIGHTS_UP_IN = 0.6

export const stationPower = { on: false, light: uniform(0), clock: uniform(0) }

export function setStationsOn(on: boolean) {
  stationPower.on = on
}

export function advanceStationPower(seconds: number) {
  const step = seconds / LIGHTS_UP_IN
  const { light, clock } = stationPower
  light.value = Math.min(Math.max(light.value + (stationPower.on ? step : -step), 0), 1)
  clock.value += seconds
}
