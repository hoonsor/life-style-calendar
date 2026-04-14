import { useRef, useCallback, useEffect } from "react"

export function useScrollSync() {
  const headerRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)

  const handleGridScroll = useCallback(() => {
    if (gridRef.current && headerRef.current) {
      headerRef.current.scrollLeft = gridRef.current.scrollLeft
    }
  }, [])

  useEffect(() => {
    const gridEl = gridRef.current
    if (gridEl) {
      gridEl.addEventListener("scroll", handleGridScroll, { passive: true })
      return () => gridEl.removeEventListener("scroll", handleGridScroll)
    }
  }, [handleGridScroll])

  return { headerRef, gridRef }
}
