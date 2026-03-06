import type { FlightInfo } from "./airportJsonIndex"
import { isWidebody, normalizeAircraftCode } from "./airportJsonIndex"
import type { BoardFilterStateV1 } from "./filterState"
import { isFilterActive } from "./filterState"

export const shouldHideFlightRow = (opts: {
  state: BoardFilterStateV1
  info?: FlightInfo
  fallbackAircraftCode?: string | null
  allowedAircraftTypesSet?: Set<string>
}): boolean => {
  const { state, info, fallbackAircraftCode, allowedAircraftTypesSet } = opts

  if (!isFilterActive(state)) return false

  const aircraftCode =
    normalizeAircraftCode(info?.aircraftCode) ??
    normalizeAircraftCode(fallbackAircraftCode)

  const filteringByType = state.aircraftTypes.length > 0
  const filteringByHaul = state.haulMode !== "any"

  if (
    (filteringByType || filteringByHaul) &&
    !aircraftCode &&
    state.hideUnknownsWhenFiltering
  ) {
    return true
  }

  if (filteringByType && aircraftCode) {
    const allowed = allowedAircraftTypesSet ?? new Set(state.aircraftTypes)
    if (!allowed.has(aircraftCode)) return true
  }

  if (filteringByHaul) {
    const haul =
      info?.haulClass ??
      (aircraftCode
        ? isWidebody(aircraftCode, state.longHaulWidebodyOverrides)
          ? "long"
          : "short"
        : null)

    if (!haul && state.hideUnknownsWhenFiltering) return true
    if (state.haulMode === "long" && haul !== "long") return true
    if (state.haulMode === "short" && haul !== "short") return true
  }

  return false
}
