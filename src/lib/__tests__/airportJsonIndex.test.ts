import { describe, expect, it } from "vitest"

import {
  buildFlightIndexFromAirportJson,
  isWidebody
} from "../airportJsonIndex"

describe("airportJsonIndex", () => {
  it("parses arrivals/departures and indexes aircraft info", () => {
    const body = {
      result: {
        response: {
          airport: {
            pluginData: {
              schedule: {
                arrivals: {
                  data: [
                    {
                      flight: {
                        identification: { row: 123 },
                        aircraft: {
                          model: { code: "b772", text: "Boeing 777" }
                        }
                      }
                    }
                  ]
                },
                departures: {
                  data: [
                    {
                      flight: {
                        identification: { row: "dep-1" },
                        aircraft: {
                          model: { code: "A320", text: "Airbus A320" }
                        }
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      }
    }

    const { index, availableTypes } = buildFlightIndexFromAirportJson(body)

    expect(index.size).toBe(2)
    expect(index.get("123")).toEqual({
      aircraftCode: "B772",
      aircraftText: "Boeing 777",
      haulClass: "long"
    })
    expect(index.get("dep-1")).toEqual({
      aircraftCode: "A320",
      aircraftText: "Airbus A320",
      haulClass: "short"
    })

    expect(Array.from(availableTypes).sort()).toEqual(["A320", "B772"])
  })

  it("accepts JSON strings as input body", () => {
    const asString = JSON.stringify({
      result: {
        response: {
          airport: {
            pluginData: {
              schedule: {
                arrivals: {
                  data: [
                    {
                      flight: {
                        identification: { row: "x" },
                        aircraft: { model: { code: "A359", text: "A350-900" } }
                      }
                    }
                  ]
                }
              }
            }
          }
        }
      }
    })

    const { index } = buildFlightIndexFromAirportJson(asString)
    expect(index.get("x")?.haulClass).toBe("long")
  })

  it("applies override precedence in widebody classification", () => {
    expect(isWidebody("A320")).toBe(false)
    expect(isWidebody("A320", { long: ["a320"] })).toBe(true)
    expect(isWidebody("B772", { short: ["b772"] })).toBe(false)
  })
})
