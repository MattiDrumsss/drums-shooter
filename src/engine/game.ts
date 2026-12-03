import { Grid, LOSE_ROW, R, SHOOTER_X, SHOOTER_Y, W, type Cell } from './grid'
import { mulberry32 } from './rng'

export const SPEED = 1500
/** Passo fisso della simulazione: stesso risultato su ogni dispositivo. */
export const DT = 1 / 120
export const MIN_ANGLE = 0.17
export const MAX_CLASSIC_LEVEL = 10

export type SoloMode = 'classic' | 'infinite'
export type Status = 'playing' | 'levelclear' | 'won' | 'lost'

export interface BubblePos {
  x: number
  y: number
  color: number
}

export type GameEvent =
  | { type: 'shoot' }
  | { type: 'swap' }
  | { type: 'bounce' }
  | { type: 'stick' }
  | { type: 'drop' }
  | { type: 'pop'; bubbles: BubblePos[]; points: number; combo: number }
  | { type: 'fall'; bubbles: BubblePos[] }
  | { type: 'big'; label: string; size: number }
  | { type: 'levelclear'; level: number; bonus: number }
  | { type: 'levelstart'; level: number }
  | { type: 'win' }
  | { type: 'lose' }

export interface Ball {
  x: number
  y: number
  vx: number
  vy: number
  color: number
  trail: { x: number; y: number }[]
}

/** Un passo di movimento: rimbalzo sulle pareti, contatto col soffitto o con una bolla. */
export function stepBall(grid: Grid, b: { x: number; y: number; vx: number; vy: number }): 'none' | 'bounce' | 'hit' {
  b.x += b.vx * DT
  b.y += b.vy * DT
  let bounced = false
  if (b.x < R) {
    b.x = 2 * R - b.x
    b.vx = -b.vx
    bounced = true
  } else if (b.x > W - R) {
    b.x = 2 * (W - R) - b.x
    b.vx = -b.vx
    bounced = true
  }
  if (b.y <= R) {
    b.y = R
    return 'hit'
  }
  if (grid.hitTest(b.x, b.y)) return 'hit'
  return bounced ? 'bounce' : 'none'
}

export class Game {
  readonly mode: SoloMode
  readonly grid = new Grid()
  level = 1
  score = 0
  combo = 0
  shots = 0
  misses = 0
  status: Status = 'playing'
  current = 0
  next = 0
  ball: Ball | null = null
  angle = Math.PI / 2
  events: GameEvent[] = []
  colorsInPlay = 3
  dropEvery = 0
  private startRows = 4
  private rng: () => number
  private acc = 0
  private clearTimer = 0

  constructor(mode: SoloMode, seed: number, startLevel = 1) {
    this.mode = mode
    this.rng = mulberry32(seed)
    this.startLevel(mode === 'classic' ? Math.max(1, Math.min(MAX_CLASSIC_LEVEL, startLevel)) : 1)
  }

  private configure(level: number): void {
    if (this.mode === 'classic') {
      this.colorsInPlay = Math.min(6, 3 + Math.floor((level - 1) / 2))
      this.startRows = Math.min(9, 4 + Math.floor(level / 2))
      this.dropEvery = level < 3 ? 0 : Math.max(4, 11 - level)
    } else {
      this.colorsInPlay = Math.min(6, 4 + Math.floor((level - 1) / 3))
      this.startRows = 5
      this.dropEvery = Math.max(3, 7 - Math.floor((level - 1) / 2))
    }
  }

  private gen = (prev: number | null): number =>
    prev !== null && this.rng() < 0.42 ? prev : Math.floor(this.rng() * this.colorsInPlay)

  private fillRows(n: number): void {
    // Spinge n righe dall'alto: quelle già presenti scendono.
    for (let i = 0; i < n; i++) this.grid.pushRow(this.gen)
  }

  private pickColor(): number {
    const present = this.grid.colorsPresent()
    const pool = present.length ? present : Array.from({ length: this.colorsInPlay }, (_, i) => i)
    return pool[Math.floor(this.rng() * pool.length)]
  }

  private startLevel(level: number): void {
    this.level = level
    this.configure(level)
    this.grid.clear()
    this.fillRows(this.startRows)
    this.misses = 0
    this.combo = 0
    this.status = 'playing'
    this.ball = null
    this.current = this.pickColor()
    this.next = this.pickColor()
    this.events.push({ type: 'levelstart', level })
  }

  /** Imposta la mira verso un punto del campo (coordinate logiche). */
  aimAt(px: number, py: number): void {
    const dx = px - SHOOTER_X
    const dy = SHOOTER_Y - py
    let a = Math.atan2(dy, dx)
    if (a < 0) a = dx >= 0 ? MIN_ANGLE : Math.PI - MIN_ANGLE
    this.setAngle(a)
  }

  setAngle(a: number): void {
    this.angle = Math.max(MIN_ANGLE, Math.min(Math.PI - MIN_ANGLE, a))
  }

  shoot(): boolean {
    if (this.status !== 'playing' || this.ball) return false
    this.shots++
    this.ball = {
      x: SHOOTER_X,
      y: SHOOTER_Y,
      vx: Math.cos(this.angle) * SPEED,
      vy: -Math.sin(this.angle) * SPEED,
      color: this.current,
      trail: [],
    }
    this.current = this.next
    this.next = this.pickColor()
    this.events.push({ type: 'shoot' })
    if (this.mode === 'infinite') {
      const lv = 1 + Math.floor(this.shots / 25)
      if (lv !== this.level) {
        this.level = lv
        this.configure(lv)
        this.events.push({ type: 'levelstart', level: lv })
      }
    }
    return true
  }

  swap(): void {
    if (this.status !== 'playing' || this.ball) return
    ;[this.current, this.next] = [this.next, this.current]
    this.events.push({ type: 'swap' })
  }

  update(dt: number): void {
    if (this.status === 'levelclear') {
      this.clearTimer -= dt
      if (this.clearTimer <= 0) this.startLevel(this.level + 1)
      return
    }
    if (this.status !== 'playing') return
    this.acc = Math.min(this.acc + dt, 0.1)
    while (this.acc >= DT && this.ball) {
      this.acc -= DT
      const b = this.ball
      b.trail.push({ x: b.x, y: b.y })
      if (b.trail.length > 7) b.trail.shift()
      const r = stepBall(this.grid, b)
      if (r === 'bounce') this.events.push({ type: 'bounce' })
      else if (r === 'hit') this.land()
    }
    if (!this.ball) this.acc = 0
  }

  private pos(c: Cell): BubblePos {
    return { x: this.grid.x(c.row, c.col), y: this.grid.y(c.row), color: this.grid.cells[c.row][c.col] ?? 0 }
  }

  private land(): void {
    const b = this.ball!
    this.ball = null
    const cell = this.grid.nearestEmpty(b.x, b.y)
    if (!cell) {
      this.status = 'lost'
      this.events.push({ type: 'lose' })
      return
    }
    this.grid.cells[cell.row][cell.col] = b.color
    this.events.push({ type: 'stick' })

    const group = this.grid.matchGroup(cell.row, cell.col)
    if (group.length >= 3) {
      const popped = group.map((c) => this.pos(c))
      for (const c of group) this.grid.cells[c.row][c.col] = null
      const falling = this.grid.floating()
      const fell = falling.map((c) => this.pos(c))
      for (const c of falling) this.grid.cells[c.row][c.col] = null

      this.combo++
      const n = popped.length
      const f = fell.length
      const base = n * 10 + Math.max(0, n - 3) * 10 + f * 25 + (f >= 5 ? f * 25 : 0)
      const mult = 1 + 0.2 * Math.min(this.combo - 1, 7)
      const points = Math.round(base * mult)
      this.score += points
      this.events.push({ type: 'pop', bubbles: popped, points, combo: this.combo })
      if (f) this.events.push({ type: 'fall', bubbles: fell })
      const size = n + f
      if (size >= 18) this.events.push({ type: 'big', label: 'ULTRA COMBO!', size })
      else if (size >= 12) this.events.push({ type: 'big', label: 'MEGA COMBO!', size })
      else if (size >= 8) this.events.push({ type: 'big', label: 'BIG COMBO!', size })
    } else {
      this.combo = 0
      this.misses++
      if (this.dropEvery > 0 && this.misses >= this.dropEvery) {
        this.misses = 0
        this.grid.pushRow(this.gen)
        this.events.push({ type: 'drop' })
      }
    }

    if (this.grid.count() === 0) {
      this.boardCleared()
    } else if (this.grid.lowestRow() >= LOSE_ROW) {
      this.status = 'lost'
      this.events.push({ type: 'lose' })
    }
    if (this.status === 'playing') this.fixColors()
  }

  private boardCleared(): void {
    const bonus = 500
    this.score += bonus
    this.events.push({ type: 'levelclear', level: this.level, bonus })
    if (this.mode === 'classic') {
      if (this.level >= MAX_CLASSIC_LEVEL) {
        this.status = 'won'
        this.events.push({ type: 'win' })
      } else {
        this.status = 'levelclear'
        this.clearTimer = 1.8
      }
    } else {
      this.fillRows(4)
    }
  }

  /** Evita colori "morti": il colore da sparare esiste sempre ancora sul campo. */
  private fixColors(): void {
    const present = this.grid.colorsPresent()
    if (!present.length) return
    if (!present.includes(this.current)) this.current = this.pickColor()
    if (!present.includes(this.next)) this.next = this.pickColor()
  }

  /** Percorso previsto del tiro (stessi passi della simulazione) e cella di arrivo. */
  trace(angle: number): { points: { x: number; y: number }[]; cell: Cell | null } {
    const b = { x: SHOOTER_X, y: SHOOTER_Y, vx: Math.cos(angle) * SPEED, vy: -Math.sin(angle) * SPEED }
    const points = [{ x: b.x, y: b.y }]
    let cell: Cell | null = null
    for (let i = 0; i < 400; i++) {
      const r = stepBall(this.grid, b)
      if (r === 'bounce') points.push({ x: b.vx > 0 ? R : W - R, y: b.y })
      else if (r === 'hit') {
        points.push({ x: b.x, y: b.y })
        cell = this.grid.nearestEmpty(b.x, b.y)
        return { points, cell }
      }
    }
    points.push({ x: b.x, y: b.y })
    return { points, cell }
  }
}
