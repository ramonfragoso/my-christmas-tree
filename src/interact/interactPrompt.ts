import type { Control } from "@/controls/controls"
import { valueStore } from "@/events/valueStore"

export type Prompt = { control?: Control; does: string; detail?: string }

export type Prompts = readonly Prompt[]

export const interactPrompt = valueStore<Prompts | null>(null)

export function interactTo(does: string): Prompts {
  return [{ control: "interact", does }]
}
