import Header from '../components/Header'
import Icon, { type IconName } from '../components/Icons'
import { MAX_CLASSIC_LEVEL } from '../engine/game'
import type { Mode, Profile } from '../types'

export default function Modes({ profile, back, pick }: { profile: Profile; back: () => void; pick: (m: Mode) => void }) {
  const modes: { id: Mode; title: string; sub: string; info: string; icon: IconName; accent: string }[] = [
    {
      id: 'classic', title: 'CLASSIC', sub: 'Livelli', icon: 'planet', accent: '#b266ff',
      info: `Sbloccati ${profile.classicUnlocked}/${MAX_CLASSIC_LEVEL}`,
    },
    {
      id: 'infinite', title: 'INFINITE', sub: 'Senza fine', icon: 'infinity', accent: '#00e5ff',
      info: profile.infiniteBest > 0 ? `Record ${profile.infiniteBest.toLocaleString('it-IT')}` : 'Nessun record',
    },
    {
      id: 'multiplayer', title: 'MULTIPLAYER', sub: 'Online', icon: 'globe', accent: '#ff2bd6',
      info: 'Sfida un amico',
    },
  ]

  return (
    <div className="screen">
      <div className="content">
        <Header title="Game modes" onBack={back} />
        <div className="mode-grid">
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              className="mode-card"
              style={{ ['--accent' as string]: m.accent }}
              onClick={() => pick(m.id)}
            >
              <span className="mode-icon"><Icon name={m.icon} size={44} /></span>
              <span className="mode-text">
                <strong>{m.title}</strong>
                <span>{m.sub}</span>
                <small>{m.info}</small>
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
