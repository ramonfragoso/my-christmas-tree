import { useEffect } from "react"

export function ReleasePlayer({ onRelease }: { onRelease: () => void }) {
  useEffect(() => onRelease(), [onRelease])
  return null
}
