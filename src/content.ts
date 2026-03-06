import type { PlasmoCSConfig } from "plasmo"

import { startContent } from "./content/start"

export const config: PlasmoCSConfig = {
  matches: ["https://www.flightradar24.com/*", "https://flightradar24.com/*"],
  run_at: "document_start"
}

void startContent()
