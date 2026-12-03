import Logo from '../components/Logo'
import Btn from '../components/Btn'
import Avatar from '../components/Avatar'
import Icon from '../components/Icons'
import { levelFromXp, levelProgress } from '../store/persist'
import type { Profile, Screen } from '../types'

export default function Home({ profile, go }: { profile: Profile; go: (s: Screen) => void }) {
  return (
    <div className="screen home-screen">
      <img className="mascot" src="/mascot.webp" alt="" draggable={false} />

      <button type="button" className="profile-card" onClick={() => go('profile')} aria-label="Apri il profilo">
        <Avatar index={profile.avatar} size={56} />
        <span className="pc-body">
          <span className="pc-name"><Icon name="crown" size={16} />{profile.username}</span>
          <small>Livello {levelFromXp(profile.xp)}</small>
          <span className="xpbar"><span style={{ width: `${levelProgress(profile.xp) * 100}%` }} /></span>
        </span>
        <span className="pc-xp">{profile.xp.toLocaleString('it-IT')} XP</span>
      </button>

      <div className="content home">
        <Logo className="logo-big" />
        <nav className="menu" aria-label="Menu principale">
          <Btn variant="primary" wide icon={<Icon name="play" size={28} />} onClick={() => go('modes')}>PLAY</Btn>
          <Btn wide icon={<Icon name="users" size={22} />} onClick={() => go('lobby')}>MULTIPLAYER</Btn>
          <Btn wide icon={<Icon name="trophy" size={22} />} onClick={() => go('leaderboard')}>LEADERBOARD</Btn>
          <Btn wide icon={<Icon name="gear" size={22} />} onClick={() => go('settings')}>SETTINGS</Btn>
        </nav>
        <div className="top-score">
          <Icon name="crown" size={22} />
          <span>TOP SCORE</span>
          <strong>{profile.best.toLocaleString('it-IT')}</strong>
        </div>
      </div>

      <p className="tagline" aria-hidden="true">SHOOT. <b className="t2">MATCH.</b> <b className="t3">WIN.</b></p>
    </div>
  )
}
