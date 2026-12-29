import { usePanelOpen } from "@/input/openPanel"
import { Button } from "./Button"
import { MenuItem } from "./MenuItem"
import { OrbsSubmenu } from "./OrbsSubmenu"
import { StarSubmenu } from "./StarSubmenu"
import { Submenu } from "./Submenu"
import { type SubmenuId, useMenu } from "./useMenu"

const MENU_ITEMS: { id: SubmenuId; label: string; icon: string }[] = [
  { id: "spheres", label: "Spheres", icon: "🔴" },
  { id: "star", label: "Star", icon: "⭐" },
]

const HIDE_ICON = "👁️"

const MOBILE_BUTTON_STYLE =
  "w-12 h-12 rounded-lg transition-all duration-200 font-bold text-white border-2 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center justify-center text-2xl"

const ACTIVE_STYLE = "bg-green-600 border-green-800"

const IDLE_STYLE = "bg-red-600 border-red-800 hover:bg-red-700"

export function Menu() {
  const { isCollapsed, openSubmenu, collapse, expand, toggleSubmenu } = useMenu()
  const panelOpen = usePanelOpen()
  if (panelOpen) return null

  return (
    <>
      <div
        className={`fixed top-[calc(1rem+var(--safe-top,0px))] left-[calc(1rem+var(--safe-left,0px))] z-50 transition-all duration-300 ${isCollapsed ? "scale-100 opacity-100" : "pointer-events-none scale-0 opacity-0"}`}
      >
        <Button
          variant="primary"
          size="lg"
          onClick={expand}
          className="flex h-14 w-14 items-center justify-center rounded-full p-0 text-2xl shadow-2xl"
        >
          ☰
        </Button>
      </div>

      <div
        className={`fixed top-0 left-0 z-50 hidden h-full w-full max-w-[max(33cqw,16rem)] pl-[var(--safe-left,0px)] transition-all duration-300 ease-in-out select-none @3xl:flex ${isCollapsed ? "pointer-events-none -translate-x-full opacity-0" : "translate-x-0 opacity-100"}`}
      >
        <div className="w-full overflow-y-auto p-4">
          <div className="space-y-2">
            {MENU_ITEMS.map((item) => (
              <div key={item.id}>
                <MenuItem
                  label={item.label}
                  icon={item.icon}
                  onClick={() => toggleSubmenu(item.id)}
                  isActive={openSubmenu === item.id}
                  hasSubmenu
                  isSubmenuOpen={openSubmenu === item.id}
                />
                <Submenu isOpen={openSubmenu === item.id}>
                  <SubmenuContent id={item.id} />
                </Submenu>
              </div>
            ))}
            <MenuItem label="Hide Controls" icon={HIDE_ICON} onClick={collapse} />
          </div>
        </div>
      </div>

      <div
        className={`fixed right-0 bottom-0 left-0 z-50 p-4 transition-all duration-300 ease-in-out @3xl:hidden ${isCollapsed ? "pointer-events-none translate-y-full opacity-0" : "translate-y-0 opacity-100"}`}
      >
        <div className="absolute right-0 bottom-full left-0 mb-2 px-4">
          {MENU_ITEMS.map((item) => (
            <div key={item.id} className="flex justify-center">
              <Submenu isOpen={openSubmenu === item.id} className="w-full max-w-sm origin-bottom">
                <SubmenuContent id={item.id} />
              </Submenu>
            </div>
          ))}
        </div>
        <div className="flex items-center justify-center gap-2">
          {MENU_ITEMS.map((item) => (
            <button
              key={item.id}
              onClick={() => toggleSubmenu(item.id)}
              className={`${MOBILE_BUTTON_STYLE} ${openSubmenu === item.id ? ACTIVE_STYLE : IDLE_STYLE}`}
            >
              {item.icon}
            </button>
          ))}
          <button onClick={collapse} className={`${MOBILE_BUTTON_STYLE} ${IDLE_STYLE}`}>
            {HIDE_ICON}
          </button>
        </div>
      </div>
    </>
  )
}

function SubmenuContent({ id }: { id: SubmenuId }) {
  if (id === "spheres") return <OrbsSubmenu />
  return <StarSubmenu />
}
