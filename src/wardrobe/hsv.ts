import { Color, MathUtils, SRGBColorSpace } from "three"

export type Hsv = { hue: number; saturation: number; brightness: number }

const DEGREES = 360

const SECTORS = 6

const RED_SECTOR = 5

const GREEN_SECTOR = 3

const BLUE_SECTOR = 1

const LEAST_SATURATION_TO_TURN = 0.35

const channels = { r: 0, g: 0, b: 0 }

const color = new Color()

export function hsvOf(hex: string): Hsv {
  const { r, g, b } = color.set(hex).getRGB(channels as Color, SRGBColorSpace)
  const brightness = Math.max(r, g, b)
  const spread = brightness - Math.min(r, g, b)
  return {
    hue: spread === 0 ? 0 : (hueSector(r, g, b, brightness, spread) * DEGREES) / SECTORS,
    saturation: brightness === 0 ? 0 : spread / brightness,
    brightness,
  }
}

export function hexOf({ hue, saturation, brightness }: Hsv) {
  const channel = (offset: number) => {
    const sector = (offset + (hue * SECTORS) / DEGREES) % SECTORS
    return brightness * (1 - saturation * MathUtils.clamp(Math.min(sector, 4 - sector), 0, 1))
  }
  color.setRGB(channel(RED_SECTOR), channel(GREEN_SECTOR), channel(BLUE_SECTOR), SRGBColorSpace)
  return `#${color.getHexString(SRGBColorSpace)}`
}

export function shiftColor(hex: string, hueStep: number, brightnessStep: number) {
  const { hue, saturation, brightness } = hsvOf(hex)
  return hexOf({
    hue: MathUtils.euclideanModulo(hue + hueStep, DEGREES),
    saturation: hueStep === 0 ? saturation : Math.max(saturation, LEAST_SATURATION_TO_TURN),
    brightness: MathUtils.clamp(brightness + brightnessStep, 0, 1),
  })
}

function hueSector(r: number, g: number, b: number, brightness: number, spread: number) {
  if (brightness === r) return ((g - b) / spread + SECTORS) % SECTORS
  if (brightness === g) return (b - r) / spread + 2
  return (r - g) / spread + 4
}
