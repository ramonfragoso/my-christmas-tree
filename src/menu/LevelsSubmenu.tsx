import { addLevel, FEWEST_LEVELS, removeLevel, useLevelCount } from "@/tree/levelCount"
import { Button } from "./Button"

export function LevelsSubmenu() {
  const levels = useLevelCount()

  return (
    <div className="space-y-2 px-2">
      <div className="flex items-center gap-2">
        <Button
          variant="secondary"
          size="sm"
          onClick={removeLevel}
          disabled={levels <= FEWEST_LEVELS}
          className="flex-1"
        >
          − Decrease
        </Button>
        <div className="flex min-w-[3rem] items-center justify-center rounded-lg border-2 border-green-800 bg-green-600 px-3 py-1.5 text-center text-sm font-bold text-white shadow-lg">
          {levels}
        </div>
        <Button variant="secondary" size="sm" onClick={addLevel} className="flex-1">
          + Increase
        </Button>
      </div>
    </div>
  )
}
