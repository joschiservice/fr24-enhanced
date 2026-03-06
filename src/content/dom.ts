export const getAirportListWrapper = (): HTMLElement | null => {
  const header = document.querySelector('[data-testid="airport-panel__header"]')
  if (!(header instanceof HTMLElement)) return null

  const panel = header.parentElement
  if (!panel) return null

  const main = panel.querySelector("main")
  return main instanceof HTMLElement ? main : null
}

export const getFlightListItems = (listWrapper: HTMLElement): HTMLElement[] => {
  return Array.from(
    listWrapper.querySelectorAll("li.airport__flight-list-item[id]")
  ).filter((el): el is HTMLElement => el instanceof HTMLElement)
}
