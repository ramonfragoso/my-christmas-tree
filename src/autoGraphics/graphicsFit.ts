import type { FrameCost } from "./graphicsLevels"

const MOST_FRAMES = 16

const LEAST_FRAMES = 4

const LONGEST_MILLISECONDS = 4000

const SETTLING_SHARE = 1 / 3

let measured: FrameCost[] | null = null

export function startFit() {
  measured = []
}

export function endFit() {
  measured = null
}

export function isFitting() {
  return measured !== null
}

export function typicalCostWith(cost: FrameCost): FrameCost | null {
  if (!measured) return null
  measured.push(cost)
  if (!isEnough(measured)) return null
  const settled = measured.slice(Math.floor(measured.length * SETTLING_SHARE))
  return {
    processor: median(settled.map(({ processor }) => processor)),
    graphicsCard: median(settled.map(({ graphicsCard }) => graphicsCard)),
  }
}

function isEnough(costs: FrameCost[]) {
  if (costs.length >= MOST_FRAMES) return true
  const spent = costs.reduce((sum, cost) => sum + cost.processor + cost.graphicsCard, 0)
  return costs.length >= LEAST_FRAMES && spent >= LONGEST_MILLISECONDS
}

function median(values: number[]) {
  return values.sort((a, b) => a - b)[values.length >> 1]
}
