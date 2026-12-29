import { useGridSnap, useProximitySnap } from "./editorMode"
import { settingRowsOf } from "./itemSettings"
import { useLift } from "./lift"
import { useSettingsOpen, useSettingsRow } from "./padState"
import { TacticalPanel } from "./TacticalPanel"

export function ItemSettings() {
  const open = useSettingsOpen()
  const lift = useLift()
  const focused = useSettingsRow()
  const nearby = useProximitySnap()
  const grid = useGridSnap()
  if (!open || !lift) return null
  const rows = settingRowsOf(lift, { grid, nearby })

  return (
    <div className="tactical pointer-events-none fixed top-1/2 left-1/2 z-40 ml-10 -translate-y-1/2">
      <TacticalPanel className="flex w-64 flex-col gap-1">
        <h2 className="tactical-heading">Settings</h2>
        {rows.map(({ name, choices, chosen }, index) => (
          <div
            key={name}
            className="tactical-button"
            data-active={index === Math.min(focused, rows.length - 1)}
          >
            <span>{name}</span>
            <span>‹ {choices[chosen] ?? choices[0]} ›</span>
          </div>
        ))}
      </TacticalPanel>
    </div>
  )
}
