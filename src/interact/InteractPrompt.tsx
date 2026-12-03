import { interactPrompt } from "./interactPrompt"

export function InteractPrompt() {
  const prompt = interactPrompt.use()
  if (!prompt) return null

  return (
    <div className="pointer-events-none fixed bottom-24 left-1/2 z-10 -translate-x-1/2 rounded-lg border-2 border-green-800 bg-black/70 px-4 py-2 whitespace-pre-line text-center text-lg font-bold text-white shadow-lg">
      {prompt}
    </div>
  )
}
