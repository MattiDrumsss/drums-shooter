import type { ReactNode } from 'react'
import Icon from './Icons'

export default function Header({ title, onBack, right }: { title: string; onBack: () => void; right?: ReactNode }) {
  return (
    <header className="header">
      <button type="button" className="icon-btn" onClick={onBack} aria-label="Indietro">
        <Icon name="back" size={26} />
      </button>
      <h1>{title}</h1>
      <div className="header-right">{right}</div>
    </header>
  )
}
