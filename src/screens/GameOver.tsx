import Btn from '../components/Btn'
import Icon from '../components/Icons'
import type { GameResult, Profile } from '../types'

const MODE_LABEL = { classic: 'Classic', infinite: 'Infinite', multiplayer: 'Multiplayer' } as const

export default function GameOver({ result, profile, retry, menu }: {
  result: GameResult
  profile: Profile
  retry: () => void
  menu: () => void
}) {
  const modeBest = result.mode === 'infinite' ? profile.infiniteBest : profile.classicBest
  const record = result.score > 0 && result.score >= modeBest
  return (
    <div className="screen center">
      <div className="content">
        <Icon name="crown" size={54} className="go-crown" />
        <h1 className={`result ${result.won ? 'win' : 'lose'}`}>{result.won ? 'VITTORIA' : 'GAME OVER'}</h1>
        <section className="panel stack center-text">
          <small className="muted">Il tuo punteggio</small>
          <div className="big-score">{result.score.toLocaleString('it-IT')}</div>
          {record && <p className="record">Nuovo record {MODE_LABEL[result.mode]}!</p>}
          <div className="stat-grid">
            <div className="stat"><strong>{result.level}</strong><span>Livello</span></div>
            <div className="stat"><strong>{modeBest.toLocaleString('it-IT')}</strong><span>Record {MODE_LABEL[result.mode]}</span></div>
            <div className="stat"><strong>{profile.wins}/{profile.games}</strong><span>Vittorie</span></div>
          </div>
        </section>
        <div className="go-buttons">
          <Btn variant="primary" icon={<Icon name="retry" size={22} />} onClick={retry}>RIPROVA</Btn>
          <Btn variant="ghost" icon={<Icon name="home" size={22} />} onClick={menu}>MENU</Btn>
        </div>
      </div>
    </div>
  )
}
