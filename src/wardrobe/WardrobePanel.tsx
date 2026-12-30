import { type PointerEvent, type RefObject, useEffect, useLayoutEffect, useRef } from "react"
import { IN_DEVELOPMENT } from "@/debug/development"
import { isPointing } from "@/input/useFollowedInput"
import { usePanelControls } from "@/input/usePanelControls"
import { onStageTurn, pointOnStage, type StagePoint, stageSize } from "@/touch/stage"
import { useTouchDevice } from "@/touch/touchDevice"
import { CandyButton } from "@/ui/CandyButton"
import { CoatPanel } from "@/ui/CoatPanel"
import { Hints } from "@/ui/Hints"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { useInputDevice } from "@/input/inputDevice"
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
import "./wardrobePanel.css"

const CONTROLS = {
  move: moveInWardrobe,
  confirm() {
    playInterfaceSound("uiPress")
    confirmInWardrobe()
  },
  cancel() {
    playInterfaceSound("uiBack")
    cancelInWardrobe()
  },
  turnPage: stepTab,
}

const AT_THE_EDGE = "mr-[calc(1rem+var(--safe-right,0px))]"

const BESIDE_LEVA = IN_DEVELOPMENT ? "mr-[388px]" : AT_THE_EDGE

const UNDER_LEVA = "z-30"

const OVER_LEVA = "z-[60]"

const FOCUSED = "is-focused"

const HINTS = [{ controls: ["pageLeft", "pageRight"], does: "Tab" }] as const

const TURN_HINTS = [{ controls: ["look"], does: "Turn around" }] as const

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
  useSoundOfFocus()

  return (
    <div className={`fixed inset-0 flex justify-end ${touch ? OVER_LEVA : UNDER_LEVA}`}>
      <div
        role="presentation"
        className="flex-1 cursor-grab touch-none active:cursor-grabbing"
        {...turning}
      />
      <CoatPanel
        ref={panel}
        title="Wardrobe"
        className={`wardrobe-panel ${touch ? AT_THE_EDGE : BESIDE_LEVA}`}
      >
        <div role="tablist" className="tabs">
          {WARDROBE_TABS.map(({ id, name }) => (
            <button
              key={id}
              type="button"
              role="tab"
              tabIndex={-1}
              aria-selected={id === tab}
              className={`tab ${id === tab && focus.section < 0 ? FOCUSED : ""}`}
              data-sound="uiPress"
              onClick={() => showWardrobeTab(id)}
            >
              {name}
            </button>
          ))}
        </div>
        <div className="scrolls wardrobe-page">
          {sectionsOf(tab, worn).map((section, index) => (
            <Section
              key={`${tab} ${index}`}
              section={section}
              index={index}
              worn={worn}
              focused={focus.section === index ? focus.item : null}
            />
          ))}
          {tab === "hair" && <p className="wardrobe-note">{colorlessHairNote(worn.hair)}</p>}
        </div>
        <div className="wardrobe-foot">
          <div>
            <TurningHint />
            <Hints hints={HINTS} />
          </div>
          <CandyButton tone="green" tabIndex={-1} sound="uiConfirm" onClick={closeWardrobe}>
            Done
          </CandyButton>
        </div>
      </CoatPanel>
    </div>
  )
}

function TurningHint() {
  const device = useInputDevice()
  if (device === "touch" || device === "keyboard") {
    return <p className="wardrobe-note">Drag beside this panel to turn around</p>
  }
  return <Hints hints={TURN_HINTS} />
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
      {section.title && <h3 className="wardrobe-heading">{section.title}</h3>}
      <div
        className={first.hex ? "swatches" : "wardrobe-tiles"}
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
      className={`tile ${focused ? FOCUSED : ""}`}
      data-sound="uiPress"
      onClick={onChoose}
    >
      <span
        className="block aspect-square bg-cover bg-center"
        style={image ? { backgroundImage: `url(${image})` } : undefined}
      />
      <span className="tile-name">{item.name}</span>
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
      className={`swatch ${focused ? FOCUSED : ""}`}
      data-sound="uiPress"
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
        className={`row row-switch ${focused ? FOCUSED : ""}`}
        data-sound="uiPress"
        onClick={() => chooseItem(index, 0)}
      >
        <span className="custom-color" style={{ backgroundColor: hex }} />
        <span className="row-name">{item.name}</span>
        <span className="ml-auto">{picking ? "▴" : "▾"}</span>
      </button>
      {picking && (
        <ColorPicker hex={hex} onPick={(picked) => changeAppearance({ [field]: picked })} />
      )}
    </section>
  )
}

function useSoundOfFocus() {
  const focus = useWardrobeFocus()
  const tab = useWardrobeTab()
  const last = useRef({ focus, tab })

  useEffect(() => {
    if (last.current.focus !== focus || last.current.tab !== tab) {
      if (!isPointing()) playInterfaceSound("uiHover")
    }
    last.current = { focus, tab }
  }, [focus, tab])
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
