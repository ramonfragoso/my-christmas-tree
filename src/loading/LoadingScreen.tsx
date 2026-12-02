import { Button } from "@/menu/Button"
import type { SceneAsset } from "./downloads"
import { useLoadingScreen } from "./useLoadingScreen"

export function LoadingScreen({ assets }: { assets: readonly SceneAsset[] }) {
  const { percent, fill, ready, dismissed, dismiss } = useLoadingScreen(assets)

  if (dismissed) return null

  return (
    <div className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-black/90 opacity-100 transition-opacity duration-500">
      <div className="w-full max-w-md px-8">
        {ready ? (
          <div className="animate-fade-in flex flex-col items-center gap-6">
            <div className="text-center">
              <h2 className="mb-2 text-3xl font-bold text-white">Ready to Customize!</h2>
            </div>
            <Button variant="primary" size="lg" onClick={dismiss} className="min-w-[200px]">
              Customize Tree
            </Button>
          </div>
        ) : (
          <div role="progressbar" aria-label="Loading">
            <div className="mb-4">
              <h2 className="mb-2 text-center text-2xl font-bold text-white">Loading</h2>
              <p ref={percent} className="text-center text-lg text-white/80">
                0%
              </p>
            </div>
            <div className="h-4 w-full overflow-hidden rounded-full bg-gray-700 shadow-inner">
              <div
                ref={fill}
                className="h-full w-0 rounded-full bg-gradient-to-r from-green-500 to-emerald-400 shadow-lg transition-all duration-300 ease-out"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
