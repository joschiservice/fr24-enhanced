import { setLocal } from "~src/lib/extensionStorage"
import {
  LAST_AIRPORT_JSON_KEY,
  POST_MESSAGE_SOURCE,
  POST_MESSAGE_TYPE
} from "~src/shared/fr24Enhanced"
import { isRecord } from "~src/shared/typeGuards"

export const injectAirportJsonInterceptor = () => {
  if (document.documentElement?.dataset?.fr24EnhancedInjected === "true") return
  if (document.documentElement) {
    document.documentElement.dataset.fr24EnhancedInjected = "true"
  }

  const script = document.createElement("script")
  script.textContent = `(() => {
    const SOURCE = ${JSON.stringify(POST_MESSAGE_SOURCE)}
    const TYPE = ${JSON.stringify(POST_MESSAGE_TYPE)}

    const matchesAirportJson = (rawUrl) => {
      try {
        const url = new URL(String(rawUrl), location.href)
        return (
          url.hostname === "api.flightradar24.com" &&
          url.pathname === "/common/v1/airport.json"
        )
      } catch {
        return false
      }
    }

    const safePost = (data) => {
      try {
        window.postMessage({ source: SOURCE, type: TYPE, ...data }, "*")
      } catch {
        // ignore
      }
    }

    const originalFetch = window.fetch?.bind(window)
    if (originalFetch) {
      window.fetch = (input, init) => {
        const url = (input && typeof input === "object" && "url" in input) ? input.url : input
        const method = (init && init.method) ? init.method : (input && typeof input === "object" && "method" in input ? input.method : "GET")

        return originalFetch(input, init).then((response) => {
          if (matchesAirportJson(url)) {
            void (async () => {
              try {
                const clone = response.clone()
                const contentType = clone.headers.get("content-type") || ""
                const body = contentType.includes("application/json")
                  ? await clone.json()
                  : await clone.text()

                safePost({
                  url: String(url),
                  method: String(method || "GET"),
                  status: response.status,
                  ok: response.ok,
                  body
                })
              } catch (err) {
                safePost({
                  url: String(url),
                  method: String(method || "GET"),
                  status: response.status,
                  ok: response.ok,
                  error: String(err)
                })
              }
            })()
          }
          return response
        })
      }
    }

    const XHR = window.XMLHttpRequest
    if (XHR && XHR.prototype) {
      const originalOpen = XHR.prototype.open
      const originalSend = XHR.prototype.send

      XHR.prototype.open = function (method, url, ...rest) {
        try {
          this.__fr24EnhancedMeta = { method, url }
        } catch {
          // ignore
        }
        return originalOpen.call(this, method, url, ...rest)
      }

      XHR.prototype.send = function (...args) {
        try {
          this.addEventListener("loadend", () => {
            try {
              const meta = this.__fr24EnhancedMeta || {}
              if (!matchesAirportJson(meta.url)) return

              let body = null
              if (this.responseType === "" || this.responseType === "text") {
                body = this.responseText
                try {
                  body = JSON.parse(body)
                } catch {
                  // keep as text
                }
              } else {
                body = this.response
              }

              safePost({
                url: String(meta.url),
                method: String(meta.method || "GET"),
                status: Number(this.status || 0),
                ok: Number(this.status || 0) >= 200 && Number(this.status || 0) < 300,
                body
              })
            } catch (err) {
              safePost({
                url: String((this.__fr24EnhancedMeta || {}).url),
                method: String((this.__fr24EnhancedMeta || {}).method || "GET"),
                status: Number(this.status || 0),
                ok: Number(this.status || 0) >= 200 && Number(this.status || 0) < 300,
                error: String(err)
              })
            }
          })
        } catch {
          // ignore
        }
        return originalSend.apply(this, args)
      }
    }
  })();`
  ;(document.documentElement || document.head || document).appendChild(script)
  script.remove()
}

export const startAirportJsonCapture = () => {
  injectAirportJsonInterceptor()

  const handler = async (event: MessageEvent) => {
    if (event.source !== window) return
    if (!isRecord(event.data)) return
    if (event.data.source !== POST_MESSAGE_SOURCE) return
    if (event.data.type !== POST_MESSAGE_TYPE) return

    const captured = {
      capturedAt: new Date().toISOString(),
      url: String(event.data.url || ""),
      method: String(event.data.method || "GET"),
      status: Number(event.data.status || 0),
      ok: Boolean(event.data.ok),
      body: event.data.body ?? null,
      error: event.data.error ? String(event.data.error) : null
    }

    console.debug("[fr24-enhanced] intercepted airport.json response", captured)

    try {
      await setLocal({ [LAST_AIRPORT_JSON_KEY]: captured })
    } catch (err) {
      console.warn(
        "[fr24-enhanced] failed to persist airport.json capture",
        err
      )
    }
  }

  window.addEventListener("message", handler)
  return () => window.removeEventListener("message", handler)
}
