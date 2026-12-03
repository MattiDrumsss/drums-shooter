import Btn from '../components/Btn'
import Logo from '../components/Logo'
import type { GameResult, Profile } from '../types'

export default function GameOver({ result, profile, retry, menu }: {
  result: GameResult
  profile: Profile
  retry: () => void
  menu: () => void
}) {
  const record = result.score > 0 && result.score >= profile.best
  return (
    <div className="screen center">
      <div className="content">
        <Logo className="logo-small" />
        <h1 className={`result ${result.won ? 'win' : 'lose'}`}>{result.won ? 'VITTORIA' : 'GAME OVER'}</h1>
        <section className="panel stack center-text">
          <div className="big-score">{result.score.toLocaleString('it-IT')}</div>
          {record && <p className="record">Nuovo record personale!</p>}
          <div className="stat-grid">
            <div className="stat"><strong>{result.level}</strong><span>Livello</span></div>
            <div className="stat"><strong>{profile.best.toLocaleString('it-IT')}</strong><span>Record</span></div>
            <div className="stat"><strong>{profile.wins}/{profile.games}</strong><span>Vittorie</span></div>
          </div>
        </section>
        <Btn variant="primary" wide onClick={retry}>RIPROVA</Btn>
        <Btn variant="ghost" wide onClick={menu}>MENU</Btn>
      </div>
    </div>
  )
}
