import { useCallback, useMemo, useState } from "react"

import type { BoardFilterStateV1 } from "~src/lib/filterState"
import { normalizeAircraftCodes } from "~src/lib/filterState"

import { popupStyles } from "../styles"

export const AircraftTypesSection = (props: {
  filterState: BoardFilterStateV1
  availableTypes: string[]
  save: (next: BoardFilterStateV1) => Promise<void>
}) => {
  const { filterState, availableTypes, save } = props

  const selectedTypeCount = filterState.aircraftTypes.length
  const [manualAdd, setManualAdd] = useState("")

  const toggleAircraftType = useCallback(
    (code: string) => {
      const upper = String(code || "")
        .trim()
        .toUpperCase()
      if (!upper) return
      const set = new Set(filterState.aircraftTypes)
      if (set.has(upper)) set.delete(upper)
      else set.add(upper)
      void save({ ...filterState, aircraftTypes: Array.from(set) })
    },
    [filterState, save]
  )

  const removeAircraftType = useCallback(
    (code: string) => {
      const upper = String(code || "")
        .trim()
        .toUpperCase()
      const next = filterState.aircraftTypes.filter((t) => t !== upper)
      void save({ ...filterState, aircraftTypes: next })
    },
    [filterState, save]
  )

  const selectedTypesSorted = useMemo(
    () => filterState.aircraftTypes.slice().sort(),
    [filterState.aircraftTypes]
  )

  return (
    <>
      <div style={{ fontSize: 13, fontWeight: 700 }}>Aircraft types</div>
      <div style={{ ...popupStyles.subtle, marginTop: 2 }}>
        Selected: {selectedTypeCount}
        {availableTypes.length > 0
          ? ` • Available: ${availableTypes.length}`
          : ""}
      </div>

      <div style={{ display: "flex", gap: 8, marginTop: 8 }}>
        <input
          value={manualAdd}
          onChange={(e) => setManualAdd(e.target.value)}
          placeholder="Add codes (e.g., A319,B772)"
          style={{ ...popupStyles.input, flex: 1 }}
        />
        <button
          type="button"
          onClick={() => {
            const add = normalizeAircraftCodes(manualAdd)
            if (add.length === 0) return
            const set = new Set([...filterState.aircraftTypes, ...add])
            setManualAdd("")
            void save({ ...filterState, aircraftTypes: Array.from(set) })
          }}
          style={popupStyles.button}>
          Add
        </button>
      </div>

      {selectedTypeCount > 0 ? (
        <div
          style={{ display: "flex", flexWrap: "wrap", gap: 6, marginTop: 10 }}>
          {selectedTypesSorted.map((code) => (
            <button
              key={code}
              type="button"
              onClick={() => removeAircraftType(code)}
              title="Remove"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                padding: "6px 10px",
                borderRadius: 999,
                border: "1px solid #ddd",
                background: "#fafafa",
                cursor: "pointer",
                fontFamily: "ui-monospace, SFMono-Regular, Menlo, monospace",
                fontSize: 12
              }}>
              {code}
              <span style={{ opacity: 0.7 }}>×</span>
            </button>
          ))}
        </div>
      ) : null}

      <details style={{ marginTop: 12 }}>
        <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 700 }}>
          Pick from last capture
        </summary>
        <div style={{ marginTop: 10, maxHeight: 220, overflow: "auto" }}>
          {availableTypes.length === 0 ? (
            <div style={popupStyles.subtle}>
              No airport.json capture yet. Open an airport page on
              flightradar24.com and reload the extension once.
            </div>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, minmax(0, 1fr))",
                gap: 6
              }}>
              {availableTypes.map((code) => {
                const checked = filterState.aircraftTypes.includes(code)
                return (
                  <label
                    key={code}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 6,
                      border: "1px solid #eee",
                      borderRadius: 10,
                      padding: "6px 8px",
                      cursor: "pointer",
                      background: checked ? "#fff7d6" : "#fff"
                    }}>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleAircraftType(code)}
                    />
                    <span
                      style={{
                        fontFamily:
                          "ui-monospace, SFMono-Regular, Menlo, monospace",
                        fontSize: 12
                      }}>
                      {code}
                    </span>
                  </label>
                )
              })}
            </div>
          )}
        </div>
      </details>
    </>
  )
}
