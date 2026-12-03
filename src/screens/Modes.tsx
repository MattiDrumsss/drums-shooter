import Header from '../components/Header'
import type { Mode } from '../types'

const MODES: { id: Mode; title: string; text: string; accent: string }[] = [
  { id: 'classic', title: 'CLASSIC', text: 'Livelli progressivi con difficoltà crescente.', accent: '#00e5ff' },
  { id: 'infinite', title: 'INFINITE', text: 'Nessun livello: resisti il più a lungo possibile.', accent: '#ff2bd6' },
  { id: 'multiplayer', title: 'MULTIPLAYER', text: 'Sfida un altro giocatore online, 1 contro 1.', accent: '#9d6bff' },
]

export default function Modes({ back, pick }: { back: () => void; pick: (m: Mode) => void }) {
  return (
    <div className="screen">
      <div className="content">
        <Header title="Scegli la modalità" onBack={back} />
        <div className="mode-grid">
          {MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              className="mode-card"
              style={{ ['--accent' as string]: m.accent }}
              onClick={() => pick(m.id)}
            >
              <strong>{m.title}</strong>
              <span>{m.text}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
