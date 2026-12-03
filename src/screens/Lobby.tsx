import { useState } from 'react'
import Header from '../components/Header'
import Btn from '../components/Btn'

type Tab = 'create' | 'join' | 'quick'

export default function Lobby({ back }: { back: () => void }) {
  const [tab, setTab] = useState<Tab>('create')
  const [code, setCode] = useState('')
  const valid = /^[A-Z0-9]{6}$/.test(code)

  return (
    <div className="screen">
      <div className="content">
        <Header title="Lobby multiplayer" onBack={back} />

        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'create'} className={tab === 'create' ? 'on' : ''} onClick={() => setTab('create')}>Crea stanza</button>
          <button role="tab" aria-selected={tab === 'join'} className={tab === 'join' ? 'on' : ''} onClick={() => setTab('join')}>Entra con codice</button>
          <button role="tab" aria-selected={tab === 'quick'} className={tab === 'quick' ? 'on' : ''} onClick={() => setTab('quick')}>Partita veloce</button>
        </div>

        <section className="panel stack">
          {tab === 'create' && (
            <>
              <p>Crea una stanza privata e invia il codice o il link a un amico.</p>
              <Btn variant="primary" wide disabled>Crea stanza</Btn>
            </>
          )}
          {tab === 'join' && (
            <>
              <label htmlFor="code">Codice stanza (6 caratteri)</label>
              <input
                id="code"
                className="input code"
                value={code}
                maxLength={6}
                autoCapitalize="characters"
                autoComplete="off"
                placeholder="ABC123"
                onChange={(e) => setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, ''))}
              />
              <Btn variant="primary" wide disabled>Entra nella stanza</Btn>
              {code.length > 0 && !valid && <p className="muted">Il codice ha 6 tra lettere e numeri.</p>}
            </>
          )}
          {tab === 'quick' && (
            <>
              <p>Il gioco cerca un avversario disponibile e avvia la partita.</p>
              <Btn variant="primary" wide disabled>Cerca avversario</Btn>
            </>
          )}
          <p className="notice">Il multiplayer online si attiva nella Fase 5, dopo aver collegato Supabase.</p>
        </section>
      </div>
    </div>
  )
}
