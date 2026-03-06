import { useMemo } from "react"

import { isRecord } from "~src/shared/typeGuards"

import { popupStyles } from "../styles"

export const DebugCaptureSection = (props: { lastAirportCapture: unknown }) => {
  const { lastAirportCapture } = props

  const capturedAt = useMemo(() => {
    if (!isRecord(lastAirportCapture)) return "—"
    const v = lastAirportCapture.capturedAt
    return typeof v === "string" && v.length > 0 ? v : "—"
  }, [lastAirportCapture])

  return (
    <details style={{ marginTop: 12 }}>
      <summary style={{ cursor: "pointer", fontSize: 13, fontWeight: 700 }}>
        Debug (airport.json)
      </summary>
      <div style={{ marginTop: 10, fontSize: 12 }}>
        <div style={popupStyles.subtle}>
          Captured at:{" "}
          <span style={{ fontFamily: "ui-monospace, Menlo, monospace" }}>
            {capturedAt}
          </span>
        </div>
        <pre
          style={{
            marginTop: 8,
            maxHeight: 260,
            overflow: "auto",
            background: "#111",
            color: "#eee",
            padding: 10,
            borderRadius: 8,
            fontSize: 11,
            lineHeight: 1.35
          }}>
          {lastAirportCapture
            ? JSON.stringify(lastAirportCapture, null, 2)
            : "No capture yet."}
        </pre>
      </div>
    </details>
  )
}
