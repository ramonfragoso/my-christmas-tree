import { useStarWipeShut } from "./starWipe"
import "./starWipe.css"

export function StarWipe() {
  const shut = useStarWipeShut()

  return (
    <div className="star-wipe" data-shut={shut} aria-hidden>
      <div className="star-wipe-gold" />
      <div className="star-wipe-red" />
    </div>
  )
}
