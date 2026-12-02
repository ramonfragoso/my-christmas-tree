const HEIGHT_BEFORE_MEASURED = 6.54

const GAP_ABOVE_TREE = 0.26

export const starSpot = { height: HEIGHT_BEFORE_MEASURED }

export function placeStarAbove(treeTop: number) {
  if (treeTop <= 0) return
  starSpot.height = treeTop + GAP_ABOVE_TREE
}
