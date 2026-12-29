import { useMarquee } from "./marquee"

export function MarqueeBox() {
  const marquee = useMarquee()
  if (!marquee) return null
  const { left, top, right, bottom } = marquee.area

  return (
    <div
      className="tactical tactical-marquee z-50"
      style={{
        left,
        top,
        width: right - left,
        height: bottom - top,
      }}
    >
      <span className="absolute bottom-full left-0 mb-1 bg-black/70 px-1 font-semibold text-[var(--tactical-amber)]">
        {String(marquee.caught.length).padStart(2, "0")}
      </span>
    </div>
  )
}
