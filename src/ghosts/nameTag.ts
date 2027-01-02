import { CanvasTexture, Sprite, SRGBColorSpace } from "three"
import { SpriteNodeMaterial } from "three/webgpu"

const LETTER_PIXELS = 88

const MARGIN = 26

const OUTLINE = 16

const INK = "#35101a"

const SNOW = "#fffaf1"

const TITLE_FONT = "--font-title"

export function createNameTag(name: string) {
  const canvas = document.createElement("canvas")
  const context = canvas.getContext("2d")!
  const family = getComputedStyle(document.documentElement).getPropertyValue(TITLE_FONT)
  const font = `${LETTER_PIXELS}px ${family || "sans-serif"}`
  context.font = font
  canvas.width = Math.ceil(context.measureText(name).width) + MARGIN * 2
  canvas.height = LETTER_PIXELS + MARGIN * 2
  context.font = font
  context.textAlign = "center"
  context.textBaseline = "middle"
  context.lineJoin = "round"
  context.lineWidth = OUTLINE
  context.strokeStyle = INK
  context.fillStyle = SNOW
  context.strokeText(name, canvas.width / 2, canvas.height / 2)
  context.fillText(name, canvas.width / 2, canvas.height / 2)
  const texture = new CanvasTexture(canvas)
  texture.colorSpace = SRGBColorSpace
  const material = new SpriteNodeMaterial({ map: texture, transparent: true, depthWrite: false })
  const sprite = new Sprite(material as unknown as Sprite["material"])
  const aspect = canvas.width / canvas.height

  return {
    sprite,
    show(height: number, opacity: number) {
      sprite.scale.set(height * aspect, height, 1)
      material.opacity = opacity
      sprite.visible = opacity > 0
    },
    dispose() {
      texture.dispose()
      material.dispose()
    },
  }
}
