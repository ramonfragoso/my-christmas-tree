import { useState } from "react"
import { useTouchDevice } from "@/touch/touchDevice"

export type SubmenuId = "spheres" | "star"

export function useMenu() {
  const collapsedAtFirst = useTouchDevice()
  const [collapsed, setCollapsed] = useState<boolean | null>(null)
  const [openSubmenu, setOpenSubmenu] = useState<SubmenuId | null>(null)

  return {
    isCollapsed: collapsed ?? collapsedAtFirst,
    openSubmenu,
    collapse: () => setCollapsed(true),
    expand: () => setCollapsed(false),
    toggleSubmenu: (submenu: SubmenuId) =>
      setOpenSubmenu((open) => (open === submenu ? null : submenu)),
  }
}
