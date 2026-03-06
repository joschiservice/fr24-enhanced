import { useEffect, useState } from "react"

import type { BoardFilterStateV1 } from "~src/lib/filterState"
import { normalizeAircraftCodes } from "~src/lib/filterState"

import { popupStyles } from "../styles"

export const WidebodyOverridesSection = (props: {
  filterState: BoardFilterStateV1
  save: (next: BoardFilterStateV1) => Promise<void>
}) => {
  const { filterState, save } = props

  const [manualLong, setManualLong] = useState("")
  const [manualShort, setManualShort] = useState("")

  useEffect(() => {
    setManualLong(filterState.longHaulWidebodyOverrides?.long?.join(",") ?? "")
    setManualShort(
      filterState.longHaulWidebodyOverrides?.short?.join(",") ?? ""
    )
  }, [filterState.longHaulWidebodyOverrides])

  return (
    <details style={{ marginTop: 12 }}>
      <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 700 }}>
        Widebody overrides (advanced)
      </summary>

      <div style={{ ...popupStyles.subtle, marginTop: 6 }}>
        These lists override the built-in widebody set. Use comma-separated
        aircraft codes.
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <label style={{ flex: 1 }}>
          <div style={popupStyles.labelTitle}>Force long (widebody)</div>
          <input
            value={manualLong}
            onChange={(e) => setManualLong(e.target.value)}
            placeholder="e.g., A21N"
            style={popupStyles.input}
          />
        </label>

        <label style={{ flex: 1 }}>
          <div style={popupStyles.labelTitle}>Force short (non-widebody)</div>
          <input
            value={manualShort}
            onChange={(e) => setManualShort(e.target.value)}
            placeholder="e.g., B772"
            style={popupStyles.input}
          />
        </label>
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
        <button
          type="button"
          onClick={() => {
            void save({
              ...filterState,
              longHaulWidebodyOverrides: {
                long: normalizeAircraftCodes(manualLong),
                short: normalizeAircraftCodes(manualShort)
              }
            })
          }}
          style={popupStyles.button}>
          Apply overrides
        </button>

        <button
          type="button"
          onClick={() => {
            setManualLong("")
            setManualShort("")
            void save({
              ...filterState,
              longHaulWidebodyOverrides: { long: [], short: [] }
            })
          }}
          style={popupStyles.button}>
          Clear overrides
        </button>
      </div>
    </details>
  )
}
