import { isRecord } from "./typeGuards"

export const LAST_AIRPORT_JSON_KEY = "fr24Enhanced:lastAirportJson" as const

export const POST_MESSAGE_SOURCE = "fr24-enhanced" as const
export const POST_MESSAGE_TYPE = "airport-json-response" as const

export const FILTERBAR_ID = "fr24-enhanced-filterbar" as const

export type AirportJsonCapture = {
  capturedAt: string
  url: string
  method: string
  status: number
  ok: boolean
  body: unknown
  error: string | null
}

export const getCapturedBody = (captured: unknown): unknown => {
  if (isRecord(captured) && "body" in captured) return (captured as any).body
  return captured
}
