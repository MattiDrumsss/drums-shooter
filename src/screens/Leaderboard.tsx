import { useState } from 'react'
import Header from '../components/Header'
import Avatar from '../components/Avatar'
import type { Profile } from '../types'

export default function Leaderboard({ profile, back }: { profile: Profile; back: () => void }) {
  const [tab, setTab] = useState<'global' | 'friends'>('global')
  return (
    <div className="screen">
      <div className="content">
        <Header title="Classifica" onBack={back} />
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'global'} className={tab === 'global' ? 'on' : ''} onClick={() => setTab('global')}>Globale</button>
          <button role="tab" aria-selected={tab === 'friends'} className={tab === 'friends' ? 'on' : ''} onClick={() => setTab('friends')}>Amici</button>
        </div>
        <section className="panel stack">
          <div className="row-item me">
            <span className="rank">–</span>
            <Avatar index={profile.avatar} size={40} />
            <strong>{profile.username}</strong>
            <span className="grow" />
            <span className="score">{profile.best.toLocaleString('it-IT')}</span>
          </div>
          <p className="notice">
            {tab === 'global'
              ? 'La classifica globale si collega nella Fase 5. Per ora vedi il tuo record personale.'
              : 'La classifica amici (con codice amico) arriva nella Fase 5.'}
          </p>
        </section>
      </div>
    </div>
  )
}
