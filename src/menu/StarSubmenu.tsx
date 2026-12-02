import { STAR_KINDS, STARS, toggleStar, useChosenStar } from "@/stars/stars"
import { Button } from "./Button"

export function StarSubmenu() {
  const chosen = useChosenStar()

  return (
    <div className="flex flex-col gap-1 space-y-2 px-2">
      {STAR_KINDS.map((kind) => (
        <Button
          key={kind}
          variant={chosen === kind ? "secondary" : "primary"}
          size="sm"
          onClick={() => toggleStar(kind)}
          className="w-[200px]"
        >
          {chosen === kind ? "⭐" : "☆"} {STARS[kind].label}
        </Button>
      ))}
    </div>
  )
}
