import { useEffect, useRef } from 'react'

// Generates random twinkling stars in the background
// useEffect runs once on mount, useRef points to the div

export default function Stars() {
  const ref = useRef()

  useEffect(() => {
    const container = ref.current
    for (let i = 0; i < 120; i++) {
      const star = document.createElement('div')
      const size = Math.random() * 2.5 + 0.5
      star.style.cssText = `
        position: absolute;
        border-radius: 50%;
        background: white;
        width: ${size}px;
        height: ${size}px;
        top: ${Math.random() * 100}%;
        left: ${Math.random() * 100}%;
        animation: twinkle ${(Math.random() * 3 + 1.5).toFixed(1)}s ease-in-out infinite alternate;
        animation-delay: ${(Math.random() * 3).toFixed(1)}s;
        opacity: 0.6;
      `
      container.appendChild(star)
    }
  }, [])

  return (
    <>
      <style>{`
        @keyframes twinkle {
          from { opacity: 0.1; transform: scale(1); }
          to   { opacity: 0.9; transform: scale(1.4); }
        }
      `}</style>
      <div ref={ref} style={{
        position: 'fixed', inset: 0,
        pointerEvents: 'none', zIndex: 0
      }} />
    </>
  )
}
