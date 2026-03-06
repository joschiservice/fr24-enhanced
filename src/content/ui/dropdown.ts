export type DropdownOption<T extends string> = {
  value: T
  label: string
}

let openDropdownMenu: HTMLElement | null = null
let closeOpenDropdown: (() => void) | null = null

export const closeAnyDropdown = () => closeOpenDropdown?.()
export const getOpenDropdownMenu = () => openDropdownMenu

export const createDropdown = <T extends string>({
  buttonId,
  menuId,
  initialLabel,
  options,
  onSelect
}: {
  buttonId: string
  menuId: string
  initialLabel: string
  options: DropdownOption<T>[]
  onSelect: (value: T) => void
}): {
  root: HTMLDivElement
  button: HTMLButtonElement
  menu: HTMLDivElement
  close: () => void
} => {
  const root = document.createElement("div")
  root.className = "dropdown pull-right"
  root.style.position = "relative"

  const button = document.createElement("button")
  button.type = "button"
  button.id = buttonId
  button.className = "dropdown-toggle btn btn-secondary"
  button.setAttribute("data-toggle", "dropdown")
  button.setAttribute("aria-haspopup", "true")
  button.setAttribute("aria-expanded", "false")
  button.textContent = initialLabel
  button.style.padding = "4px 6px"
  button.style.borderRadius = "6px"
  button.style.border = "1px solid rgba(255,255,255,0.45)"
  button.style.background = "rgba(255,255,255,0.10)"
  button.style.color = "inherit"
  button.style.cursor = "pointer"
  button.style.whiteSpace = "nowrap"

  const menu = document.createElement("div")
  menu.id = menuId
  menu.className = "dropdown-menu"
  menu.style.position = "fixed"
  menu.style.zIndex = "999999"
  menu.style.display = "none"
  menu.style.minWidth = "160px"
  menu.style.padding = "6px"
  menu.style.borderRadius = "10px"
  menu.style.background = "#111827"
  menu.style.border = "1px solid rgba(255,255,255,0.15)"
  menu.style.boxShadow = "0 10px 30px rgba(158, 158, 158, 0.28)"

  for (const opt of options) {
    const a = document.createElement("a")
    a.className = "dropdown-item"
    a.href = "#"
    a.dataset.value = opt.value
    a.textContent = opt.label
    a.style.display = "block"
    a.style.padding = "6px 10px"
    a.style.borderRadius = "8px"
    a.style.color = "inherit"
    a.style.textDecoration = "none"
    a.style.cursor = "pointer"

    a.addEventListener("click", (e) => {
      e.preventDefault()
      onSelect(opt.value)
      close()
    })

    menu.appendChild(a)
  }

  const positionMenu = () => {
    if (!menu.isConnected) return
    const rect = button.getBoundingClientRect()
    const margin = 8

    menu.style.top = `${Math.round(rect.bottom + 6)}px`

    const width = menu.offsetWidth || 180
    let left = rect.right - width
    left = Math.max(margin, Math.min(left, window.innerWidth - margin - width))
    menu.style.left = `${Math.round(left)}px`
  }

  let cleanup: (() => void) | null = null

  const open = () => {
    closeAnyDropdown()

    if (!menu.isConnected) document.body.appendChild(menu)
    openDropdownMenu = menu
    closeOpenDropdown = close

    root.classList.add("show")
    menu.classList.add("show")
    menu.style.display = "block"
    button.setAttribute("aria-expanded", "true")

    positionMenu()

    const onDocPointerDown = (e: MouseEvent) => {
      const t = e.target as Node | null
      if (!t) return
      if (root.contains(t)) return
      if (menu.contains(t)) return
      close()
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return
      close()
    }

    const onScroll = () => positionMenu()
    const onResize = () => positionMenu()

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

  const close = () => {
    if (cleanup) cleanup()
    cleanup = null

    root.classList.remove("show")
    menu.classList.remove("show")
    menu.style.display = "none"
    button.setAttribute("aria-expanded", "false")

    if (menu.parentElement) menu.parentElement.removeChild(menu)

    if (openDropdownMenu === menu) openDropdownMenu = null
    if (closeOpenDropdown === close) closeOpenDropdown = null
  }

  button.addEventListener("click", () => {
    if (menu.isConnected && menu.style.display !== "none") close()
    else open()
  })

  root.appendChild(button)
  // Note: menu is portaled to <body> when open to avoid overflow clipping.

  return { root, button, menu, close }
}
