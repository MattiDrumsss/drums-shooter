/** Colori delle bolle: ben distinguibili tra loro. */
export const BUBBLE_COLORS = ['#00e5ff', '#ff2bd6', '#9d6bff', '#ffd23f', '#3dff9a', '#ff6b4a'] as const

function shade(hex: string, f: number): string {
  const n = parseInt(hex.slice(1), 16)
  const k = (v: number) => Math.round(Math.max(0, Math.min(255, v * f)))
  return `rgb(${k((n >> 16) & 255)},${k((n >> 8) & 255)},${k(n & 255)})`
}

/** Disegna una bolla 3D lucida con glow, ombra interna e riflesso. */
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
  ctx.arc(x, y, r, 0, Math.PI * 2)
  ctx.fill()
  ctx.shadowBlur = 0
  ctx.strokeStyle = 'rgba(255,255,255,0.22)'
  ctx.lineWidth = Math.max(1, r * 0.06)
  ctx.stroke()
  ctx.fillStyle = 'rgba(255,255,255,0.6)'
  ctx.beginPath()
  ctx.ellipse(x - r * 0.32, y - r * 0.42, r * 0.3, r * 0.16, -0.6, 0, Math.PI * 2)
  ctx.fill()
  ctx.restore()
}

function seeded(seed: number): () => number {
  let a = seed
  return () => {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Anteprima del campo di gioco (layout definitivo, senza logica di gioco: arriva nella Fase 3). */
export function drawPreviewScene(ctx: CanvasRenderingContext2D, w: number, h: number, showAim: boolean): void {
  ctx.clearRect(0, 0, w, h)
  const cols = 10
  const r = w / (cols * 2 + 1)
  const rnd = seeded(7)

  for (let row = 0; row < 7; row++) {
    const count = row % 2 === 0 ? cols : cols - 1
    for (let c = 0; c < count; c++) {
      const x = r + c * r * 2 + (row % 2 === 0 ? 0 : r)
      const y = r + row * r * Math.sqrt(3)
      drawBubble(ctx, x, y, r - 1, BUBBLE_COLORS[Math.floor(rnd() * BUBBLE_COLORS.length)])
    }
  }

  const lineY = h * 0.8
  ctx.save()
  ctx.strokeStyle = 'rgba(255,43,214,0.85)'
  ctx.shadowColor = '#ff2bd6'
  ctx.shadowBlur = 10
  ctx.setLineDash([10, 8])
  ctx.lineWidth = 2
  ctx.beginPath()
  ctx.moveTo(0, lineY)
  ctx.lineTo(w, lineY)
  ctx.stroke()
  ctx.restore()

  const sx = w / 2
  const sy = h - r * 2.4

  if (showAim) {
    ctx.save()
    ctx.strokeStyle = 'rgba(0,229,255,0.9)'
    ctx.shadowColor = '#00e5ff'
    ctx.shadowBlur = 8
    ctx.setLineDash([2, 14])
    ctx.lineCap = 'round'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(sx, sy)
    ctx.lineTo(sx + h * 0.16, sy - h * 0.46)
    ctx.stroke()
    ctx.restore()
  }

  ctx.save()
  ctx.strokeStyle = 'rgba(157,107,255,0.9)'
  ctx.shadowColor = '#8a2be2'
  ctx.shadowBlur = 14
  ctx.lineWidth = 3
  ctx.beginPath()
  ctx.arc(sx, sy, r * 1.55, Math.PI * 0.9, Math.PI * 2.1)
  ctx.stroke()
  ctx.restore()

  drawBubble(ctx, sx, sy, r - 1, BUBBLE_COLORS[0])
  drawBubble(ctx, sx - r * 4, sy + r * 0.5, (r - 1) * 0.7, BUBBLE_COLORS[3])
}
