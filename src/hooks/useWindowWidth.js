import { useState, useEffect } from 'react'

const MOBILE_BREAKPOINT = 768

export function useWindowWidth() {
  const [width, setWidth] = useState(() => window.innerWidth)

  useEffect(() => {
    let t = null
    function handleResize() {
      clearTimeout(t)
      t = setTimeout(() => setWidth(window.innerWidth), 100)
    }
    window.addEventListener('resize', handleResize)
    return () => { clearTimeout(t); window.removeEventListener('resize', handleResize) }
  }, [])

  return { width, isMobile: width <= MOBILE_BREAKPOINT }
}
