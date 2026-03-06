import type { FlightInfo } from "~src/lib/airportJsonIndex"
import { buildFlightIndexFromAirportJson } from "~src/lib/airportJsonIndex"
import { getLocal, setLocal, subscribeLocal } from "~src/lib/extensionStorage"
import {
  BOARD_FILTER_STORAGE_KEY,
  defaultBoardFilterState,
  mergeBoardFilterState
} from "~src/lib/filterState"
import { shouldHideFlightRow } from "~src/lib/flightRowFiltering"
import {
  getCapturedBody,
  LAST_AIRPORT_JSON_KEY
} from "~src/shared/fr24Enhanced"

import { startAirportJsonCapture } from "./airportJsonCapture"
import { getAirportListWrapper, getFlightListItems } from "./dom"
import { createFilterBarController } from "./ui/filterBar"

type FilterState = typeof defaultBoardFilterState

let activeContentCleanup: (() => void) | null = null

const fallbackAircraftCodeFromDom = (li: HTMLElement): string | null => {
  const badge =
    li.querySelector("span.bg-blue-200") ??
    li.querySelector("span.text-blue-600")
  if (!(badge instanceof HTMLElement)) return null
  const text = String(badge.textContent || "")
    .trim()
    .toUpperCase()
  const match = text.match(/[A-Z0-9]{2,4}/)
  return match ? match[0] : null
}

export const startContent = async (): Promise<() => void> => {
  if (activeContentCleanup) {
    activeContentCleanup()
    activeContentCleanup = null
  }

  let filterState: FilterState = { ...defaultBoardFilterState }
  let allowedAircraftTypesSet = new Set(filterState.aircraftTypes)
  let lastAirportCapture: unknown = null
  let flightIndex = new Map<string, FlightInfo>()
  let availableTypes = new Set<string>()
  let disposed = false

  const cleanupFns: Array<() => void> = []

  let scheduledFrame: number | null = null
  const scheduleUpdate = () => {
    if (disposed || scheduledFrame !== null) return
    scheduledFrame = requestAnimationFrame(() => {
      scheduledFrame = null
      if (disposed) return
      applyFilterToDom()
    })
  }

  const assignFilterState = (next: unknown) => {
    filterState = mergeBoardFilterState(next)
    allowedAircraftTypesSet = new Set(filterState.aircraftTypes)
  }

  const rebuildIndexFromCapture = () => {
    try {
      const body = getCapturedBody(lastAirportCapture)
      const next = buildFlightIndexFromAirportJson(
        body,
        filterState.longHaulWidebodyOverrides
      )
      flightIndex = next.index
      availableTypes = next.availableTypes
    } catch (e) {
      flightIndex = new Map()
      availableTypes = new Set()
      console.debug("[fr24-enhanced] failed to rebuild index", e)
    }
  }

  const commitFilterState = (next: FilterState) => {
    assignFilterState(next)
    scheduleUpdate()
    setLocal({ [BOARD_FILTER_STORAGE_KEY]: filterState }).catch((e) => {
      console.debug("[fr24-enhanced] failed to save filter state", e)
    })
  }

  const filterBar = createFilterBarController({
    getFilterState: () => filterState,
    getAvailableTypes: () => availableTypes,
    commitFilterState,
    resetFilterState: () => commitFilterState({ ...defaultBoardFilterState })
  })

  const shouldHideRow = (li: HTMLElement): boolean => {
    const rowId = String(li.id || "")
    const info = rowId ? flightIndex.get(rowId) : undefined

    return shouldHideFlightRow({
      state: filterState,
      info,
      fallbackAircraftCode: fallbackAircraftCodeFromDom(li),
      allowedAircraftTypesSet
    })
  }

  const applyFilterToDom = () => {
    const listWrapper = getAirportListWrapper()
    if (!listWrapper) {
      filterBar.render()
      return
    }

    const items = getFlightListItems(listWrapper)

    let shown = 0
    let hidden = 0

    for (const li of items) {
      const hide = shouldHideRow(li)
      li.dataset.fr24EnhancedHidden = hide ? "true" : "false"
      li.style.display = hide ? "none" : ""
      if (hide) hidden++
      else shown++
    }

    filterBar.render({ shown, hidden })
  }

  try {
    const rawState = await getLocal(BOARD_FILTER_STORAGE_KEY)
    assignFilterState(rawState)
  } catch {
    assignFilterState(defaultBoardFilterState)
  }

  try {
    lastAirportCapture = await getLocal(LAST_AIRPORT_JSON_KEY)
  } catch {
    lastAirportCapture = null
  }

  rebuildIndexFromCapture()
  scheduleUpdate()

  const unsubFilter = subscribeLocal(BOARD_FILTER_STORAGE_KEY, (next) => {
    const prevOverrides = JSON.stringify(
      filterState.longHaulWidebodyOverrides ?? null
    )
    assignFilterState(next)
    const nextOverrides = JSON.stringify(
      filterState.longHaulWidebodyOverrides ?? null
    )
    if (prevOverrides !== nextOverrides) rebuildIndexFromCapture()
    scheduleUpdate()
  })
  cleanupFns.push(unsubFilter)

  const unsubCapture = subscribeLocal(LAST_AIRPORT_JSON_KEY, (next) => {
    lastAirportCapture = next
    rebuildIndexFromCapture()
    scheduleUpdate()
  })
  cleanupFns.push(unsubCapture)

  const root = document.documentElement
  if (root) {
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        const target = r.target
        if (target instanceof Node && filterBar.ownsNode(target)) continue
        scheduleUpdate()
        return
      }
    })
    observer.observe(root, { childList: true, subtree: true })
    cleanupFns.push(() => observer.disconnect())
  }

  const stopAirportCapture = startAirportJsonCapture()
  cleanupFns.push(stopAirportCapture)

  const cleanup = () => {
    if (disposed) return
    disposed = true
    if (scheduledFrame !== null) {
      cancelAnimationFrame(scheduledFrame)
      scheduledFrame = null
    }
    filterBar.destroy()
    for (const stop of cleanupFns.splice(0)) {
      try {
        stop()
      } catch {
        // ignore cleanup errors
      }
    }
    if (activeContentCleanup === cleanup) activeContentCleanup = null
  }

  activeContentCleanup = cleanup
  return cleanup
}
