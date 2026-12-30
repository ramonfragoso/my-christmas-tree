import { useEffect } from "react"
import { appearance } from "@/wardrobe/appearance"
import { inputDevice } from "@/input/inputDevice"
import { loadedShare, loadingFinished } from "@/loading/loading"
import { placedOrbList } from "@/orbs/orbPlacing"
import { chosenStarKind } from "@/stars/stars"
import { isInstalled, isTouchDevice } from "@/touch/touchDevice"
import type { JournalProperties } from "./journalEntries"
import { sendBeforeLeaving, track } from "./journal"
import { secondsSince } from "./measures"
import { playProperties } from "./playRecord"

const PAGE_OPENED = 0

const PERCENT = 100

const DIRECT = "$direct"

const CAMPAIGN_TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term"]

const pageview = { tracked: false, left: false }

export function usePageTracking() {
  useEffect(() => {
    if (!pageview.tracked) {
      pageview.tracked = true
      track("$pageview", arrival())
    }
    const stopLoading = loadingFinished.listen(() =>
      track("loading_finished", { seconds: secondsSince(PAGE_OPENED) }),
    )
    const leave = () => {
      if (!pageview.left) track("$pageleave", departure())
      pageview.left = true
      sendBeforeLeaving()
    }
    const hide = () => {
      if (document.visibilityState === "hidden") sendBeforeLeaving()
    }
    window.addEventListener("pagehide", leave)
    document.addEventListener("visibilitychange", hide)
    return () => {
      stopLoading()
      window.removeEventListener("pagehide", leave)
      document.removeEventListener("visibilitychange", hide)
    }
  }, [])
}

function arrival(): JournalProperties {
  const tags = new URLSearchParams(window.location.search)
  const campaign = CAMPAIGN_TAGS.flatMap((tag) => {
    const value = tags.get(tag)
    return value ? [[tag, value]] : []
  })
  return {
    ...Object.fromEntries(campaign),
    $referrer: document.referrer || DIRECT,
    $referring_domain: document.referrer ? new URL(document.referrer).host : DIRECT,
    touch: isTouchDevice(),
    installed: isInstalled(),
  }
}

function departure(): JournalProperties {
  const { hair, outfit, shoes, expression } = appearance()
  return {
    ...playProperties(),
    $prev_pageview_pathname: window.location.pathname,
    $prev_pageview_duration: secondsSince(PAGE_OPENED),
    loadedPercent: Math.round(loadedShare() * PERCENT),
    touch: isTouchDevice(),
    inputDevice: inputDevice.current,
    star: chosenStarKind(),
    orbsPlaced: placedOrbList().length,
    hair,
    outfit,
    shoes,
    expression,
  }
}
