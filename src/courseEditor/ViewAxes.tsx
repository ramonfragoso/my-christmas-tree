import { isSameView, leaveAxisView, lookAlongAxis, showAxisView, useAxisView } from "./axisView"
import { TacticalButton } from "./TacticalButton"
import { TacticalPanel } from "./TacticalPanel"
import { AXIS_DOTS, type AxisDot, useViewAxes, VIEW_AXES_SIZE } from "./useViewAxes"

const CENTER = VIEW_AXES_SIZE / 2

const SHOWN_RING = "0 0 0 2px white"

const VIEW_KEYS = { x: "4", y: "5", z: "6" }

export function ViewAxes() {
  const shown = useAxisView()
  const { dots, lines } = useViewAxes()

  return (
    <TacticalPanel className="flex flex-col items-center gap-1">
      <div className="relative" style={{ width: VIEW_AXES_SIZE, height: VIEW_AXES_SIZE }}>
        <svg className="absolute inset-0" width={VIEW_AXES_SIZE} height={VIEW_AXES_SIZE}>
          {AXIS_DOTS.filter(isPositive).map((dot, index) => (
            <line
              key={dot.label}
              ref={(line) => {
                lines.current[index] = line
              }}
              x1={CENTER}
              y1={CENTER}
              x2={CENTER}
              y2={CENTER}
              stroke={dot.color}
              strokeWidth={2}
            />
          ))}
        </svg>
        {AXIS_DOTS.map((dot, index) => (
          <button
            key={dot.label}
            ref={(button) => {
              dots.current[index] = button
            }}
            title={`Look along ${dot.label} (${keyFor(dot)})`}
            className="absolute flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white hover:brightness-125"
            style={{
              left: CENTER,
              top: CENTER,
              background: isPositive(dot) ? dot.color : `${dot.color}66`,
              border: `2px solid ${dot.color}`,
              boxShadow: isSameView(dot.view, shown) ? SHOWN_RING : undefined,
            }}
            onClick={() => chooseView(dot)}
          >
            {dot.label}
          </button>
        ))}
      </div>
      <TacticalButton
        className="w-full"
        shortcut="7"
        disabled={!shown}
        onClick={leaveAxisView}
        title="Back to the Fly Camera (7)"
      >
        {shown ? `${shownLabel(shown.axis, shown.sign)} · Perspective` : "Perspective"}
      </TacticalButton>
    </TacticalPanel>
  )
}

function chooseView(dot: AxisDot) {
  if (isPositive(dot)) lookAlongAxis(dot.view.axis)
  else showAxisView(dot.view)
}

function isPositive(dot: AxisDot) {
  return dot.view.sign === 1
}

function keyFor(dot: AxisDot) {
  const key = VIEW_KEYS[dot.view.axis]
  return isPositive(dot) ? key : `${key} twice`
}

function shownLabel(axis: string, sign: number) {
  return `${sign < 0 ? "-" : ""}${axis.toUpperCase()}`
}
