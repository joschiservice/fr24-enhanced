import type { BoardFilterStateV1 } from "~src/lib/filterState"
import { isFilterActive } from "~src/lib/filterState"
import { FILTERBAR_ID } from "~src/shared/fr24Enhanced"

import { getAirportListWrapper } from "../dom"
import {
  closeAnyDropdown,
  createDropdown,
  getOpenDropdownMenu
} from "./dropdown"
import { createTypesPortal } from "./typesPortal"

export const createFilterBarController = (opts: {
  getFilterState: () => BoardFilterStateV1
  getAvailableTypes: () => Set<string>
  commitFilterState: (next: BoardFilterStateV1) => void
  resetFilterState: () => void
}) => {
  let rootEl: HTMLElement | null = null
  let typesBtn: HTMLButtonElement | null = null
  let haulDropdown: ReturnType<
    typeof createDropdown<"any" | "short" | "long">
  > | null = null

  const typesPortal = createTypesPortal({
    getAvailableTypes: opts.getAvailableTypes,
    getSelectedTypes: () => opts.getFilterState().aircraftTypes,
    setSelectedTypes: (nextTypes) => {
      const cur = opts.getFilterState()
      opts.commitFilterState({ ...cur, aircraftTypes: nextTypes })
    }
  })

  const ensureMounted = (): HTMLElement | null => {
    const existing = document.getElementById(FILTERBAR_ID)
    if (existing instanceof HTMLElement) {
      rootEl = existing
      const maybeTypesBtn = existing.querySelector(
        'button[data-fr24-enhanced="types-button"]'
      )
      typesBtn =
        maybeTypesBtn instanceof HTMLButtonElement ? maybeTypesBtn : null
      return existing
    }

    const listWrapper = getAirportListWrapper()
    if (!listWrapper) return null

    const container = document.createElement("div")
    container.id = FILTERBAR_ID
    container.style.marginLeft = "auto"
    container.style.marginRight = "auto"
    container.style.display = "flex"
    container.style.alignItems = "center"
    container.style.gap = "8px"
    container.style.fontSize = "12px"
    container.style.whiteSpace = "nowrap"
    container.style.position = "sticky"
    container.style.top = "0"
    container.style.zIndex = "20"
    container.className = "bg-gray-700 text-gray-1300 w-full"

    const haul = createDropdown({
      buttonId: `${FILTERBAR_ID}-haul-button`,
      menuId: `${FILTERBAR_ID}-haul-menu`,
      initialLabel: "Haul: Any",
      options: [
        { value: "any", label: "Haul: Any" },
        { value: "short", label: "Haul: Short" },
        { value: "long", label: "Haul: Long" }
      ],
      onSelect: (value) => {
        if (value === "any" || value === "short" || value === "long") {
          const cur = opts.getFilterState()
          opts.commitFilterState({ ...cur, haulMode: value })
        }
      }
    })
    haul.root.setAttribute("data-fr24-enhanced", "haul-dropdown")
    haul.button.setAttribute("data-fr24-enhanced", "haul-button")

    const types = document.createElement("button")
    types.type = "button"
    types.textContent = "Types"
    types.setAttribute("data-fr24-enhanced", "types-button")
    types.style.padding = "4px 8px"
    types.style.borderRadius = "6px"
    types.style.border = "1px solid rgba(255,255,255,0.45)"
    types.style.background = "rgba(255,255,255,0.10)"
    types.style.color = "inherit"
    types.style.cursor = "pointer"
    types.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace"
    types.style.maxWidth = "220px"
    types.style.overflow = "hidden"
    types.style.textOverflow = "ellipsis"

    types.addEventListener("click", () => {
      closeAnyDropdown()
      if (typesPortal.isOpenFor(types)) {
        typesPortal.close()
        return
      }
      typesPortal.ensure(types)
    })

    const clearBtn = document.createElement("button")
    clearBtn.type = "button"
    clearBtn.setAttribute("aria-label", "Reset filter")
    clearBtn.title = "Reset filter"
    clearBtn.setAttribute("data-fr24-enhanced", "clear")
    clearBtn.style.padding = "4px 8px"
    clearBtn.style.borderRadius = "6px"
    clearBtn.style.border = "1px solid rgba(255,255,255,0.45)"
    clearBtn.style.background = "rgba(255,255,255,0.10)"
    clearBtn.style.color = "inherit"
    clearBtn.style.cursor = "pointer"

    clearBtn.innerHTML = `
      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="display:block">
        <path d="M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        <path d="M6 6L18 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
      </svg>
    `

    const status = document.createElement("span")
    status.id = `${FILTERBAR_ID}-status`
    status.style.opacity = "0.9"

    container.appendChild(types)
    container.appendChild(haul.root)
    container.appendChild(clearBtn)
    container.appendChild(status)

    listWrapper.insertBefore(container, listWrapper.firstChild)

    clearBtn.addEventListener("click", () => opts.resetFilterState())

    rootEl = container
    typesBtn = types
    haulDropdown = haul as any

    return container
  }

  const render = (counts?: { shown: number; hidden: number }) => {
    const bar = ensureMounted()
    if (!bar) return

    const state = opts.getFilterState()

    if (typesBtn) {
      const selectedCount = state.aircraftTypes.length
      const nextText = "Types"
      if (typesBtn.textContent !== nextText) typesBtn.textContent = nextText
      typesBtn.title =
        selectedCount > 0
          ? `Pick aircraft types (${selectedCount} selected)`
          : "Pick aircraft types"
      typesBtn.setAttribute(
        "aria-label",
        selectedCount > 0
          ? `Pick aircraft types (${selectedCount} selected)`
          : "Pick aircraft types"
      )
      typesBtn.setAttribute(
        "aria-expanded",
        typesPortal.isOpenFor(typesBtn) ? "true" : "false"
      )
    }

    const haulButton = bar.querySelector(
      'button[data-fr24-enhanced="haul-button"]'
    )
    if (haulButton instanceof HTMLButtonElement) {
      const nextText =
        state.haulMode === "any"
          ? "Haul: Any"
          : state.haulMode === "short"
            ? "Haul: Short"
            : "Haul: Long"
      if (haulButton.textContent !== nextText) haulButton.textContent = nextText
    }

    const haulMenu = document.getElementById(`${FILTERBAR_ID}-haul-menu`)
    if (haulMenu) {
      for (const el of Array.from(
        haulMenu.querySelectorAll(".dropdown-item")
      )) {
        if (!(el instanceof HTMLElement)) continue
        const v = String((el as any).dataset?.value || "")
        const active = v === state.haulMode
        el.classList.toggle("active", active)
        el.style.background = active ? "rgba(255,255,255,0.10)" : "transparent"
      }
    }

    const status = document.getElementById(`${FILTERBAR_ID}-status`)
    if (status) {
      const active = isFilterActive(state)
      const nextText = !active
        ? ""
        : counts
          ? `${counts.shown}/${counts.hidden}`
          : "…"
      if (status.textContent !== nextText) status.textContent = nextText
      ;(status as HTMLElement).title = !active
        ? ""
        : counts
          ? `Shown ${counts.shown} / Hidden ${counts.hidden}`
          : "Filtering…"
    }

    if (typesBtn) {
      if (!typesBtn.isConnected) {
        typesPortal.close()
      } else if (typesPortal.isOpenFor(typesBtn)) {
        typesPortal.sync()
      }
    }
  }

  const ownsNode = (node: Node) => {
    if (rootEl && rootEl.contains(node)) return true
    if (typesPortal.contains(node)) return true
    const openMenu = getOpenDropdownMenu()
    if (openMenu && openMenu.contains(node)) return true
    return false
  }

  return {
    ensureMounted,
    render,
    ownsNode,
    closePortals: () => {
      typesPortal.close()
      haulDropdown?.close()
    },
    destroy: () => {
      typesPortal.close()
      haulDropdown?.close()
      if (rootEl?.parentElement) rootEl.parentElement.removeChild(rootEl)
      rootEl = null
      typesBtn = null
      haulDropdown = null
    }
  }
}
