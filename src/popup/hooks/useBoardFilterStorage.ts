import { useCallback, useEffect, useMemo, useState } from "react"

import { buildFlightIndexFromAirportJson } from "~src/lib/airportJsonIndex"
import { getLocal, setLocal, subscribeLocal } from "~src/lib/extensionStorage"
import {
  BOARD_FILTER_STORAGE_KEY,
  defaultBoardFilterState,
  mergeBoardFilterState
} from "~src/lib/filterState"
import {
  getCapturedBody,
  LAST_AIRPORT_JSON_KEY
} from "~src/shared/fr24Enhanced"

export const useBoardFilterStorage = () => {
  const [filterState, setFilterState] = useState(defaultBoardFilterState)
  const [lastAirportCapture, setLastAirportCapture] = useState<unknown>(null)
  const [loadError, setLoadError] = useState<string | null>(null)

  const refresh = useCallback(async () => {
    try {
      setLoadError(null)
      const [rawFilter, capture] = await Promise.all([
        getLocal(BOARD_FILTER_STORAGE_KEY),
        getLocal(LAST_AIRPORT_JSON_KEY)
      ])
      const merged = mergeBoardFilterState(rawFilter)
      setFilterState(merged)
      setLastAirportCapture(capture)
    } catch (err) {
      setLoadError(String(err))
    }
  }, [])

  const save = useCallback(async (next: typeof filterState) => {
    const merged = mergeBoardFilterState(next)
    setFilterState(merged)
    try {
      await setLocal({ [BOARD_FILTER_STORAGE_KEY]: merged })
    } catch (e) {
      setLoadError(String(e))
    }
  }, [])

  useEffect(() => {
    void refresh()

    const unsubFilter = subscribeLocal(BOARD_FILTER_STORAGE_KEY, (next) => {
      const merged = mergeBoardFilterState(next)
      setFilterState(merged)
    })

    const unsubCapture = subscribeLocal(LAST_AIRPORT_JSON_KEY, (next) => {
      setLastAirportCapture(next)
    })

    return () => {
      unsubFilter()
      unsubCapture()
    }
  }, [refresh])

  const availableTypes = useMemo(() => {
    try {
      const body = getCapturedBody(lastAirportCapture)
      const next = buildFlightIndexFromAirportJson(
        body,
        filterState.longHaulWidebodyOverrides
      )
      return Array.from(next.availableTypes).sort()
    } catch {
      return []
    }
  }, [lastAirportCapture, filterState.longHaulWidebodyOverrides])

  return {
    filterState,
    lastAirportCapture,
    availableTypes,
    loadError,
    refresh,
    save
  }
}
