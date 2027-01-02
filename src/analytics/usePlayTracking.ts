import { useEffect } from "react"
import { grabbedThing } from "@/carry/carriedThing"
import { roundBegan, roundLeft } from "@/gameFlow/roundEvents"
import { fellPastLimit, grabbedLedge, jumped } from "@/player/playerMoments"
import { spits } from "@/plungerMachine/machineSpits"
import { attemptFinished } from "@/timeTrial/attempt"
import { throwStarted } from "@/throwing/aimState"
import { isTouchDevice } from "@/touch/touchDevice"
import { targetsHit } from "@/triggers/targetHits"
import { triggerFired } from "@/triggers/triggerFired"
import { listenToAppearance } from "@/wardrobe/appearance"
import { firmFooting } from "./firmFooting"
import { MILLISECONDS, rounded } from "./measures"
import { playRecord, playStarted, startPlayRecord, trackPlay } from "./playRecord"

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
      roundBegan.listen(startPlayRecord),
      roundLeft.listen((leftBy) => trackPlay("play_ended", { leftBy })),
      jumped.listen(() => {
        count("jumps")
        firstTime("jump")
      }),
      throwStarted.listen(() => {
        count("throws")
        firstTime("throw")
      }),
      attemptFinished.listen(({ timeMs, offline }) =>
        trackPlay("attempt_finished", { trialSeconds: rounded(timeMs / MILLISECONDS), offline }),
      ),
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
      triggerFired.listen(({ when, then }) =>
        trackPlay("trigger_fired", { targets: when.group, action: then.action, moved: then.group }),
      ),
    ]
    return () => stops.forEach((stop) => stop())
  }, [])
}
