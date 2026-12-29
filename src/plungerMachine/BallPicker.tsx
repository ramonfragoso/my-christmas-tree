import { usePanelControls } from "@/input/usePanelControls"
import { Button } from "@/menu/Button"
import { BALL_KIND_NAMES, BALL_KINDS } from "@/plungers/ballKinds"
import {
  closeBallPicker,
  highlightBall,
  moveHighlight,
  selectBall,
  useBallImages,
  useBallPickerOpen,
  useHighlightedBall,
} from "./ballPicker"

const CONTROLS = {
  move: moveHighlight,
  confirm: selectBall,
  cancel: closeBallPicker,
}

export function BallPicker() {
  return useBallPickerOpen() ? <OpenBallPicker /> : null
}

function OpenBallPicker() {
  const highlighted = useHighlightedBall()
  const images = useBallImages()
  usePanelControls(CONTROLS)

  return (
    <div className="fixed inset-0 z-30 flex items-center justify-center bg-black/40 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Choose a Ball"
        className="relative rounded-2xl border-2 border-green-800 bg-black/80 p-6 pt-14 shadow-xl"
      >
        <button
          type="button"
          tabIndex={-1}
          aria-label="Close"
          className="absolute top-3 right-3 h-9 w-9 rounded-lg text-xl leading-none font-bold text-white hover:bg-white/15"
          onClick={closeBallPicker}
        >
          ✕
        </button>
        <div className="flex flex-wrap justify-center gap-3">
          {BALL_KINDS.map((kind) => (
            <button
              key={kind}
              type="button"
              tabIndex={-1}
              aria-label={BALL_KIND_NAMES[kind]}
              aria-pressed={kind === highlighted}
              className={`size-[min(8rem,15cqw)] rounded-xl border-4 bg-stone-900 bg-cover transition-transform ${
                kind === highlighted
                  ? "scale-105 border-white"
                  : "border-transparent opacity-75 hover:opacity-100"
              }`}
              style={images[kind] ? { backgroundImage: `url(${images[kind]})` } : undefined}
              onClick={() => highlightBall(kind)}
            />
          ))}
        </div>
        <div className="mt-6 flex justify-center">
          <Button variant="secondary" size="lg" tabIndex={-1} onClick={selectBall}>
            Select
          </Button>
        </div>
      </div>
    </div>
  )
}
