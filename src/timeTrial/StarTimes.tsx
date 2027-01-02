import { useStarImages } from "@/starStation/starPanel"
import { STAR_NAMES, type StarKind } from "@/stars/starKinds"
import { StarIcon } from "@/ui/StarIcon"
import type { Splits } from "./attempt"
import { useTrialStars } from "./trialStars"
import { formatTime, NO_TIME_YET } from "./trialTime"

export function StarTimes({ splits, className }: { splits: Splits; className: string }) {
  const stars = useTrialStars()

  return (
    <ul className={`star-times ${className}`}>
      {stars.map(({ id, kind }) => (
        <li key={id} data-reached={id in splits}>
          <StarPicture kind={kind} />
          <span className="trial-digits">
            {id in splits ? formatTime(splits[id]) : NO_TIME_YET}
          </span>
        </li>
      ))}
    </ul>
  )
}

function StarPicture({ kind }: { kind: StarKind }) {
  const image = useStarImages()[kind]

  return (
    <span className="star-times-picture" role="img" aria-label={STAR_NAMES[kind]}>
      {image ? <span style={{ backgroundImage: `url(${image})` }} /> : <StarIcon />}
    </span>
  )
}
