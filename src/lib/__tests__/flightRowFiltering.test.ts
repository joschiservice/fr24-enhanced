import { describe, expect, it } from "vitest"

import { defaultBoardFilterState } from "../filterState"
import { shouldHideFlightRow } from "../flightRowFiltering"

describe("flightRowFiltering", () => {
  it("does not hide rows when filtering is inactive", () => {
    expect(
      shouldHideFlightRow({
        state: defaultBoardFilterState,
        info: { aircraftCode: "A320", aircraftText: "A320", haulClass: "short" }
      })
    ).toBe(false)
  })

  it("hides unknown rows when filtering by type and hideUnknowns is enabled", () => {
    expect(
      shouldHideFlightRow({
        state: {
          ...defaultBoardFilterState,
          aircraftTypes: ["A320"],
          hideUnknownsWhenFiltering: true
        },
        info: { aircraftCode: null, aircraftText: null, haulClass: null }
      })
    ).toBe(true)
  })

  it("keeps unknown rows when hideUnknowns is disabled", () => {
    expect(
      shouldHideFlightRow({
        state: {
          ...defaultBoardFilterState,
          aircraftTypes: ["A320"],
          hideUnknownsWhenFiltering: false
        },
        info: { aircraftCode: null, aircraftText: null, haulClass: null }
      })
    ).toBe(false)
  })

  it("uses precomputed allowed type set", () => {
    const state = {
      ...defaultBoardFilterState,
      aircraftTypes: ["A320", "B772"]
    }

    expect(
      shouldHideFlightRow({
        state,
        allowedAircraftTypesSet: new Set(["A320", "B772"]),
        info: { aircraftCode: "A320", aircraftText: "A320", haulClass: "short" }
      })
    ).toBe(false)

    expect(
      shouldHideFlightRow({
        state,
        allowedAircraftTypesSet: new Set(["A320", "B772"]),
        info: { aircraftCode: "E190", aircraftText: "E190", haulClass: "short" }
      })
    ).toBe(true)
  })

  it("applies haul mode checks from fallback aircraft code", () => {
    expect(
      shouldHideFlightRow({
        state: { ...defaultBoardFilterState, haulMode: "long" },
        info: { aircraftCode: null, aircraftText: null, haulClass: null },
        fallbackAircraftCode: "a320"
      })
    ).toBe(true)

    expect(
      shouldHideFlightRow({
        state: { ...defaultBoardFilterState, haulMode: "long" },
        info: { aircraftCode: null, aircraftText: null, haulClass: null },
        fallbackAircraftCode: "b772"
      })
    ).toBe(false)
  })
})
