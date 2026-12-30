const TIME_BYTES = 6

const BYTE = 256

const VERSION_BYTE = 6

const VERSION_7 = 0x70

const LOW_NIBBLE = 0x0f

const VARIANT_BYTE = 8

const RFC_VARIANT = 0x80

const VARIANT_VALUE_BITS = 0x3f

const HEX = 16

const DASH_BEFORE_BYTES = [4, 6, 8, 10]

export function timedUuid(milliseconds = Date.now()) {
  const bytes = crypto.getRandomValues(new Uint8Array(HEX))
  let time = milliseconds
  for (let index = TIME_BYTES - 1; index >= 0; index--) {
    bytes[index] = time % BYTE
    time = Math.floor(time / BYTE)
  }
  bytes[VERSION_BYTE] = VERSION_7 | (bytes[VERSION_BYTE] & LOW_NIBBLE)
  bytes[VARIANT_BYTE] = RFC_VARIANT | (bytes[VARIANT_BYTE] & VARIANT_VALUE_BITS)
  return [...bytes]
    .map(
      (byte, index) =>
        (DASH_BEFORE_BYTES.includes(index) ? "-" : "") + byte.toString(HEX).padStart(2, "0"),
    )
    .join("")
}
