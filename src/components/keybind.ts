import { useEffect } from "react"

export function useKeybind(callback: () => void, keys: string[]) {
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      const key = e.key.toLowerCase()
      const needsShift = keys.includes("shift")
      const mainKey = keys.find(k => k !== "shift")?.toLowerCase()

      if (
        (!needsShift || e.shiftKey) &&
        (!mainKey || key === mainKey)
      ) {
        callback()
      }
    }

    window.addEventListener("keydown", handler)
    return () => window.removeEventListener("keydown", handler)
  }, [callback, keys])
}
