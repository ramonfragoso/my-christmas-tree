export const LONGEST_NAME = 10

const ALLOWED = /^[\p{L}\p{M}\p{N} .,'!?&_-]+$/u

const HAS_A_LETTER_OR_NUMBER = /[\p{L}\p{N}]/u

const NOT_ALLOWED = /[^\p{L}\p{M}\p{N} .,'!?&_-]/gu

const SPACES = /\s+/g

export function cleanName(value: unknown) {
  if (typeof value !== "string") return null
  const name = value.normalize("NFC").replace(SPACES, " ").trim()
  const fits = [...name].length <= LONGEST_NAME
  return fits && ALLOWED.test(name) && HAS_A_LETTER_OR_NUMBER.test(name) ? name : null
}

export function typedName(value: string) {
  const kept = value.normalize("NFC").replace(NOT_ALLOWED, "").replace(SPACES, " ").trimStart()
  return [...kept].slice(0, LONGEST_NAME).join("")
}
