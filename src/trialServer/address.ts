import { createHash, createHmac } from "node:crypto"

const PURPOSE = "trial address"

const NO_ADDRESS = "unknown"

export function addressMark(request: Request) {
  const address =
    request.headers.get("x-real-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0].trim() ??
    NO_ADDRESS
  return createHmac("sha256", addressKey()).update(address).digest("hex")
}

function addressKey() {
  return createHash("sha256")
    .update(`${PURPOSE}:${process.env.NEON_CONNECTION_STRING ?? ""}`)
    .digest()
}
