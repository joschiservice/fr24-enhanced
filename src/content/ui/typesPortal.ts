import { normalizeAircraftCodes } from "~src/lib/filterState"

export type TypesPortalController = {
  ensure: (anchor: HTMLElement) => void
  close: () => void
  sync: () => void
  contains: (node: Node) => boolean
  isOpenFor: (anchor: HTMLElement) => boolean
  getElement: () => HTMLDivElement | null
  getAnchor: () => HTMLElement | null
}

export const createTypesPortal = (opts: {
  getAvailableTypes: () => Set<string>
  getSelectedTypes: () => string[]
  setSelectedTypes: (next: string[]) => void
}): TypesPortalController => {
  let portal: HTMLDivElement | null = null
  let anchorEl: HTMLElement | null = null
  let cleanup: (() => void) | null = null

  let inputEl: HTMLInputElement | null = null
  let listEl: HTMLDivElement | null = null
  let lastTypesKey: string | null = null
  let lastSelectedKey: string | null = null

  const position = () => {
    if (!portal || !anchorEl) return
    if (!anchorEl.isConnected) return

    const rect = anchorEl.getBoundingClientRect()
    const margin = 8
    const width = portal.offsetWidth || 260

    let left = rect.right - width
    left = Math.max(margin, Math.min(left, window.innerWidth - margin - width))

    const top = rect.bottom + 6
    const maxHeight = Math.max(140, window.innerHeight - top - margin)

    portal.style.left = `${Math.round(left)}px`
    portal.style.top = `${Math.round(top)}px`
    portal.style.maxHeight = `${Math.round(Math.min(320, maxHeight))}px`
  }

  const commitFromInput = () => {
    if (!inputEl) return
    const nextTypes = normalizeAircraftCodes(inputEl.value)
    opts.setSelectedTypes(nextTypes)
  }

  const sync = () => {
    if (!portal) return

    if (!inputEl || !listEl) {
      portal.innerHTML = ""

      const header = document.createElement("div")
      header.style.display = "flex"
      header.style.flexDirection = "column"
      header.style.gap = "8px"

      const inputRow = document.createElement("div")
      inputRow.style.display = "flex"
      inputRow.style.alignItems = "center"
      inputRow.style.gap = "8px"

      const input = document.createElement("input")
      input.type = "text"
      input.placeholder = "Types: A319,B772"
      input.setAttribute("data-fr24-enhanced", "types-portal-input")
      input.style.width = "100%"
      input.style.padding = "6px 8px"
      input.style.borderRadius = "8px"
      input.style.border = "1px solid rgba(255,255,255,0.20)"
      input.style.background = "rgba(255,255,255,0.06)"
      input.style.color = "inherit"
      input.style.outline = "none"
      input.style.fontFamily = "ui-monospace, SFMono-Regular, Menlo, monospace"
      input.style.fontSize = "12px"

      const applyBtn = document.createElement("button")
      applyBtn.type = "button"
      applyBtn.textContent = "Apply"
      applyBtn.style.padding = "6px 8px"
      applyBtn.style.borderRadius = "8px"
      applyBtn.style.border = "1px solid rgba(255,255,255,0.20)"
      applyBtn.style.background = "rgba(255,255,255,0.06)"
      applyBtn.style.color = "inherit"
      applyBtn.style.cursor = "pointer"
      applyBtn.style.fontSize = "12px"

      const hint = document.createElement("div")
      hint.textContent = "Type codes, press Enter."
      hint.style.opacity = "0.75"
      hint.style.fontSize = "11px"

      const list = document.createElement("div")
      list.setAttribute("data-fr24-enhanced", "types-portal-list")

      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          e.preventDefault()
          commitFromInput()
        }
      })
      applyBtn.addEventListener("click", () => commitFromInput())

      inputRow.appendChild(input)
      inputRow.appendChild(applyBtn)
      header.appendChild(inputRow)
      header.appendChild(hint)
      portal.appendChild(header)

      const sep = document.createElement("div")
      sep.style.height = "1px"
      sep.style.background = "rgba(255,255,255,0.10)"
      sep.style.margin = "8px 0"
      portal.appendChild(sep)

      portal.appendChild(list)

      inputEl = input
      listEl = list
    }

    const selectedTypes = opts.getSelectedTypes()
    if (inputEl && document.activeElement !== inputEl) {
      const next = selectedTypes.join(",")
      if (inputEl.value !== next) inputEl.value = next
    }

    const types = Array.from(opts.getAvailableTypes()).sort()
    const typesKey = types.join(",")
    const selectedKey = selectedTypes.slice().sort().join(",")

    if (typesKey !== lastTypesKey) {
      if (listEl) listEl.innerHTML = ""

      if (types.length === 0) {
        const empty = document.createElement("div")
        empty.textContent = "No aircraft types yet (waiting for airport.json)."
        empty.style.opacity = "0.85"
        empty.style.fontSize = "12px"
        listEl?.appendChild(empty)
      } else {
        const grid = document.createElement("div")
        grid.style.display = "grid"
        grid.style.gridTemplateColumns = "repeat(3, minmax(0, 1fr))"
        grid.style.gap = "6px 10px"

        const frag = document.createDocumentFragment()
        for (const code of types) {
          const label = document.createElement("label")
          label.style.display = "flex"
          label.style.alignItems = "center"
          label.style.gap = "6px"
          label.style.cursor = "pointer"

          const cb = document.createElement("input")
          cb.type = "checkbox"
          cb.value = code

          const text = document.createElement("span")
          text.textContent = code
          text.style.fontFamily =
            "ui-monospace, SFMono-Regular, Menlo, monospace"
          text.style.fontSize = "12px"

          label.appendChild(cb)
          label.appendChild(text)
          frag.appendChild(label)
        }
        grid.appendChild(frag)
        listEl?.appendChild(grid)
      }

      lastTypesKey = typesKey
      lastSelectedKey = null
    }

    if (selectedKey !== lastSelectedKey) {
      const selected = new Set(selectedTypes)
      for (const el of Array.from(
        portal.querySelectorAll('input[type="checkbox"]')
      )) {
        if (!(el instanceof HTMLInputElement)) continue
        el.checked = selected.has(
          String(el.value || "")
            .trim()
            .toUpperCase()
        )
      }
      lastSelectedKey = selectedKey
    }
  }

  const close = () => {
    if (cleanup) cleanup()
    cleanup = null
    if (portal) portal.remove()

    portal = null
    anchorEl = null
    inputEl = null
    listEl = null
    lastTypesKey = null
    lastSelectedKey = null
  }

  const ensure = (anchor: HTMLElement) => {
    anchorEl = anchor

    if (!portal) {
      const next = document.createElement("div")
      next.setAttribute("data-fr24-enhanced", "pick-portal")
      next.style.position = "fixed"
      next.style.zIndex = "999999"
      next.style.width = "260px"
      next.style.overflow = "auto"
      next.style.padding = "8px"
      next.style.borderRadius = "10px"
      next.style.background = "#111827"
      next.style.border = "1px solid rgba(255,255,255,0.15)"
      next.style.boxShadow = "0 10px 30px rgba(0,0,0,0.35)"
      next.style.color = "inherit"

      next.addEventListener("change", (e) => {
        const target = e.target as HTMLInputElement | null
        if (!target || target.type !== "checkbox") return
        const code = String(target.value || "")
          .trim()
          .toUpperCase()
        if (!code) return

        const set = new Set(opts.getSelectedTypes())
        if (target.checked) set.add(code)
        else set.delete(code)
        opts.setSelectedTypes(Array.from(set))
      })

      portal = next
      document.body.appendChild(portal)

      const onDocPointerDown = (e: MouseEvent) => {
        const t = e.target as Node | null
        if (!t) return
        if (portal && portal.contains(t)) return
        if (anchorEl && anchorEl.contains(t)) return
        close()
      }

      const onKeyDown = (e: KeyboardEvent) => {
        if (e.key !== "Escape") return
        close()
      }

      const onScroll = () => position()
      const onResize = () => position()

      document.addEventListener("mousedown", onDocPointerDown)
      document.addEventListener("keydown", onKeyDown)
      window.addEventListener("scroll", onScroll, true)
      window.addEventListener("resize", onResize)

      cleanup = () => {
        document.removeEventListener("mousedown", onDocPointerDown)
        document.removeEventListener("keydown", onKeyDown)
        window.removeEventListener("scroll", onScroll, true)
        window.removeEventListener("resize", onResize)
      }
    }

    position()
    sync()
  }

  return {
    ensure,
    close,
    sync,
    contains: (node) => Boolean(portal && portal.contains(node)),
    isOpenFor: (a) => Boolean(portal && anchorEl === a),
    getElement: () => portal,
    getAnchor: () => anchorEl
  }
}
