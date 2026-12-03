import Logo from '../components/Logo'
import Btn from '../components/Btn'
import Avatar from '../components/Avatar'
import { levelFromXp } from '../store/persist'
import type { Profile, Screen } from '../types'

export default function Home({ profile, go }: { profile: Profile; go: (s: Screen) => void }) {
  return (
    <div className="screen">
      <button type="button" className="chip" onClick={() => go('profile')} aria-label="Apri il profilo">
        <Avatar index={profile.avatar} size={40} />
        <span className="chip-text">
          <strong>{profile.username}</strong>
          <small>Livello {levelFromXp(profile.xp)}</small>
        </span>
      </button>

      <div className="content home">
        <Logo className="logo-big" />
        <nav className="menu" aria-label="Menu principale">
          <Btn variant="primary" wide onClick={() => go('modes')}>PLAY</Btn>
          <Btn wide onClick={() => go('lobby')}>MULTIPLAYER</Btn>
          <Btn wide onClick={() => go('leaderboard')}>LEADERBOARD</Btn>
          <Btn variant="ghost" wide onClick={() => go('settings')}>SETTINGS</Btn>
        </nav>
      </div>
    </div>
  )
}
