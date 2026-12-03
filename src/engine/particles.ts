import { BUBBLE_COLORS } from './colors'
import { H, W } from './grid'
import type { BubblePos, GameEvent, SoloMode } from './game'

interface Particle {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  max: number
  size: number
  color: string
  ring: boolean
}

interface Falling extends BubblePos {
  vx: number
  vy: number
}

interface Floater {
  x: number
  y: number
  text: string
  life: number
  max: number
  color: string
  size: number
}

interface Banner {
  text: string
  life: number
  max: number
  color: string
}

const rnd = (a: number, b: number) => a + Math.random() * (b - a)

/** Effetti solo grafici (particelle, bolle che cadono, testi): non influenzano la partita. */
export class Effects {
  particles: Particle[] = []
  falling: Falling[] = []
  floaters: Floater[] = []
  banner: Banner | null = null
  shake = 0
  flash = 0

  constructor(
    public reduced: boolean,
    private mode: SoloMode,
  ) {}

  private burst(x: number, y: number, color: string, n: number, speed: number): void {
    for (let i = 0; i < n; i++) {
      const a = rnd(0, Math.PI * 2)
      const s = rnd(speed * 0.3, speed)
      this.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: rnd(0.4, 0.9), max: 0.9, size: rnd(2.5, 6), color, ring: false,
      })
    }
  }

  private setBanner(text: string, color: string, seconds: number): void {
    this.banner = { text, life: seconds, max: seconds, color }
  }

  handle(ev: GameEvent): void {
    const calm = this.reduced
    switch (ev.type) {
      case 'pop': {
        let cx = 0
        let cy = 0
        for (const b of ev.bubbles) {
          const color = BUBBLE_COLORS[b.color]
          this.burst(b.x, b.y, color, calm ? 3 : 9, 420)
          if (!calm) this.particles.push({ x: b.x, y: b.y, vx: 0, vy: 0, life: 0.45, max: 0.45, size: 14, color, ring: true })
          cx += b.x
          cy += b.y
        }
        cx /= ev.bubbles.length
        cy /= ev.bubbles.length
        this.floaters.push({ x: cx, y: cy, text: `+${ev.points}`, life: 1.1, max: 1.1, color: '#ffffff', size: 34 })
        if (ev.combo > 1) {
          this.floaters.push({ x: cx, y: cy + 38, text: `COMBO x${ev.combo}`, life: 1.1, max: 1.1, color: '#ffd23f', size: 26 })
        }
        if (!calm) this.shake = Math.max(this.shake, Math.min(9, ev.bubbles.length * 1.2))
        break
      }
      case 'fall':
        for (const b of ev.bubbles) this.falling.push({ ...b, vx: rnd(-90, 90), vy: rnd(-200, 0) })
        break
      case 'big':
        this.setBanner(ev.label, '#ff2bd6', 1.6)
        if (!calm) {
          this.flash = 1
          this.shake = 16
          for (let i = 0; i < Math.min(60, ev.size * 4); i++) {
            this.burst(rnd(60, W - 60), rnd(80, 600), BUBBLE_COLORS[i % BUBBLE_COLORS.length], 1, 380)
          }
        }
        break
      case 'drop':
        if (!calm) this.shake = Math.max(this.shake, 7)
        break
      case 'levelstart':
        this.setBanner(`LIVELLO ${ev.level}`, '#00e5ff', 1.4)
        break
      case 'levelclear':
        this.setBanner(this.mode === 'classic' ? 'LIVELLO COMPLETATO' : 'CAMPO PULITO +500', '#3dff9a', 1.7)
        if (!calm) this.flash = 0.8
        break
      case 'win':
        this.setBanner('VITTORIA!', '#00e5ff', 3)
        break
      case 'lose':
        this.setBanner('GAME OVER', '#ff2bd6', 3)
        break
      default:
        break
    }
  }

  update(dt: number): void {
    for (const p of this.particles) {
      p.x += p.vx * dt
      p.y += p.vy * dt
      p.vy += 500 * dt
      p.vx *= 0.99
      p.life -= dt
    }
    this.particles = this.particles.filter((p) => p.life > 0)

    for (const f of this.falling) {
      f.vy += 1800 * dt
      f.x += f.vx * dt
      f.y += f.vy * dt
    }
    this.falling = this.falling.filter((f) => f.y < H + 80)

    for (const f of this.floaters) {
      f.y -= 50 * dt
      f.life -= dt
    }
    this.floaters = this.floaters.filter((f) => f.life > 0)

    if (this.banner) {
      this.banner.life -= dt
      if (this.banner.life <= 0) this.banner = null
    }
    this.shake *= Math.pow(0.001, dt)
    if (this.shake < 0.2) this.shake = 0
    this.flash = Math.max(0, this.flash - dt * 2)
  }
}
