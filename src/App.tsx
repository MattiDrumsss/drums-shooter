import { useCallback, useState } from 'react'
import Starfield from './components/Starfield'
import Loading from './screens/Loading'
import Home from './screens/Home'
import Modes from './screens/Modes'
import Levels from './screens/Levels'
import Lobby from './screens/Lobby'
import Game from './screens/Game'
import GameOver from './screens/GameOver'
import Profile from './screens/Profile'
import Settings from './screens/Settings'
import Leaderboard from './screens/Leaderboard'
import { MAX_CLASSIC_LEVEL } from './engine/game'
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
  const [startLevel, setStartLevel] = useState(1)
  const [result, setResult] = useState<GameResult | null>(null)
  const [profile, setProfile] = usePersistent<P>('ds.profile', DEFAULT_PROFILE)
  const [settings, setSettings] = usePersistent<S>('ds.settings', DEFAULT_SETTINGS)

  const home = useCallback(() => setScreen('home'), [])
  const onLoaded = useCallback(() => setScreen('home'), [])

  const pickMode = (m: Mode) => {
    setMode(m)
    if (m === 'classic') setScreen('levels')
    else if (m === 'infinite') {
      setStartLevel(1)
      setScreen('game')
    } else setScreen('lobby')
  }

  const startClassic = (level: number) => {
    setMode('classic')
    setStartLevel(level)
    setScreen('game')
  }

  /** Ogni livello Classic completato sblocca il successivo. */
  const unlockAfter = useCallback(
    (level: number) => {
      setProfile((p) => ({ ...p, classicUnlocked: Math.max(p.classicUnlocked, Math.min(MAX_CLASSIC_LEVEL, level + 1)) }))
    },
    [setProfile],
  )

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
      classicBest: r.mode === 'classic' ? Math.max(p.classicBest, r.score) : p.classicBest,
      infiniteBest: r.mode === 'infinite' ? Math.max(p.infiniteBest, r.score) : p.infiniteBest,
      infiniteLevel: r.mode === 'infinite' ? Math.max(p.infiniteLevel, r.level) : p.infiniteLevel,
    }))
    setScreen('gameover')
  }

  const resetData = () => {
    setProfile(DEFAULT_PROFILE)
    setSettings(DEFAULT_SETTINGS)
  }

  return (
    <div className={`app${settings.reducedFx ? ' reduced' : ''}`}>
      <div className="planet p1" aria-hidden="true" />
      <div className="planet p2" aria-hidden="true" />
      <Starfield still={settings.reducedFx} />
      <div className="screen-wrap" key={screen}>
        {screen === 'loading' && <Loading onDone={onLoaded} />}
        {screen === 'home' && <Home profile={profile} go={setScreen} />}
        {screen === 'modes' && <Modes profile={profile} back={home} pick={pickMode} />}
        {screen === 'levels' && <Levels profile={profile} back={() => setScreen('modes')} start={startClassic} />}
        {screen === 'lobby' && <Lobby back={home} />}
        {screen === 'game' && (
          <Game
            mode={mode}
            startLevel={startLevel}
            settings={settings}
            exit={() => setScreen(mode === 'classic' ? 'levels' : 'home')}
            finish={finishGame}
            onLevelClear={unlockAfter}
          />
        )}
        {screen === 'gameover' && result && (
          <GameOver
            result={result}
            profile={profile}
            retry={() => setScreen('game')}
            menu={() => setScreen(result.mode === 'classic' ? 'levels' : 'home')}
          />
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
