import { useAimed } from "./editorAim"
import { useLift } from "./lift"
import { useEditorDevice, useFastFlight, useHoldProgress } from "./padState"

const RING_RADIUS = 14

const RING_SIZE = 36

const RING_STROKE = 3

const RING_LENGTH = 2 * Math.PI * RING_RADIUS

export function EditorCrosshair() {
  const device = useEditorDevice()
  const lift = useLift()
  const aimed = useAimed()
  const fast = useFastFlight()
  const progress = useHoldProgress()
  if (device === "keyboard" && !lift) return null
  const onSomething = lift !== null || aimed !== null

  return (
    <div className="tactical pointer-events-none fixed top-1/2 left-1/2 z-30 -translate-x-1/2 -translate-y-1/2">
      <div
        className="h-2.5 w-2.5 rounded-full border-2 bg-black/40"
        style={{ borderColor: onSomething ? "var(--tactical-amber)" : "white" }}
      />
      {progress && (
        <>
          <svg
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 -rotate-90"
            width={RING_SIZE}
            height={RING_SIZE}
          >
            <circle
              cx={RING_SIZE / 2}
              cy={RING_SIZE / 2}
              r={RING_RADIUS}
              fill="none"
              stroke="var(--tactical-red)"
              strokeWidth={RING_STROKE}
              strokeDasharray={`${progress.share * RING_LENGTH} ${RING_LENGTH}`}
            />
          </svg>
          <span className="absolute top-6 left-1/2 -translate-x-1/2 text-[11px] whitespace-nowrap text-white">
            {progress.does}
          </span>
        </>
      )}
      {fast && (
        <span className="tactical-log absolute -top-1 left-5 border border-[var(--tactical-green)] bg-black/60 px-1 text-[11px] font-semibold">
          Fast
        </span>
      )}
    </div>
  )
}
