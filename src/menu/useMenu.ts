import { useState } from "react"

export type SubmenuId = "levels" | "spheres" | "star"

export function useMenu() {
  const [isCollapsed, setIsCollapsed] = useState(false)
  const [openSubmenu, setOpenSubmenu] = useState<SubmenuId | null>(null)

  return {
    isCollapsed,
    openSubmenu,
    collapse: () => setIsCollapsed(true),
    expand: () => setIsCollapsed(false),
    toggleSubmenu: (submenu: SubmenuId) =>
      setOpenSubmenu((open) => (open === submenu ? null : submenu)),
  }
}
