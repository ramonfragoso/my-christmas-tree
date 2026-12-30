import { useEffect } from "react"
import { grabbedThing } from "@/carry/carriedThing"
import { listenToPlacedOrbs, placedOrbList } from "@/orbs/orbPlacing"
import { fellPastLimit, grabbedLedge, jumped } from "@/player/playerMoments"
import { spits } from "@/plungerMachine/machineSpits"
import { listenToStar } from "@/stars/stars"
import { throwStarted } from "@/throwing/aimState"
import { isTouchDevice } from "@/touch/touchDevice"
import { targetsHit } from "@/triggers/targetHits"
import { triggerFired } from "@/triggers/triggerFired"
import { listenToAppearance } from "@/wardrobe/appearance"
import { firmFooting } from "./firmFooting"
import { rounded } from "./measures"
import { playRecord, playStarted, trackPlay } from "./playRecord"

export function usePlayTracking() {
  useEffect(() => {
    const done = new Set<string>()

    function firstTime(action: string) {
      if (!playRecord() || done.has(action)) return
      done.add(action)
      trackPlay("first_action", { action })
    }

    function count(what: "falls" | "jumps" | "throws") {
      const record = playRecord()
      if (record) record[what] += 1
    }

    const stops = [
      playStarted.listen(() => trackPlay("play_started", { touch: isTouchDevice() })),
      jumped.listen(() => {
        count("jumps")
        firstTime("jump")
      }),
      throwStarted.listen(() => {
        count("throws")
        firstTime("throw")
      }),
      fellPastLimit.listen(() => {
        count("falls")
        const { x, y, z } = firmFooting
        trackPlay("player_fell", { fromX: rounded(x), fromY: rounded(y), fromZ: rounded(z) })
      }),
      grabbedLedge.listen(() => firstTime("grab_ledge")),
      grabbedThing.listen(() => firstTime("grab_thing")),
      targetsHit.listen(() => firstTime("hit_target")),
      spits.listen(() => firstTime("use_plunger_machine")),
      listenToAppearance(() => firstTime("change_clothes")),
      listenToStar(() => firstTime("choose_star")),
      listenToPlacedOrbs(() => placedOrbList().length > 0 && firstTime("place_orb")),
      triggerFired.listen(({ when, then }) =>
        trackPlay("trigger_fired", { targets: when.group, action: then.action, moved: then.group }),
      ),
    ]
    return () => stops.forEach((stop) => stop())
  }, [])
}
