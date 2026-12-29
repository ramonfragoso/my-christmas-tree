import type { Piece } from "@/courses/course"
import { SURFACES } from "@/surfaces/surfaceNames"
import { turnSurface, wearSurface } from "./pieceEditing"
import { useSurfaceTileImages } from "./surfaceTiles"
import { TacticalButton } from "./TacticalButton"
import { PanelSection } from "./TacticalPanel"

const CHOICES = [{ id: undefined, name: "None" }, ...SURFACES]

const MIXED = "Mixed"

export function SurfacePicker({ pieces }: { pieces: readonly Piece[] }) {
  const images = useSurfaceTileImages()
  const worn = pieces[0].surface
  const alike = pieces.every(({ surface }) => surface === worn)
  const shown = CHOICES.find(({ id }) => id === worn)
  const dressed = pieces.filter(({ surface }) => surface)

  return (
    <PanelSection title={`Surface · ${alike ? shown?.name : MIXED}`}>
      <div className="grid grid-cols-5 gap-1">
        {CHOICES.map(({ id, name }) => (
          <button
            key={name}
            type="button"
            title={name}
            aria-label={name}
            aria-pressed={alike && id === worn}
            className="tactical-tile"
            data-active={alike && id === worn}
            style={id && images[id] ? { backgroundImage: `url(${images[id]})` } : undefined}
            onClick={() => wearSurface(id)}
          />
        ))}
      </div>
      <TacticalButton
        active={dressed.length > 0 && dressed.every(({ surfaceTurned }) => surfaceTurned)}
        disabled={dressed.length === 0}
        onClick={turnSurface}
      >
        Turn pattern 90°
      </TacticalButton>
    </PanelSection>
  )
}
