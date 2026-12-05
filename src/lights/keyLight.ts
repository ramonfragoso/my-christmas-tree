import { MathUtils, Vector3 } from "three"

export const keyLight = { towardLight: new Vector3(0, 1, 0) }

export function towardKeyLight(target: Vector3, azimuthDegrees: number, elevationDegrees: number) {
  const azimuth = MathUtils.degToRad(azimuthDegrees)
  const elevation = MathUtils.degToRad(elevationDegrees)
  return target.set(
    Math.sin(azimuth) * Math.cos(elevation),
    Math.sin(elevation),
    Math.cos(azimuth) * Math.cos(elevation),
  )
}
