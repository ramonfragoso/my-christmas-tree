const HOLDER_TOP_BEFORE_MEASURED = 43.5

export const starSpot = {
  holderTop: HOLDER_TOP_BEFORE_MEASURED,
  height: HOLDER_TOP_BEFORE_MEASURED,
}

export function placeStarHolder(top: number) {
  if (top > 0) starSpot.holderTop = top
}
