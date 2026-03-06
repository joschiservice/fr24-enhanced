import { defaultBoardFilterState } from "~src/lib/filterState"

import { AircraftTypesSection } from "./components/AircraftTypesSection"
import { DebugCaptureSection } from "./components/DebugCaptureSection"
import { FilterControls } from "./components/FilterControls"
import { WidebodyOverridesSection } from "./components/WidebodyOverridesSection"
import { useBoardFilterStorage } from "./hooks/useBoardFilterStorage"
import { popupStyles } from "./styles"

function IndexPopup() {
  const {
    filterState,
    lastAirportCapture,
    availableTypes,
    loadError,
    refresh,
    save
  } = useBoardFilterStorage()

  return (
    <div style={popupStyles.app}>
      <div style={popupStyles.headerRow}>
        <h2 style={popupStyles.h2}>FR24 board filter</h2>
        <button
          onClick={() => void refresh()}
          type="button"
          style={{
            ...popupStyles.button,
            marginLeft: "auto",
            padding: "6px 10px"
          }}>
          Refresh
        </button>
      </div>

      <FilterControls filterState={filterState} save={save} />

      <hr style={{ margin: "12px 0" }} />

      <AircraftTypesSection
        filterState={filterState}
        availableTypes={availableTypes}
        save={save}
      />

      <WidebodyOverridesSection filterState={filterState} save={save} />

      <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
        <button
          type="button"
          onClick={() => void save(defaultBoardFilterState)}
          style={popupStyles.button}>
          Reset filter
        </button>
      </div>

      {loadError ? (
        <div style={{ color: "crimson", marginTop: 10, fontSize: 12 }}>
          {loadError}
        </div>
      ) : null}

      <DebugCaptureSection lastAirportCapture={lastAirportCapture} />
    </div>
  )
}

export default IndexPopup
