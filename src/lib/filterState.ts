import { isRecord } from "~src/shared/typeGuards"

export type HaulMode = "any" | "short" | "long"

export type BoardFilterStateV1 = {
  enabled: boolean
  aircraftTypes: string[]
  haulMode: HaulMode
  hideUnknownsWhenFiltering: boolean
  longHaulWidebodyOverrides?: {
    long?: string[]
    short?: string[]
  }
}

export const BOARD_FILTER_STORAGE_KEY = "fr24Enhanced:boardFilter:v1"

export const defaultBoardFilterState: BoardFilterStateV1 = {
  enabled: true,
  aircraftTypes: [],
  haulMode: "any",
  hideUnknownsWhenFiltering: true,
  longHaulWidebodyOverrides: {
    long: [],
    short: []
  }
}

export const normalizeAircraftCodes = (
  input: string | string[] | null | undefined
): string[] => {
  const parts: string[] =
    typeof input === "string"
      ? input.split(/[,\s]+/g)
      : Array.isArray(input)
        ? input
        : []

  const normalized = parts
    .map((p) =>
      String(p || "")
        .trim()
        .toUpperCase()
    )
    .filter(Boolean)

  return Array.from(new Set(normalized))
}

const normalizeHaulMode = (value: unknown): HaulMode => {
  if (value === "any" || value === "short" || value === "long") return value
  return defaultBoardFilterState.haulMode
}

const normalizeBoolean = (value: unknown, fallback: boolean): boolean =>
  typeof value === "boolean" ? value : fallback

export const mergeBoardFilterState = (raw: unknown): BoardFilterStateV1 => {
  if (!isRecord(raw)) return { ...defaultBoardFilterState }

  const overridesRaw = isRecord(raw.longHaulWidebodyOverrides)
    ? raw.longHaulWidebodyOverrides
    : {}

  const merged: BoardFilterStateV1 = {
    enabled: normalizeBoolean(raw.enabled, defaultBoardFilterState.enabled),
    aircraftTypes: normalizeAircraftCodes(raw.aircraftTypes as any),
    haulMode: normalizeHaulMode(raw.haulMode),
    hideUnknownsWhenFiltering: normalizeBoolean(
      raw.hideUnknownsWhenFiltering,
      defaultBoardFilterState.hideUnknownsWhenFiltering
    ),
    longHaulWidebodyOverrides: {
      long: normalizeAircraftCodes((overridesRaw as any).long),
      short: normalizeAircraftCodes((overridesRaw as any).short)
    }
  }

  return merged
}

export const isFilterActive = (state: BoardFilterStateV1): boolean =>
  state.enabled === true &&
  (state.aircraftTypes.length > 0 || state.haulMode !== "any")
