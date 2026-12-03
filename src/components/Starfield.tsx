import { useEffect, useRef } from 'react'

export default function Starfield({ still }: { still: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    let w = 0
    let h = 0
    let raf = 0
    const stars = Array.from({ length: 90 }, () => ({
      x: Math.random(),
      y: Math.random(),
      z: Math.random() * 0.8 + 0.2,
      c: Math.random(),
    }))

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = w * d
      canvas.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
    }

    const draw = (t: number) => {
      ctx.clearRect(0, 0, w, h)
      for (const s of stars) {
        const y = (s.y * h + (still ? 0 : t * 0.012 * s.z)) % h
        ctx.globalAlpha = 0.35 + s.z * 0.65
        ctx.fillStyle = s.c < 0.55 ? '#ffffff' : s.c < 0.8 ? '#00e5ff' : '#ff2bd6'
        ctx.beginPath()
        ctx.arc(s.x * w, y, s.z * 1.6, 0, Math.PI * 2)
        ctx.fill()
      }
      if (!still) raf = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', resize)
    }
  }, [still])

  return <canvas ref={ref} className="starfield" aria-hidden="true" />
}
