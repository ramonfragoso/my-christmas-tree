import { useMemo } from "react"
import { usePropLooks } from "@/props/usePropLooks"
import { rememberLookHalves } from "./itemBoxes"

export function useLookHalves() {
  const looks = usePropLooks()

  useMemo(
    () =>
      rememberLookHalves(
        Object.fromEntries(Object.entries(looks).map(([look, { half }]) => [look, half])),
      ),
    [looks],
  )
}
