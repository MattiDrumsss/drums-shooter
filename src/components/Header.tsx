import type { ReactNode } from 'react'

export default function Header({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  return (
    <header className="header">
      <button type="button" className="icon-btn" onClick={onBack} aria-label="Indietro">
        ‹
      </button>
      <h1>{title}</h1>
      <div className="header-right">{right}</div>
    </header>
  )
}
