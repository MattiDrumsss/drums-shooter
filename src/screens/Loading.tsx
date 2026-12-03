import { useEffect, useState } from 'react'
import Logo from '../components/Logo'

export default function Loading({ onDone }: { onDone: () => void }) {
  const [pct, setPct] = useState(0)

  useEffect(() => {
    const t = setInterval(() => setPct((p) => Math.min(100, p + 4)), 70)
    return () => clearInterval(t)
  }, [])

  useEffect(() => {
    if (pct >= 100) {
      const t = setTimeout(onDone, 250)
      return () => clearTimeout(t)
    }
  }, [pct, onDone])

  return (
    <div className="screen center">
      <Logo className="logo-big pulse" />
      <div className="loadbar" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
        <div className="loadbar-fill" style={{ width: `${pct}%` }} />
      </div>
      <p className="muted">Caricamento… {pct}%</p>
    </div>
  )
}
