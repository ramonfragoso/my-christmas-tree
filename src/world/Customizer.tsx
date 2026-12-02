"use client"

import dynamic from "next/dynamic"
import type { SceneAsset } from "@/loading/downloads"
import { LoadingScreen } from "@/loading/LoadingScreen"
import { Menu } from "@/menu/Menu"

const World = dynamic(() => import("./World").then((loaded) => loaded.World), { ssr: false })

export function Customizer({ assets }: { assets: readonly SceneAsset[] }) {
  return (
    <div className="h-screen w-full">
      <LoadingScreen assets={assets} />
      <Menu />
      <World />
    </div>
  )
}
