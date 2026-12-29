export const SURFACES = [
  { id: "wood", name: "Wood" },
  { id: "red-boards", name: "Red Boards" },
  { id: "green-scales", name: "Green Scales" },
  { id: "mat", name: "Mat" },
  { id: "padding", name: "Padding" },
  { id: "ceiling", name: "Ceiling" },
  { id: "pillar", name: "Pillar" },
  { id: "plaster", name: "Plaster" },
  { id: "panels", name: "Panels" },
  { id: "door-wood", name: "Door Wood" },
  { id: "gold", name: "Gold" },
  { id: "red-plastic", name: "Red Plastic" },
] as const

export type SurfaceId = (typeof SURFACES)[number]["id"]

export function isSurfaceId(value: unknown): value is SurfaceId {
  return SURFACES.some(({ id }) => id === value)
}
