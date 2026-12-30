import type { Course } from "@/courses/course"
import { PanelSection, TacticalPanel } from "./TacticalPanel"

export function StarsNote({ course: { props } }: { course: Course }) {
  const stars = props.filter(({ kind }) => kind === "star").length
  const hasStation = props.some(({ kind }) => kind === "star-station")
  if (stars === 0 && !hasStation) return null

  return (
    <TacticalPanel className="w-full">
      <PanelSection title={`Stars · ${stars}`}>
        {stars > 0 && !hasStation && (
          <p className="text-[var(--tactical-red)]">
            Add a Star Station, or the Player cannot choose a Star.
          </p>
        )}
        {stars === 0 && (
          <p className="text-[var(--tactical-red)]">
            The Star Station stays off until the Course has Stars.
          </p>
        )}
        {stars > 0 && hasStation && (
          <p className="text-white/40">Collecting all of them switches on the Star Station.</p>
        )}
      </PanelSection>
    </TacticalPanel>
  )
}
