import { isRecord } from "~src/shared/typeGuards"

export type HaulClass = "short" | "long"

export type WidebodyOverrides = {
  long?: string[]
  short?: string[]
}

export type FlightInfo = {
  aircraftCode: string | null
  aircraftText: string | null
  haulClass: HaulClass | null
}

type OverrideSets = {
  long: Set<string>
  short: Set<string>
}

const getPath = (root: unknown, path: string[]): unknown => {
  let cur: any = root
  for (const key of path) {
    if (!isRecord(cur) && !Array.isArray(cur)) return null
    cur = cur?.[key]
  }
  return cur
}

export const WIDEBODY_CODES = new Set<string>([
  // Airbus
  "A30B",
  "A310",
  "A332",
  "A333",
  "A338",
  "A339",
  "A342",
  "A343",
  "A345",
  "A346",
  "A359",
  "A35K",
  "A388",
  // Boeing - Variant 1
  "B742",
  "B743",
  "B744",
  "B748",
  "B762",
  "B763",
  "B764",
  "B772",
  "B773",
  "B77L",
  "B77W",
  "B788",
  "B789",
  "B78X",
  // Boeing - Variant 2
  "742",
  "743",
  "744",
  "748",
  "762",
  "763",
  "764",
  "772",
  "773",
  "77L",
  "77W",
  "788",
  "789",
  "78X",
  // Other classic widebody
  "DC10",
  "MD11",
  "L101",
  "IL96"
])

export const normalizeAircraftCode = (value: unknown): string | null => {
  const code = String(value ?? "")
    .trim()
    .toUpperCase()
  return code.length > 0 ? code : null
}

const EMPTY_OVERRIDE_SETS: OverrideSets = {
  long: new Set<string>(),
  short: new Set<string>()
}

const overrideSetsCache = new WeakMap<WidebodyOverrides, OverrideSets>()

const getOverrideSets = (
  overrides?: WidebodyOverrides | null
): OverrideSets => {
  if (!overrides) return EMPTY_OVERRIDE_SETS

  const cached = overrideSetsCache.get(overrides)
  if (cached) return cached

  const next: OverrideSets = {
    long: new Set(
      (overrides.long || [])
        .map((code) => normalizeAircraftCode(code))
        .filter((code): code is string => Boolean(code))
    ),
    short: new Set(
      (overrides.short || [])
        .map((code) => normalizeAircraftCode(code))
        .filter((code): code is string => Boolean(code))
    )
  }

  overrideSetsCache.set(overrides, next)
  return next
}

export const isWidebody = (
  code: string,
  overrides?: WidebodyOverrides | null
): boolean => {
  const normalized = normalizeAircraftCode(code)
  if (!normalized) return false

  const overrideSets = getOverrideSets(overrides)
  if (overrideSets.long.has(normalized)) return true
  if (overrideSets.short.has(normalized)) return false

  return WIDEBODY_CODES.has(normalized)
}

export const buildFlightIndexFromAirportJson = (
  body: unknown,
  overrides?: WidebodyOverrides | null
): { index: Map<string, FlightInfo>; availableTypes: Set<string> } => {
  let parsed: unknown = body
  if (typeof body === "string") {
    try {
      parsed = JSON.parse(body)
    } catch {
      parsed = null
    }
  }

  const index = new Map<string, FlightInfo>()
  const availableTypes = new Set<string>()

  const arrivals =
    (getPath(parsed, [
      "result",
      "response",
      "airport",
      "pluginData",
      "schedule",
      "arrivals",
      "data"
    ]) as any[]) ?? []
  const departures =
    (getPath(parsed, [
      "result",
      "response",
      "airport",
      "pluginData",
      "schedule",
      "departures",
      "data"
    ]) as any[]) ?? []

  const all = []
  if (Array.isArray(arrivals)) all.push(...arrivals)
  if (Array.isArray(departures)) all.push(...departures)

  for (const item of all) {
    const flight = isRecord(item) ? (item as any).flight : null
    if (!isRecord(flight)) continue

    const row = (flight as any)?.identification?.row
    const rowId =
      typeof row === "number" || typeof row === "string" ? String(row) : null
    if (!rowId) continue

    const aircraftModel = (flight as any)?.aircraft?.model
    const aircraftCode = normalizeAircraftCode(aircraftModel?.code)
    const aircraftText =
      typeof aircraftModel?.text === "string" ? aircraftModel.text : null

    let haulClass: HaulClass | null = null
    if (aircraftCode) {
      haulClass = isWidebody(aircraftCode, overrides) ? "long" : "short"
      availableTypes.add(aircraftCode)
    }

    index.set(rowId, { aircraftCode, aircraftText, haulClass })
  }

  return { index, availableTypes }
}
