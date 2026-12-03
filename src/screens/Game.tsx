import { useEffect, useRef, useState } from 'react'
import Btn from '../components/Btn'
import { drawPreviewScene } from '../engine/render'
import type { GameResult, Mode, Settings } from '../types'

const MODE_LABEL: Record<Mode, string> = { classic: 'Classic', infinite: 'Infinite', multiplayer: 'Multiplayer' }

export default function Game({ mode, settings, exit, finish }: {
  mode: Mode
  settings: Settings
  exit: () => void
  finish: (r: GameResult) => void
}) {
  const stageRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    const stage = stageRef.current
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!stage || !canvas || !ctx) return

    const render = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2)
      const w = stage.clientWidth
      const h = stage.clientHeight
      canvas.width = w * d
      canvas.height = h * d
      ctx.setTransform(d, 0, 0, d, 0, 0)
      drawPreviewScene(ctx, w, h, settings.aimGuide)
    }
    render()
    const ro = new ResizeObserver(render)
    ro.observe(stage)
    return () => ro.disconnect()
  }, [settings.aimGuide])

  return (
    <div className="screen game">
      <div className="hud">
        <div className="hud-box"><small>Punti</small><strong>0</strong></div>
        <div className="hud-box mid"><small>{MODE_LABEL[mode]}</small><strong>Liv. 1</strong></div>
        <button type="button" className="icon-btn hud-pause" onClick={() => setPaused(true)} aria-label="Pausa">❚❚</button>
      </div>

      <div className="stage">
        <div className="stage-inner" ref={stageRef}>
          <canvas ref={canvasRef} />
          <div className="preview-tag">Anteprima grafica: il motore di gioco arriva nella Fase 3</div>
        </div>
      </div>

      {import.meta.env.DEV && (
        <button type="button" className="dev-btn" onClick={() => finish({ mode, score: 1240, level: 1, won: true })}>
          Solo sviluppo: vai a Game Over
        </button>
      )}

      {paused && (
        <div className="overlay" role="dialog" aria-modal="true" aria-label="Pausa">
          <div className="panel stack overlay-box">
            <h2>In pausa</h2>
            <Btn variant="primary" wide onClick={() => setPaused(false)}>Riprendi</Btn>
            <Btn variant="ghost" wide onClick={exit}>Esci dalla partita</Btn>
          </div>
        </div>
      )}
    </div>
  )
}
