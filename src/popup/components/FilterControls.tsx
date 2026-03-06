import type { BoardFilterStateV1 } from "~src/lib/filterState"

import { popupStyles } from "../styles"

export const FilterControls = (props: {
  filterState: BoardFilterStateV1
  save: (next: BoardFilterStateV1) => Promise<void>
}) => {
  const { filterState, save } = props

  return (
    <>
      <div style={{ marginTop: 10 }}>
        <label style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <input
            type="checkbox"
            checked={filterState.enabled}
            onChange={(e) =>
              void save({ ...filterState, enabled: e.target.checked })
            }
          />
          <span style={{ fontSize: 13, fontWeight: 600 }}>Enabled</span>
        </label>
      </div>

      <div style={{ display: "flex", gap: 10, marginTop: 10 }}>
        <div style={{ flex: 1 }}>
          <label htmlFor="haul-mode-select" style={popupStyles.labelTitle}>
            Haul
          </label>
          <select
            id="haul-mode-select"
            value={filterState.haulMode}
            onChange={(e) => {
              const value = e.target.value
              if (value === "any" || value === "short" || value === "long") {
                void save({ ...filterState, haulMode: value })
              }
            }}
            style={popupStyles.input}>
            <option value="any">Any</option>
            <option value="short">Short (non-widebody)</option>
            <option value="long">Long (widebody)</option>
          </select>
        </div>

        <div style={{ flex: 1 }}>
          <div style={popupStyles.labelTitle}>Unknowns</div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              border: "1px solid #ddd",
              borderRadius: 10,
              padding: "8px 10px"
            }}>
            <input
              id="hide-unknowns-when-filtering"
              type="checkbox"
              checked={filterState.hideUnknownsWhenFiltering}
              onChange={(e) =>
                void save({
                  ...filterState,
                  hideUnknownsWhenFiltering: e.target.checked
                })
              }
            />
            <label
              htmlFor="hide-unknowns-when-filtering"
              style={{ fontSize: 13, cursor: "pointer" }}>
              Hide unknowns
            </label>
          </div>
        </div>
      </div>
    </>
  )
}
