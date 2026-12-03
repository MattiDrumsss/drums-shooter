import Header from '../components/Header'
import Icon from '../components/Icons'
import { BUBBLE_COLORS } from '../engine/colors'
import { MAX_CLASSIC_LEVEL } from '../engine/game'
import type { Profile } from '../types'

export default function Levels({ profile, back, start }: { profile: Profile; back: () => void; start: (level: number) => void }) {
  const levels = Array.from({ length: MAX_CLASSIC_LEVEL }, (_, i) => i + 1)
  return (
    <div className="screen">
      <div className="content">
        <Header title="Classic" onBack={back} />
        <p className="muted">Svuota il campo per passare al livello dopo. Ogni livello ha più colori e il soffitto scende più in fretta.</p>

        <div className="level-grid">
          {levels.map((n) => {
            const locked = n > profile.classicUnlocked
            const colors = Math.min(6, 3 + Math.floor((n - 1) / 2))
            return (
              <button
                key={n}
                type="button"
                className={`level-btn${locked ? ' locked' : ''}${n === profile.classicUnlocked ? ' current' : ''}`}
                disabled={locked}
                onClick={() => start(n)}
                aria-label={locked ? `Livello ${n} bloccato` : `Livello ${n}`}
              >
                {locked ? <Icon name="lock" size={26} /> : <strong>{n}</strong>}
                <span className="dots" aria-hidden="true">
                  {BUBBLE_COLORS.slice(0, colors).map((c) => <i key={c} style={{ background: c }} />)}
                </span>
              </button>
            )
          })}
        </div>

        <div className="panel stat-row">
          <div className="stat"><strong>{profile.classicBest.toLocaleString('it-IT')}</strong><span>Record Classic</span></div>
          <div className="stat"><strong>{profile.classicUnlocked}/{MAX_CLASSIC_LEVEL}</strong><span>Livelli sbloccati</span></div>
        </div>
      </div>
    </div>
  )
}
