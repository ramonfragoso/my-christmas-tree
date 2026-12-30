import { userAgent } from "next/server"

const PLACE_HEADERS = {
  country: "x-vercel-ip-country",
  region: "x-vercel-ip-country-region",
  city: "x-vercel-ip-city",
  timeZone: "x-vercel-ip-timezone",
}

const DEVICE_TYPES: Record<string, string> = { mobile: "Mobile", tablet: "Tablet" }

const DESKTOP = "Desktop"

const countryNames = new Intl.DisplayNames(["en"], { type: "region" })

export function isBot(request: Request) {
  return userAgent(request).isBot || /headless/i.test(request.headers.get("user-agent") ?? "")
}

export function visitorDetails(request: Request) {
  return { ...deviceOf(request), ...placeOf(request.headers) }
}

function deviceOf(request: Request) {
  const { ua, browser, os, device } = userAgent(request)
  return {
    $raw_user_agent: ua,
    $browser: browser.name,
    $browser_version: browser.major && Number(browser.major),
    $os: os.name,
    $os_version: os.version,
    $device: device.model,
    $device_type: DEVICE_TYPES[device.type ?? ""] ?? DESKTOP,
    $browser_language: request.headers.get("accept-language")?.split(",")[0],
  }
}

function placeOf(headers: Headers) {
  const country = headers.get(PLACE_HEADERS.country)
  if (!country) return {}
  return {
    $geoip_country_code: country,
    $geoip_country_name: countryName(country),
    $geoip_subdivision_1_code: headers.get(PLACE_HEADERS.region),
    $geoip_city_name: decoded(headers.get(PLACE_HEADERS.city)),
    $geoip_time_zone: headers.get(PLACE_HEADERS.timeZone),
  }
}

function countryName(code: string) {
  try {
    return countryNames.of(code)
  } catch {
    return code
  }
}

function decoded(city: string | null) {
  try {
    return city && decodeURIComponent(city)
  } catch {
    return city
  }
}
