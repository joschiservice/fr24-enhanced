type StorageAreaLike = {
  get: (
    keys: string | string[] | Record<string, unknown> | null,
    cb?: (items: any) => void
  ) => any
  set: (items: Record<string, unknown>, cb?: () => void) => any
}

const getStorageLocal = (): StorageAreaLike | null => {
  const anyGlobal = globalThis as any
  return (
    anyGlobal?.browser?.storage?.local ??
    anyGlobal?.chrome?.storage?.local ??
    null
  )
}

const getLastErrorMessage = (): string | null => {
  const anyGlobal = globalThis as any
  const message = anyGlobal?.chrome?.runtime?.lastError?.message
  return typeof message === "string" && message.length > 0 ? message : null
}

export const getLocal = async <T = unknown>(key: string): Promise<T | null> => {
  const storageLocal = getStorageLocal()
  if (!storageLocal) throw new Error("storage.local unavailable")

  return await new Promise<T | null>((resolve, reject) => {
    const onResult = (items: any) => {
      const err = getLastErrorMessage()
      if (err) reject(new Error(err))
      else resolve((items?.[key] as T) ?? null)
    }

    try {
      const maybePromise = storageLocal.get(key, onResult)
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(onResult).catch(reject)
      }
    } catch (e) {
      reject(e)
    }
  })
}

export const setLocal = async (
  items: Record<string, unknown>
): Promise<void> => {
  const storageLocal = getStorageLocal()
  if (!storageLocal) throw new Error("storage.local unavailable")

  await new Promise<void>((resolve, reject) => {
    const onDone = () => {
      const err = getLastErrorMessage()
      if (err) reject(new Error(err))
      else resolve()
    }

    try {
      const maybePromise = storageLocal.set(items, onDone)
      if (maybePromise && typeof maybePromise.then === "function") {
        maybePromise.then(() => resolve()).catch(reject)
      }
    } catch (e) {
      reject(e)
    }
  })
}

export const subscribeLocal = <T = unknown>(
  key: string,
  cb: (value: T | null) => void
): (() => void) => {
  const anyGlobal = globalThis as any
  const onChanged =
    anyGlobal?.chrome?.storage?.onChanged ??
    anyGlobal?.browser?.storage?.onChanged
  if (!onChanged || typeof onChanged.addListener !== "function") return () => {}

  const handler = (changes: any, areaName: string) => {
    try {
      if (areaName !== "local") return
      if (!changes || !(key in changes)) return
      const next = changes[key]?.newValue ?? null
      cb(next as T | null)
    } catch {
      // ignore
    }
  }

  onChanged.addListener(handler)

  return () => {
    try {
      onChanged.removeListener(handler)
    } catch {
      // ignore
    }
  }
}
