import { describe, expect, it } from "vitest"

import {
  defaultBoardFilterState,
  isFilterActive,
  mergeBoardFilterState,
  normalizeAircraftCodes
} from "../filterState"

describe("filterState", () => {
  it("normalizes aircraft type codes from strings", () => {
    expect(normalizeAircraftCodes("a320, b772  a320")).toEqual(["A320", "B772"])
  })

  it("merges unknown input with defaults", () => {
    expect(mergeBoardFilterState(null)).toEqual(defaultBoardFilterState)
  })

  it("normalizes and deduplicates persisted state values", () => {
    const merged = mergeBoardFilterState({
      enabled: true,
      aircraftTypes: ["a319", "A319", "b789"],
      haulMode: "long",
      hideUnknownsWhenFiltering: false,
      longHaulWidebodyOverrides: {
        long: ["a21n", "A21N"],
        short: ["b772"]
      }
    })

    expect(merged).toEqual({
      enabled: true,
      aircraftTypes: ["A319", "B789"],
      haulMode: "long",
      hideUnknownsWhenFiltering: false,
      longHaulWidebodyOverrides: {
        long: ["A21N"],
        short: ["B772"]
      }
    })
  })

  it("detects whether filtering is active", () => {
    expect(isFilterActive(defaultBoardFilterState)).toBe(false)
    expect(
      isFilterActive({ ...defaultBoardFilterState, aircraftTypes: ["A320"] })
    ).toBe(true)
    expect(
      isFilterActive({ ...defaultBoardFilterState, haulMode: "short" })
    ).toBe(true)
    expect(
      isFilterActive({
        ...defaultBoardFilterState,
        enabled: false,
        aircraftTypes: ["A320"]
      })
    ).toBe(false)
  })
})
