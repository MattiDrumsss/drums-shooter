import { useCallback, useState } from 'react'
import Starfield from './components/Starfield'
import Loading from './screens/Loading'
import Home from './screens/Home'
import Modes from './screens/Modes'
import Lobby from './screens/Lobby'
import Game from './screens/Game'
import GameOver from './screens/GameOver'
import Profile from './screens/Profile'
import Settings from './screens/Settings'
import Leaderboard from './screens/Leaderboard'
import { usePersistent } from './store/persist'
import {
  DEFAULT_PROFILE,
  DEFAULT_SETTINGS,
  type GameResult,
  type Mode,
  type Profile as P,
  type Screen,
  type Settings as S,
} from './types'

export default function App() {
  const [screen, setScreen] = useState<Screen>('loading')
  const [mode, setMode] = useState<Mode>('classic')
  const [result, setResult] = useState<GameResult | null>(null)
  const [profile, setProfile] = usePersistent<P>('ds.profile', DEFAULT_PROFILE)
  const [settings, setSettings] = usePersistent<S>('ds.settings', DEFAULT_SETTINGS)

  const home = useCallback(() => setScreen('home'), [])
  const onLoaded = useCallback(() => setScreen('home'), [])

  const pickMode = (m: Mode) => {
    setMode(m)
    setScreen(m === 'multiplayer' ? 'lobby' : 'game')
  }

  const finishGame = (r: GameResult) => {
    const gain = 10 + Math.round(r.score / 10) + (r.won ? 50 : 0)
    setResult(r)
    setProfile((p) => ({
      ...p,
      xp: p.xp + gain,
      games: p.games + 1,
      wins: p.wins + (r.won ? 1 : 0),
      losses: p.losses + (r.won ? 0 : 1),
      best: Math.max(p.best, r.score),
    }))
    setScreen('gameover')
  }

  const resetData = () => {
    setProfile(DEFAULT_PROFILE)
    setSettings(DEFAULT_SETTINGS)
  }

  return (
    <div className={`app${settings.reducedFx ? ' reduced' : ''}`}>
      <Starfield still={settings.reducedFx} />
      <div className="screen-wrap" key={screen}>
        {screen === 'loading' && <Loading onDone={onLoaded} />}
        {screen === 'home' && <Home profile={profile} go={setScreen} />}
        {screen === 'modes' && <Modes back={home} pick={pickMode} />}
        {screen === 'lobby' && <Lobby back={home} />}
        {screen === 'game' && <Game mode={mode} settings={settings} exit={home} finish={finishGame} />}
        {screen === 'gameover' && result && (
          <GameOver result={result} profile={profile} retry={() => setScreen('game')} menu={home} />
        )}
        {screen === 'profile' && <Profile profile={profile} setProfile={setProfile} back={home} />}
        {screen === 'settings' && (
          <Settings settings={settings} setSettings={setSettings} resetData={resetData} back={home} />
        )}
        {screen === 'leaderboard' && <Leaderboard profile={profile} back={home} />}
      </div>
    </div>
  )
}
