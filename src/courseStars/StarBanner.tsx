import { useEffect, useState } from "react"
import { playInterfaceSound } from "@/ui/interfaceSounds"
import { Snowfall } from "@/ui/Snowfall"
import { StarIcon } from "@/ui/StarIcon"
import { hideStarBanner, type StarBannerContent, useStarBanner } from "./starShow"
import "@/ui/ui.css"
import "./courseStars.css"

const TICKS_AFTER = 550

const STAYS_FOR = 2600

const STAYS_FOR_THE_LAST = 3400

export function StarBanner() {
  const banner = useStarBanner()
  const [content, setContent] = useState<StarBannerContent | null>(banner)
  const [ticked, setTicked] = useState(false)

  if (banner && banner !== content) {
    setContent(banner)
    setTicked(false)
  }

  useEffect(() => {
    if (!banner) return
    const last = banner.found === banner.total
    const ticking = window.setTimeout(() => {
      setTicked(true)
      playInterfaceSound("uiStarCount")
    }, TICKS_AFTER)
    const hiding = window.setTimeout(hideStarBanner, last ? STAYS_FOR_THE_LAST : STAYS_FOR)
    return () => {
      window.clearTimeout(ticking)
      window.clearTimeout(hiding)
    }
  }, [banner])

  const { found, total } = content ?? { found: 0, total: 0 }

  return (
    <div className="ui star-banner" data-shown={banner !== null} role="status">
      <div className="coat fluffy star-banner-coat">
        <div className="star-banner-snow">
          <Snowfall />
        </div>
        <p className="star-banner-count" data-ticked={ticked}>
          <StarIcon />
          <span className="star-banner-found">{ticked ? found : Math.max(found - 1, 0)}</span>
          <span>/{total}</span>
        </p>
        <p className="star-banner-note">
          {found === total ? "All Stars found!" : "You found a Star!"}
        </p>
      </div>
    </div>
  )
}
