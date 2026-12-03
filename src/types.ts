export type Screen =
  | 'loading'
  | 'home'
  | 'modes'
  | 'lobby'
  | 'game'
  | 'gameover'
  | 'profile'
  | 'settings'
  | 'leaderboard'

export type Mode = 'classic' | 'infinite' | 'multiplayer'

export interface Profile {
  username: string
  avatar: number
  xp: number
  games: number
  wins: number
  losses: number
  best: number
}

export interface Settings {
  music: number
  sfx: number
  vibration: boolean
  reducedFx: boolean
  aimGuide: boolean
}

export interface GameResult {
  mode: Mode
  score: number
  level: number
  won: boolean
}

export const DEFAULT_PROFILE: Profile = {
  username: 'Ospite',
  avatar: 0,
  xp: 0,
  games: 0,
  wins: 0,
  losses: 0,
  best: 0,
}

export const DEFAULT_SETTINGS: Settings = {
  music: 70,
  sfx: 80,
  vibration: true,
  reducedFx: false,
  aimGuide: true,
}
