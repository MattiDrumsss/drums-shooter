import { useState } from 'react'
import Header from '../components/Header'
import Btn from '../components/Btn'
import type { Settings as S } from '../types'

export default function Settings({ settings, setSettings, resetData, back }: {
  settings: S
  setSettings: (f: (s: S) => S) => void
  resetData: () => void
  back: () => void
}) {
  const [confirm, setConfirm] = useState(false)
  const set = <K extends keyof S>(k: K, v: S[K]) => setSettings((s) => ({ ...s, [k]: v }))

  return (
    <div className="screen">
      <div className="content">
        <Header title="Impostazioni" onBack={back} />

        <section className="panel stack">
          <label className="setting" htmlFor="music">
            <span>Musica <b>{settings.music}%</b></span>
            <input id="music" type="range" min={0} max={100} value={settings.music} onChange={(e) => set('music', Number(e.target.value))} />
          </label>
          <label className="setting" htmlFor="sfx">
            <span>Effetti sonori <b>{settings.sfx}%</b></span>
            <input id="sfx" type="range" min={0} max={100} value={settings.sfx} onChange={(e) => set('sfx', Number(e.target.value))} />
          </label>
        </section>

        <section className="panel stack">
          <label className="toggle"><span>Linea di mira</span>
            <input type="checkbox" checked={settings.aimGuide} onChange={(e) => set('aimGuide', e.target.checked)} /></label>
          <label className="toggle"><span>Vibrazione (telefono)</span>
            <input type="checkbox" checked={settings.vibration} onChange={(e) => set('vibration', e.target.checked)} /></label>
          <label className="toggle"><span>Effetti ridotti (meno animazioni)</span>
            <input type="checkbox" checked={settings.reducedFx} onChange={(e) => set('reducedFx', e.target.checked)} /></label>
        </section>

        <section className="panel stack">
          <h2>Dati</h2>
          {!confirm ? (
            <Btn variant="ghost" wide onClick={() => setConfirm(true)}>Cancella profilo e statistiche</Btn>
          ) : (
            <>
              <p>Profilo, XP e record su questo dispositivo verranno cancellati.</p>
              <Btn variant="primary" wide onClick={() => { resetData(); setConfirm(false) }}>Sì, cancella tutto</Btn>
              <Btn variant="ghost" wide onClick={() => setConfirm(false)}>Annulla</Btn>
            </>
          )}
        </section>
      </div>
    </div>
  )
}
