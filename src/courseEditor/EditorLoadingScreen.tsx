import type { ReactNode } from "react"
import type { SceneAsset } from "@/loading/downloads"
import { useLoadingProgress } from "@/loading/useLoadingProgress"

type EditorLoadingScreenProps = { assets: readonly SceneAsset[]; children: ReactNode }

export function EditorLoadingScreen({ assets, children }: EditorLoadingScreenProps) {
  const { screen, percent, ready } = useLoadingProgress(assets)

  return (
    <div
      ref={screen}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90"
    >
      <div className="w-full max-w-md px-8">
        {ready ? (
          children
        ) : (
          <div role="progressbar" aria-label="Loading">
            <h2 className="mb-2 text-center text-2xl font-bold text-white">Loading</h2>
            <p ref={percent} className="mb-4 text-center text-lg text-white/80">
              0%
            </p>
            <div className="h-4 w-full overflow-hidden rounded-full bg-gray-700 shadow-inner">
              <div className="h-full w-[calc(var(--loaded,0)*100%)] rounded-full bg-gradient-to-r from-green-500 to-emerald-400 shadow-lg" />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
