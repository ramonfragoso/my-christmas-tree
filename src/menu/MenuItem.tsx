import type { ReactNode } from "react"

type MenuItemProps = {
  label: string
  icon?: ReactNode
  onClick: () => void
  isActive?: boolean
  hasSubmenu?: boolean
  isSubmenuOpen?: boolean
}

const ITEM_STYLE =
  "w-[200px] text-left px-4 py-3 rounded-lg transition-all duration-200 font-bold text-white border-2 transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl flex items-center justify-between gap-2"

const ACTIVE_STYLE = "bg-green-600 border-green-800"

const IDLE_STYLE = "bg-red-600 border-red-800 hover:bg-red-700"

export function MenuItem({
  label,
  icon,
  onClick,
  isActive = false,
  hasSubmenu = false,
  isSubmenuOpen = false,
}: MenuItemProps) {
  return (
    <button onClick={onClick} className={`${ITEM_STYLE} ${isActive ? ACTIVE_STYLE : IDLE_STYLE}`}>
      <div className="flex items-center gap-2">
        {icon && <span className="text-xl">{icon}</span>}
        <span>{label}</span>
      </div>
      {hasSubmenu && (
        <span className={`transition-transform duration-200 ${isSubmenuOpen ? "rotate-90" : ""}`}>
          ▶
        </span>
      )}
    </button>
  )
}
