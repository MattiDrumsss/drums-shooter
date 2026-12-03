/** Geometria e logica della griglia esagonale. Unità logiche: il campo è sempre 630 x 980. */
export const R = 30
export const COLS = 10
export const W = R * 2 * COLS + R
export const H = 980
export const ROW_H = R * Math.sqrt(3)
export const LINE_Y = 800
export const LOSE_ROW = 15
export const MAX_ROWS = 18
export const SHOOTER_X = W / 2
export const SHOOTER_Y = 905
export const NEXT_X = SHOOTER_X - 150
export const NEXT_Y = SHOOTER_Y + 25
export const HIT_DIST = R * 1.85

export interface Cell {
  row: number
  col: number
}

export class Grid {
  cells: (number | null)[][]
  /** Alterna a ogni nuova riga in cima, così le bolle esistenti non si spostano di lato. */
  parity = 0

  constructor() {
    this.cells = Array.from({ length: MAX_ROWS }, () => new Array<number | null>(COLS).fill(null))
  }

  clear(): void {
    for (const row of this.cells) row.fill(null)
    this.parity = 0
  }

  offset(row: number): number {
    return (row + this.parity) & 1
  }

  cols(row: number): number {
    return this.offset(row) ? COLS - 1 : COLS
  }

  valid(row: number, col: number): boolean {
    return row >= 0 && row < MAX_ROWS && col >= 0 && col < this.cols(row)
  }

  x(row: number, col: number): number {
    return R + col * 2 * R + (this.offset(row) ? R : 0)
  }

  y(row: number): number {
    return R + row * ROW_H
  }

  at(row: number, col: number): number | null {
    return this.valid(row, col) ? this.cells[row][col] : null
  }

  neighbors(row: number, col: number): Cell[] {
    const cs = this.offset(row) ? [col, col + 1] : [col - 1, col]
    const cand: [number, number][] = [
      [row, col - 1],
      [row, col + 1],
    ]
    for (const dr of [-1, 1]) for (const c of cs) cand.push([row + dr, c])
    const out: Cell[] = []
    for (const [r, c] of cand) if (this.valid(r, c)) out.push({ row: r, col: c })
    return out
  }

  count(): number {
    let n = 0
    for (const row of this.cells) for (const c of row) if (c !== null) n++
    return n
  }

  colorsPresent(): number[] {
    const s = new Set<number>()
    for (const row of this.cells) for (const c of row) if (c !== null) s.add(c)
    return [...s].sort((a, b) => a - b)
  }

  lowestRow(): number {
    for (let r = MAX_ROWS - 1; r >= 0; r--) {
      if (this.cells[r].some((c) => c !== null)) return r
    }
    return -1
  }

  /** Inserisce una nuova riga in cima e spinge giù le altre. */
  pushRow(pick: (prev: number | null) => number): void {
    this.cells.pop()
    this.parity ^= 1
    const row = new Array<number | null>(COLS).fill(null)
    const n = this.cols(0)
    for (let c = 0; c < n; c++) row[c] = pick(c > 0 ? row[c - 1] : null)
    this.cells.unshift(row)
  }

  private hasOccupiedNeighbor(row: number, col: number): boolean {
    return this.neighbors(row, col).some((n) => this.cells[n.row][n.col] !== null)
  }

  /** Cella vuota più vicina al punto, che tocchi il soffitto o un'altra bolla. */
  nearestEmpty(px: number, py: number): Cell | null {
    const base = Math.round((py - R) / ROW_H)
    let best: Cell | null = null
    let bd = Infinity
    for (let row = Math.max(0, base - 2); row <= Math.min(MAX_ROWS - 1, base + 2); row++) {
      const n = this.cols(row)
      for (let col = 0; col < n; col++) {
        if (this.cells[row][col] !== null) continue
        if (row !== 0 && !this.hasOccupiedNeighbor(row, col)) continue
        const dx = this.x(row, col) - px
        const dy = this.y(row) - py
        const d = dx * dx + dy * dy
        if (d < bd) {
          bd = d
          best = { row, col }
        }
      }
    }
    return best
  }

  /** Vero se il punto è abbastanza vicino a una bolla da toccarla. */
  hitTest(px: number, py: number): boolean {
    const base = Math.round((py - R) / ROW_H)
    const lim = HIT_DIST * HIT_DIST
    for (let row = Math.max(0, base - 2); row <= Math.min(MAX_ROWS - 1, base + 2); row++) {
      const n = this.cols(row)
      for (let col = 0; col < n; col++) {
        if (this.cells[row][col] === null) continue
        const dx = this.x(row, col) - px
        const dy = this.y(row) - py
        if (dx * dx + dy * dy < lim) return true
      }
    }
    return false
  }

  /** Bolle collegate dello stesso colore. */
  matchGroup(row: number, col: number): Cell[] {
    const color = this.cells[row][col]
    if (color === null) return []
    const seen = new Set<number>([row * COLS + col])
    const out: Cell[] = [{ row, col }]
    for (let i = 0; i < out.length; i++) {
      for (const n of this.neighbors(out[i].row, out[i].col)) {
        const k = n.row * COLS + n.col
        if (!seen.has(k) && this.cells[n.row][n.col] === color) {
          seen.add(k)
          out.push(n)
        }
      }
    }
    return out
  }

  /** Bolle non più collegate al soffitto (cadono). */
  floating(): Cell[] {
    const seen = new Set<number>()
    const stack: Cell[] = []
    for (let c = 0; c < this.cols(0); c++) {
      if (this.cells[0][c] !== null) {
        seen.add(c)
        stack.push({ row: 0, col: c })
      }
    }
    while (stack.length) {
      const cur = stack.pop()!
      for (const n of this.neighbors(cur.row, cur.col)) {
        const k = n.row * COLS + n.col
        if (!seen.has(k) && this.cells[n.row][n.col] !== null) {
          seen.add(k)
          stack.push(n)
        }
      }
    }
    const out: Cell[] = []
    for (let r = 0; r < MAX_ROWS; r++) {
      for (let c = 0; c < this.cols(r); c++) {
        if (this.cells[r][c] !== null && !seen.has(r * COLS + c)) out.push({ row: r, col: c })
      }
    }
    return out
  }
}
