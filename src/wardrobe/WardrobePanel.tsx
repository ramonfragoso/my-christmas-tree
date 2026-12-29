import { type PointerEvent, type RefObject, useEffect, useLayoutEffect, useRef } from "react"
import { IN_DEVELOPMENT } from "@/debug/development"
import { usePanelControls } from "@/input/usePanelControls"
import { Button } from "@/menu/Button"
import { onStageTurn, pointOnStage, type StagePoint, stageSize } from "@/touch/stage"
import { useTouchDevice } from "@/touch/touchDevice"
import { type Appearance, changeAppearance, useAppearance } from "./appearance"
import { colorlessHairNote } from "./choices"
import { ColorPicker } from "./ColorPicker"
import {
  cancelInWardrobe,
  chooseItem,
  closeWardrobe,
  confirmInWardrobe,
  FALLBACK_COLOR,
  moveInWardrobe,
  type PanelItem,
  type PanelSection,
  sectionsOf,
  showWardrobeTab,
  stepTab,
  usePickingColor,
  useWardrobeFocus,
  useWardrobeImages,
  useWardrobeOpen,
  useWardrobeTab,
  WARDROBE_TABS,
} from "./wardrobePanel"
import { keepClearOfPanel, turnWithDrag } from "./wardrobeShot"

const CONTROLS = {
  move: moveInWardrobe,
  confirm: confirmInWardrobe,
  cancel: cancelInWardrobe,
  turnPage: stepTab,
}

const AT_THE_EDGE = "mr-[calc(min(1rem,2cqh)+var(--safe-right,0px))]"

const BESIDE_LEVA = IN_DEVELOPMENT ? "mr-[388px]" : AT_THE_EDGE

const UNDER_LEVA = "z-30"

const OVER_LEVA = "z-[60]"

const FOCUSED = "outline-2 outline-offset-2 outline-white"

export function WardrobePanel() {
  return useWardrobeOpen() ? <OpenWardrobe /> : null
}

function OpenWardrobe() {
  const worn = useAppearance()
  const tab = useWardrobeTab()
  const focus = useWardrobeFocus()
  const touch = useTouchDevice()
  const panel = useRef<HTMLDivElement>(null!)
  const turning = useTurningByDrag()
  usePanelControls(CONTROLS)
  usePlayerBeside(panel, touch)
  useFocusInView(panel)

  return (
    <div className={`fixed inset-0 flex justify-end ${touch ? OVER_LEVA : UNDER_LEVA}`}>
      <div
        role="presentation"
        className="flex-1 cursor-grab touch-none active:cursor-grabbing"
        {...turning}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label="Wardrobe"
        className={`m-[min(1rem,2cqh)] flex w-[26rem] max-w-[calc(100cqw-2rem)] flex-col rounded-2xl border-2 border-green-800 bg-black/80 shadow-xl ${touch ? AT_THE_EDGE : BESIDE_LEVA}`}
      >
        <div role="tablist" className="flex gap-1 p-3 pb-0">
          {WARDROBE_TABS.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              role="tab"
              tabIndex={-1}
              aria-selected={id === tab}
              className={`flex-1 rounded-lg px-2 py-2 font-bold text-white transition-colors ${
                id === tab ? "bg-red-600" : "bg-white/10 hover:bg-white/20"
              } ${id === tab && focus.section < 0 ? FOCUSED : ""}`}
              onClick={() => showWardrobeTab(id)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="flex-1 space-y-4 overflow-y-auto p-4">
          {sectionsOf(tab, worn).map((section, index) => (
            <Section
              key={`${tab} ${index}`}
              section={section}
              index={index}
              worn={worn}
              focused={focus.section === index ? focus.item : null}
            />
          ))}
          {tab === "hair" && (
            <p className="text-sm text-white/70">{colorlessHairNote(worn.hair)}</p>
          )}
        </div>
        <div className="flex items-center justify-between gap-3 border-t border-white/15 p-3">
          <span className="text-xs text-white/60">Drag beside the panel to turn around</span>
          <Button variant="secondary" size="md" tabIndex={-1} onClick={closeWardrobe}>
            Done
          </Button>
        </div>
      </div>
    </div>
  )
}

type SectionProps = {
  section: PanelSection
  index: number
  worn: Appearance
  focused: number | null
}

function Section({ section, index, worn, focused }: SectionProps) {
  const [first] = section.items
  if (first.picks) return <CustomColor item={first} index={index} focused={focused !== null} />

  return (
    <section>
      {section.title && <h3 className="mb-2 text-sm font-bold text-white/70">{section.title}</h3>}
      <div
        className="grid gap-2"
        style={{ gridTemplateColumns: `repeat(${section.columns}, minmax(0, 1fr))` }}
      >
        {section.items.map((item, place) => {
          const Item = item.hex ? Swatch : Tile
          return (
            <Item
              key={item.key}
              item={item}
              worn={item.worn(worn)}
              focused={place === focused}
              onChoose={() => chooseItem(index, place)}
            />
          )
        })}
      </div>
    </section>
  )
}

type ItemProps = {
  item: PanelItem
  worn: boolean
  focused: boolean
  onChoose: () => void
}

function Tile({ item, worn, focused, onChoose }: ItemProps) {
  const image = useWardrobeImages()[item.picture ?? ""]

  return (
    <button
      type="button"
      tabIndex={-1}
      aria-pressed={worn}
      data-focused={focused}
      className={`overflow-hidden rounded-xl border-4 bg-stone-900 text-left transition-colors ${
        worn ? "border-red-500" : "border-transparent hover:border-white/40"
      } ${focused ? FOCUSED : ""}`}
      onClick={onChoose}
    >
      <span
        className="block aspect-square bg-cover bg-center"
        style={image ? { backgroundImage: `url(${image})` } : undefined}
      />
      <span className="block px-1 py-1 text-center text-[11px] leading-tight font-semibold text-white">
        {item.name}
      </span>
    </button>
  )
}

function Swatch({ item, worn, focused, onChoose }: ItemProps) {
  return (
    <button
      type="button"
      tabIndex={-1}
      title={item.name}
      aria-label={item.name}
      aria-pressed={worn}
      data-focused={focused}
      className={`aspect-square rounded-full border-2 transition-transform hover:scale-110 ${
        worn ? "scale-110 border-white" : "border-white/25"
      } ${focused ? FOCUSED : ""}`}
      style={{ backgroundColor: item.hex }}
      onClick={onChoose}
    />
  )
}

type CustomColorProps = { item: PanelItem; index: number; focused: boolean }

function CustomColor({ item, index, focused }: CustomColorProps) {
  const field = item.picks!
  const hex = useAppearance()[field] ?? FALLBACK_COLOR
  const picking = usePickingColor()

  return (
    <section data-focused={focused}>
      <button
        type="button"
        tabIndex={-1}
        aria-expanded={picking}
        className={`flex w-full items-center gap-2 rounded-lg bg-white/10 px-3 py-2 font-semibold text-white hover:bg-white/20 ${
          focused ? FOCUSED : ""
        }`}
        onClick={() => chooseItem(index, 0)}
      >
        <span
          className="h-5 w-5 rounded-full border-2 border-white/60"
          style={{ backgroundColor: hex }}
        />
        {item.name}
        <span className="ml-auto text-white/60">{picking ? "▴" : "▾"}</span>
      </button>
      {picking && (
        <ColorPicker hex={hex} onPick={(picked) => changeAppearance({ [field]: picked })} />
      )}
    </section>
  )
}

function useFocusInView(panel: RefObject<HTMLDivElement>) {
  const focus = useWardrobeFocus()
  const picking = usePickingColor()

  useEffect(() => {
    panel.current.querySelector("[data-focused=true]")?.scrollIntoView({ block: "nearest" })
  }, [panel, focus, picking])
}

function usePlayerBeside(panel: RefObject<HTMLDivElement>, touch: boolean) {
  useLayoutEffect(() => {
    const measure = () => keepClearOfPanel(stageSize().width - panel.current.offsetLeft)
    measure()
    const stopWatchingTurns = onStageTurn(measure)
    window.addEventListener("resize", measure)
    return () => {
      stopWatchingTurns()
      window.removeEventListener("resize", measure)
    }
  }, [panel, touch])
}

function useTurningByDrag() {
  const finger = useRef<{ pointer: number; at: StagePoint } | null>(null)

  function letGo(event: PointerEvent) {
    if (finger.current?.pointer === event.pointerId) finger.current = null
  }

  return {
    onPointerDown(event: PointerEvent) {
      if (finger.current) return
      event.currentTarget.setPointerCapture(event.pointerId)
      finger.current = { pointer: event.pointerId, at: pointOnStage(event) }
    },
    onPointerMove(event: PointerEvent) {
      if (finger.current?.pointer !== event.pointerId) return
      const at = pointOnStage(event)
      turnWithDrag(at.x - finger.current.at.x)
      finger.current.at = at
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
  }
}
