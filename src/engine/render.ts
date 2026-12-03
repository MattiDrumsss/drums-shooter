import { BUBBLE_COLORS } from './colors'
import type { Effects } from './particles'
import type { Game } from './game'
import { H, LINE_Y, NEXT_X, NEXT_Y, R, SHOOTER_X, SHOOTER_Y, W } from './grid'

const TAU = Math.PI * 2

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16)
  const k = (v: number) => Math.round(Math.max(0, Math.min(255, v * f)))
  return `rgb(${k((n >> 16) & 255)},${k((n >> 8) & 255)},${k(n & 255)})`
}

/** Bolla 3D lucida con glow, ombra interna e riflesso. */
export function drawBubble(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  ctx.save()
  ctx.shadowColor = color
  ctx.shadowBlur = r * 0.7
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.08, x, y, r)
  g.addColorStop(0, '#ffffff')
  g.addColorStop(0.2, color)
  g.addColorStop(1, shade(color, 0.32))
  ctx.fillStyle = g
  ctx.beginPath()
  ctx.arc(x, y, r, 0, TAU)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = Math.max(1, r * 0.06)
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.beginPath()
  ctx.ellipse(x - r * 0.32, y - r * 0.42, r * 0.3, r * 0.16, -0.6, 0, TAU)
  ctx.fill()
  ctx.restore()
}

// Le bolle vengono disegnate una volta sola su una piccola tela e poi copiate: molto più veloce.
const sprites = new Map<string, HTMLCanvasElement>()

function sprite(color: string, rPx: number): HTMLCanvasElement {
  const key = `${color}|${Math.round(rPx)}`
  let s = sprites.get(key)
  if (!s) {
    if (sprites.size > 60) sprites.clear()
    const pad = Math.ceil(rPx * 0.9)
    const size = Math.ceil(rPx * 2 + pad * 2)
    s = document.createElement('canvas')
    s.width = size
    s.height = size
    const c = s.getContext('2d')
    if (c) drawBubble(c, size / 2, size / 2, rPx - 1, color)
    sprites.set(key, s)
  }
  return s
}

function put(ctx: CanvasRenderingContext2D, colorIdx: number, x: number, y: number, r: number, sc: number): void {
  const s = sprite(BUBBLE_COLORS[colorIdx], R * sc)
  const d = (s.width / sc) * (r / R)
  ctx.drawImage(s, x - d / 2, y - d / 2, d, d)
}

export interface RenderOpts {
  scale: number
  showAim: boolean
  time: number
}

export function renderGame(ctx: CanvasRenderingContext2D, g: Game, fx: Effects, o: RenderOpts): void {
  const { scale: sc, time } = o
  ctx.save()
  if (fx.shake > 0) ctx.translate((Math.random() - 0.5) * fx.shake, (Math.random() - 0.5) * fx.shake)

  // soffitto e indicatore della prossima discesa
  const ceil = ctx.createLinearGradient(0, 0, W, 0)
  ceil.addColorStop(0, '#00e5ff')
  ceil.addColorStop(1, '#ff2bd6')
  ctx.fillStyle = ceil
  ctx.globalAlpha = 0.8
  ctx.fillRect(0, 0, W, 4)
  ctx.globalAlpha = 1
  if (g.dropEvery > 0) {
    const gap = 22
    const x0 = W / 2 - ((g.dropEvery - 1) * gap) / 2
    for (let i = 0; i < g.dropEvery; i++) {
      ctx.beginPath()
      ctx.arc(x0 + i * gap, 12, 5, 0, TAU)
      if (i < g.misses) {
        ctx.fillStyle = '#ff2bd6'
        ctx.shadowColor = '#ff2bd6'
        ctx.shadowBlur = 8
        ctx.fill()
        ctx.shadowBlur = 0
      } else {
        ctx.strokeStyle = 'rgba(255,255,255,0.4)'
        ctx.lineWidth = 1.5
        ctx.stroke()
      }
    }
  }

  // bolle
  const grid = g.grid
  for (let row = 0; row < grid.cells.length; row++) {
    const n = grid.cols(row)
    for (let col = 0; col < n; col++) {
      const c = grid.cells[row][col]
      if (c !== null) put(ctx, c, grid.x(row, col), grid.y(row), R, sc)
    }
  }

  // linea limite
  const danger = grid.lowestRow() >= 11
  ctx.save()
  ctx.strokeStyle = '#ff2bd6'
  ctx.globalAlpha = danger ? 0.5 + 0.5 * Math.sin(time * 8) : 0.8
  ctx.shadowColor = '#ff2bd6'
  ctx.shadowBlur = 10
  ctx.setLineDash([12, 9])
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.moveTo(0, LINE_Y)
  ctx.lineTo(W, LINE_Y)
  ctx.stroke()
  ctx.restore()

  // bolle che cadono
  for (const f of fx.falling) put(ctx, f.color, f.x, f.y, R, sc)

  // mira
  if (o.showAim && g.status === 'playing' && !g.ball) {
    const t = g.trace(g.angle)
    ctx.save()
    ctx.strokeStyle = 'rgba(0,229,255,0.9)'
    ctx.shadowColor = '#00e5ff'
    ctx.shadowBlur = 8
    ctx.lineWidth = 5
    ctx.lineCap = 'round'
    ctx.setLineDash([1, 22])
    ctx.lineDashOffset = -time * 40
    ctx.beginPath()
    t.points.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)))
    ctx.stroke()
    if (t.cell) {
      ctx.setLineDash([6, 6])
      ctx.lineWidth = 2.5
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'
      ctx.shadowBlur = 0
      ctx.beginPath()
      ctx.arc(grid.x(t.cell.row, t.cell.col), grid.y(t.cell.row), R - 3, 0, TAU)
      ctx.stroke()
    }
    ctx.restore()
  }

  // cannone
  ctx.save()
  ctx.translate(SHOOTER_X, SHOOTER_Y)
  ctx.rotate(Math.PI / 2 - g.angle)
  const barrel = ctx.createLinearGradient(-R * 0.55, 0, R * 0.55, 0)
  barrel.addColorStop(0, '#2a0b66')
  barrel.addColorStop(0.5, '#8a2be2')
  barrel.addColorStop(1, '#2a0b66')
  ctx.fillStyle = barrel
  ctx.strokeStyle = '#00e5ff'
  ctx.shadowColor = '#8a2be2'
  ctx.shadowBlur = 14
  ctx.lineWidth = 2.5
  ctx.beginPath()
  ctx.roundRect(-R * 0.55, -R * 2.3, R * 1.1, R * 1.9, 8)
  ctx.fill()
  ctx.stroke()
  ctx.restore()

  ctx.save()
  ctx.strokeStyle = 'rgba(157,107,255,0.95)'
  ctx.shadowColor = '#8a2be2'
  ctx.shadowBlur = 14
  ctx.lineWidth = 4
  ctx.beginPath()
  ctx.arc(SHOOTER_X, SHOOTER_Y, R * 1.6, Math.PI * 0.85, Math.PI * 2.15)
  ctx.stroke()
  ctx.restore()

  if (g.status === 'playing') put(ctx, g.current, SHOOTER_X, SHOOTER_Y, R, sc)

  // prossima bolla
  ctx.save()
  ctx.fillStyle = 'rgba(154,147,201,0.95)'
  ctx.font = '700 16px Orbitron, sans-serif'
  ctx.textAlign = 'center'
  ctx.fillText('NEXT', NEXT_X, NEXT_Y - R * 0.95)
  ctx.restore()
  if (g.status === 'playing') put(ctx, g.next, NEXT_X, NEXT_Y, R * 0.72, sc)

  // bolla in volo
  if (g.ball) {
    const b = g.ball
    b.trail.forEach((p, i) => {
      ctx.globalAlpha = ((i + 1) / b.trail.length) * 0.35
      put(ctx, b.color, p.x, p.y, R * (0.4 + 0.5 * ((i + 1) / b.trail.length)), sc)
    })
    ctx.globalAlpha = 1
    put(ctx, b.color, b.x, b.y, R, sc)
  }

  // particelle
  ctx.save()
  ctx.globalCompositeOperation = 'lighter'
  for (const p of fx.particles) {
    const a = Math.max(0, p.life / p.max)
    ctx.globalAlpha = a
    if (p.ring) {
      ctx.strokeStyle = p.color
      ctx.lineWidth = 3
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size + (1 - a) * 50, 0, TAU)
      ctx.stroke()
    } else {
      ctx.fillStyle = p.color
      ctx.beginPath()
      ctx.arc(p.x, p.y, p.size * (0.4 + 0.6 * a), 0, TAU)
      ctx.fill()
    }
  }
  ctx.restore()

  // punteggi fluttuanti
  ctx.save()
  ctx.textAlign = 'center'
  for (const f of fx.floaters) {
    ctx.globalAlpha = Math.min(1, f.life / 0.4)
    ctx.font = `900 ${f.size}px Orbitron, sans-serif`
    ctx.fillStyle = f.color
    ctx.shadowColor = '#8a2be2'
    ctx.shadowBlur = 10
    ctx.fillText(f.text, f.x, f.y, W - 40)
  }
  ctx.restore()

  // scritta grande
  if (fx.banner) {
    const b = fx.banner
    const age = b.max - b.life
    ctx.save()
    ctx.globalAlpha = Math.min(1, b.life / 0.4, age / 0.12 + 0.001)
    const k = 1 + 0.25 * (1 - Math.min(1, age / 0.25))
    ctx.font = `900 ${Math.round(46 * k)}px Orbitron, sans-serif`
    ctx.textAlign = 'center'
    ctx.fillStyle = '#ffffff'
    ctx.strokeStyle = b.color
    ctx.lineWidth = 4
    ctx.shadowColor = b.color
    ctx.shadowBlur = 26
    ctx.strokeText(b.text, W / 2, H * 0.4, W - 40)
    ctx.fillText(b.text, W / 2, H * 0.4, W - 40)
    ctx.restore()
  }

  ctx.restore()

  if (fx.flash > 0) {
    ctx.save()
    ctx.globalCompositeOperation = 'lighter'
    ctx.fillStyle = `rgba(157,107,255,${fx.flash * 0.3})`
    ctx.fillRect(0, 0, W, H)
    ctx.restore()
  }
}
