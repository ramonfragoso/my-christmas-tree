import { clearOrbs, toggleOrb, useChosenOrb } from "@/orbs/orbPlacing"
import { ORB_KINDS, ORBS } from "@/orbs/orbs"
import { Button } from "./Button"

export function OrbsSubmenu() {
  const chosen = useChosenOrb()

  return (
    <div className="flex flex-col gap-1 space-y-2 px-2">
      {ORB_KINDS.map((kind) => (
        <Button
          key={kind}
          variant={chosen === kind ? "secondary" : "primary"}
          size="sm"
          onClick={() => toggleOrb(kind)}
          className="w-[200px]"
        >
          {chosen === kind ? "🟢 " : ""}
          {ORBS[kind].emoji} {ORBS[kind].label}
        </Button>
      ))}
      <Button variant="danger" size="sm" onClick={clearOrbs} className="w-[200px]">
        🗑️ Clear Spheres
      </Button>
      <p className="px-2 text-xs text-white opacity-75">
        {chosen
          ? `Click on the tree to place ${ORBS[chosen].label}!`
          : "Select an orb type to start placing"}
      </p>
    </div>
  )
}
