import Header from '../components/Header'
import Avatar, { AVATARS } from '../components/Avatar'
import { levelFromXp, levelProgress, xpForLevel } from '../store/persist'
import type { Profile as P } from '../types'

export default function Profile({ profile, setProfile, back }: { profile: P; setProfile: (f: (p: P) => P) => void; back: () => void }) {
  const level = levelFromXp(profile.xp)
  const stats: [string, string][] = [
    ['Partite', String(profile.games)],
    ['Vinte', String(profile.wins)],
    ['Perse', String(profile.losses)],
    ['Record', profile.best.toLocaleString('it-IT')],
  ]

  return (
    <div className="screen">
      <div className="content">
        <Header title="Profilo" onBack={back} />

        <section className="panel stack">
          <div className="profile-top">
            <Avatar index={profile.avatar} size={72} />
            <div className="grow">
              <label htmlFor="username">Username</label>
              <input
                id="username"
                className="input"
                value={profile.username}
                maxLength={14}
                autoComplete="off"
                onChange={(e) => setProfile((p) => ({ ...p, username: e.target.value }))}
                onBlur={() => setProfile((p) => ({ ...p, username: p.username.trim() || 'Ospite' }))}
              />
            </div>
          </div>

          <div>
            <div className="xp-head">
              <strong>Livello {level}</strong>
              <small>{profile.xp - xpForLevel(level)} / {xpForLevel(level + 1) - xpForLevel(level)} XP</small>
            </div>
            <div className="loadbar"><div className="loadbar-fill" style={{ width: `${levelProgress(profile.xp) * 100}%` }} /></div>
          </div>
        </section>

        <section className="panel">
          <h2>Avatar</h2>
          <div className="avatar-grid">
            {AVATARS.map((_, i) => (
              <button
                key={i}
                type="button"
                className={`avatar-pick${profile.avatar === i ? ' on' : ''}`}
                aria-label={`Avatar ${i + 1}`}
                aria-pressed={profile.avatar === i}
                onClick={() => setProfile((p) => ({ ...p, avatar: i }))}
              >
                <Avatar index={i} size={52} />
              </button>
            ))}
          </div>
        </section>

        <section className="panel">
          <h2>Statistiche</h2>
          <div className="stat-grid">
            {stats.map(([k, v]) => (
              <div key={k} className="stat"><strong>{v}</strong><span>{k}</span></div>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
