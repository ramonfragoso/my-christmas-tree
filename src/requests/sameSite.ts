export function isFromThisSite(request: Request) {
  const origin = request.headers.get("origin")
  return origin !== null && URL.canParse(origin) && new URL(origin).host === hostOf(request)
}

function hostOf(request: Request) {
  return request.headers.get("x-forwarded-host") ?? request.headers.get("host")
}
