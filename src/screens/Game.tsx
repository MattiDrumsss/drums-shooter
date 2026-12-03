import { useEffect, useRef, useState, type PointerEvent as RPointerEvent } from 'react'
import Btn from '../components/Btn'
import Icon from '../components/Icons'
import { Game as Engine, type GameEvent } from '../engine/game'
import { Effects } from '../engine/particles'
import { renderGame } from '../engine/render'
import { sfx } from '../engine/audio'
import { H, NEXT_X, NEXT_Y, R, W } from '../engine/grid'
import type { GameResult, Mode, Settings } from '../types'

const MODE_LABEL: Record<Mode, string> = { classic: 'Classic', infinite: 'Infinite', multiplayer: 'Multiplayer' }

export default function Game({ mode, startLevel, settings, exit, finish, onLevelClear }: {
  mode: Mode
  startLevel: number
  settings: Settings
  exit: () => void
  finish: (r: GameResult) => void
  onLevelClear: (level: number) => void
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const engineRef = useRef<Engine | null>(null)
  const [paused, setPaused] = useState(false)
  const [hud, setHud] = useState({ score: 0, level: 1, combo: 0 })

  // Valori sempre aggiornati, letti dal ciclo di gioco senza riavviarlo.
  const pausedRef = useRef(false)
  const settingsRef = useRef(settings)
  const finishRef = useRef(finish)
  const levelClearRef = useRef(onLevelClear)
  pausedRef.current = paused
  settingsRef.current = settings
  finishRef.current = finish
  levelClearRef.current = onLevelClear

  useEffect(() => {
    sfx.setVolumes(settings.sfx / 100, settings.music / 100)
  }, [settings.sfx, settings.music])

  useEffect(() => {
    if (paused) sfx.stopMusic()
    else sfx.startMusic()
  }, [paused])

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!stage || !canvas || !ctx) return

    const solo = mode === 'infinite' ? 'infinite' : 'classic'
    const seed = crypto.getRandomValues(new Uint32Array(1))[0]
    const engine = new Engine(solo, seed, startLevel)
    const fx = new Effects(settingsRef.current.reducedFx, solo)
    engineRef.current = engine

    let scale = 1
    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.max(1, Math.round(stage.clientWidth * d))
      canvas.height = Math.max(1, Math.round(stage.clientHeight * d))
      scale = canvas.width / W
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(stage)

    const handle = (ev: GameEvent) => {
      fx.handle(ev)
      const vib = (ms: number) => {
        if (settingsRef.current.vibration && 'vibrate' in navigator) navigator.vibrate(ms)
      }
      switch (ev.type) {
        case 'shoot': sfx.play('shoot'); break
        case 'swap': sfx.play('swap'); break
        case 'bounce': sfx.play('bounce'); break
        case 'stick': sfx.play('stick'); break
        case 'pop': sfx.play('pop', ev.bubbles.length); vib(15); break
        case 'fall': sfx.play('fall'); break
        case 'big': sfx.play('combo'); vib(60); break
        case 'drop': sfx.play('drop'); vib(30); break
        case 'levelclear':
          sfx.play('level')
          if (solo === 'classic') levelClearRef.current(ev.level)
          break
        case 'win': sfx.play('win'); break
        case 'lose': sfx.play('lose'); vib(120); break
        default: break
      }
    }

    let raf = 0
    let last = performance.now()
    let endTimer = 0
    let finished = false
    let shown = { score: -1, level: -1, combo: -1 }

    const frame = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      if (!pausedRef.current) {
        engine.update(dt)
        for (const ev of engine.events.splice(0)) handle(ev)
        fx.update(dt)
      }

      ctx.setTransform(1, 0, 0, 1, 0, 0)
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.setTransform(scale, 0, 0, scale, 0, 0)
      renderGame(ctx, engine, fx, { scale, showAim: settingsRef.current.aimGuide, time: t / 1000 })

      if (engine.score !== shown.score || engine.level !== shown.level || engine.combo !== shown.combo) {
        shown = { score: engine.score, level: engine.level, combo: engine.combo }
        setHud(shown)
      }

      if ((engine.status === 'won' || engine.status === 'lost') && !finished) {
        endTimer += dt
        if (endTimer > 1.6) {
          finished = true
          finishRef.current({ mode, score: engine.score, level: engine.level, won: engine.status === 'won' })
        }
      }
      raf = requestAnimationFrame(frame)
    }
    raf = requestAnimationFrame(frame)

    const onKey = (e: KeyboardEvent) => {
      sfx.unlock()
      if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
        setPaused((p) => !p)
        return
      }
      if (pausedRef.current) return
      if (e.key === 'ArrowLeft') engine.setAngle(engine.angle + 0.05)
      else if (e.key === 'ArrowRight') engine.setAngle(engine.angle - 0.05)
      else if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'Enter') {
        e.preventDefault()
        engine.shoot()
      } else if (e.key === 's' || e.key === 'S' || e.key === 'ArrowDown') engine.swap()
    }
    const onHide = () => {
      if (document.hidden) setPaused(true)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('visibilitychange', onHide)

    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('visibilitychange', onHide)
      sfx.stopMusic()
      engineRef.current = null
    }
  }, [mode, startLevel])

  const toLogical = (e: RPointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    return { x: ((e.clientX - rect.left) / rect.width) * W, y: ((e.clientY - rect.top) / rect.height) * H }
  }

  const onPointerMove = (e: RPointerEvent<HTMLCanvasElement>) => {
    const eng = engineRef.current
    if (!eng || pausedRef.current) return
    const p = toLogical(e)
    eng.aimAt(p.x, p.y)
  }

  const onPointerDown = (e: RPointerEvent<HTMLCanvasElement>) => {
    sfx.unlock()
    e.currentTarget.setPointerCapture(e.pointerId)
    onPointerMove(e)
  }

  const onPointerUp = (e: RPointerEvent<HTMLCanvasElement>) => {
    const eng = engineRef.current
    if (!eng || pausedRef.current) return
    const p = toLogical(e)
    if (Math.hypot(p.x - NEXT_X, p.y - NEXT_Y) < R * 1.6) {
      eng.swap()
      return
    }
    eng.aimAt(p.x, p.y)
    eng.shoot()
  }

  return (
    <div className="screen game">
      <div className="hud">
        <div className="hud-box"><small>SCORE</small><strong>{hud.score.toLocaleString('it-IT')}</strong></div>
        <div className={`hud-box combo${hud.combo > 1 ? ' hot' : ''}`}><small>COMBO</small><strong>x{Math.max(1, hud.combo)}</strong></div>
        <div className="hud-box mid"><small>{MODE_LABEL[mode]}</small><strong>Liv. {hud.level}</strong></div>
        <button type="button" className="icon-btn hud-pause" onClick={() => setPaused(true)} aria-label="Pausa">
          <Icon name="pause" size={22} />
        </button>
      </div>

      <div className="stage">
        <div className="stage-inner" ref={stageRef}>
          <canvas
            ref={canvasRef}
            style={{ touchAction: 'none', cursor: 'crosshair' }}
            onPointerMove={onPointerMove}
            onPointerDown={onPointerDown}
            onPointerUp={onPointerUp}
            onContextMenu={(e) => e.preventDefault()}
          />
        </div>
      </div>

      {paused && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Pausa">
          <div className="panel stack overlay-box">
            <h2>In pausa</h2>
            <Btn variant="primary" wide icon={<Icon name="play" size={22} />} onClick={() => setPaused(false)}>Riprendi</Btn>
            <Btn variant="ghost" wide icon={<Icon name="home" size={22} />} onClick={exit}>Esci dalla partita</Btn>
          </div>
        </div>
      )}
    </div>
  )
}
