import { interactTo, type Prompts } from "@/interact/interactPrompt"

export const GRAB_PROMPT = interactTo("Grab")

export const PULL_DOWN_PROMPT = interactTo("Pull down")

export const CARRY_PROMPT: Prompts = [
  { control: "interact", does: "Release" },
  { control: "aim", does: "Aim" },
]

export const AIM_PROMPT: Prompts = [{ control: "throw", does: "Throw", detail: "hold for power" }]
