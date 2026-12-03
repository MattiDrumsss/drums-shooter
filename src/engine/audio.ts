/** Suoni generati con Web Audio: nessun file da scaricare, nessun problema di licenze. */
interface ToneOpts {
  type?: OscillatorType
  vol?: number
  slideTo?: number
  delay?: number
  attack?: number
  music?: boolean
}

type AC = typeof AudioContext

class SoundFX {
  private ctx: AudioContext | null = null
  sfxVol = 0.8
  musicVol = 0.7
  private musicTimer: number | undefined
  private step = 0

  private ensure(): AudioContext | null {
    if (!this.ctx) {
      const w = window as unknown as { AudioContext?: AC; webkitAudioContext?: AC }
      const Ctor = w.AudioContext ?? w.webkitAudioContext
      if (!Ctor) return null
      this.ctx = new Ctor()
    }
    return this.ctx
  }

  /** Va chiamato dopo un tocco/clic: i browser sbloccano l'audio solo così. */
  unlock(): void {
    const c = this.ensure()
    if (c && c.state === 'suspended') void c.resume()
  }

  setVolumes(sfx: number, music: number): void {
    this.sfxVol = sfx
    this.musicVol = music
  }

  private tone(freq: number, dur: number, o: ToneOpts = {}): void {
    const c = this.ensure()
    if (!c || c.state !== 'running') return
    const vol = (o.vol ?? 0.3) * (o.music ? this.musicVol : this.sfxVol)
    if (vol <= 0.0005) return
    const t0 = c.currentTime + (o.delay ?? 0)
    const osc = c.createOscillator()
    const gain = c.createGain()
    osc.type = o.type ?? 'sine'
    osc.frequency.setValueAtTime(freq, t0)
    if (o.slideTo) osc.frequency.exponentialRampToValueAtTime(o.slideTo, t0 + dur)
    const attack = o.attack ?? 0.005
    gain.gain.setValueAtTime(0.0001, t0)
    gain.gain.linearRampToValueAtTime(vol, t0 + attack)
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur)
    osc.connect(gain).connect(c.destination)
    osc.start(t0)
    osc.stop(t0 + dur + 0.05)
  }

  play(name: 'shoot' | 'bounce' | 'stick' | 'pop' | 'fall' | 'combo' | 'drop' | 'swap' | 'win' | 'lose' | 'level', n = 0): void {
    switch (name) {
      case 'shoot': this.tone(420, 0.09, { vol: 0.35, slideTo: 900 }); break
      case 'bounce': this.tone(260, 0.06, { type: 'triangle', vol: 0.3, slideTo: 340 }); break
      case 'stick': this.tone(150, 0.1, { vol: 0.5, slideTo: 70 }); break
      case 'pop': {
        const base = 520 + Math.min(n, 12) * 35
        for (let i = 0; i < Math.min(n, 6); i++) this.tone(base + i * 70, 0.14, { vol: 0.28, delay: i * 0.04 })
        break
      }
      case 'fall': this.tone(700, 0.3, { type: 'triangle', vol: 0.22, slideTo: 180 }); break
      case 'combo': [660, 880, 1100, 1320].forEach((f, i) => this.tone(f, 0.18, { type: 'square', vol: 0.14, delay: i * 0.07 })); break
      case 'drop': this.tone(110, 0.3, { type: 'sawtooth', vol: 0.25, slideTo: 55 }); break
      case 'swap': this.tone(500, 0.05, { type: 'square', vol: 0.15 }); break
      case 'level': [523, 659, 784].forEach((f, i) => this.tone(f, 0.2, { vol: 0.3, delay: i * 0.1 })); break
      case 'win': [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.35, { vol: 0.3, delay: i * 0.12 })); break
      case 'lose': [440, 370, 311, 247].forEach((f, i) => this.tone(f, 0.4, { type: 'sawtooth', vol: 0.18, delay: i * 0.18 })); break
    }
  }

  startMusic(): void {
    if (this.musicTimer !== undefined) return
    const chords = [
      [220, 261.6, 329.6],
      [174.6, 220, 261.6],
      [261.6, 329.6, 392],
      [196, 246.9, 293.7],
    ]
    this.musicTimer = window.setInterval(() => {
      const chord = chords[Math.floor(this.step / 4) % chords.length]
      if (this.step % 4 === 0) {
        for (const f of chord) this.tone(f, 2.6, { vol: 0.07, music: true, attack: 0.7 })
      }
      this.tone(chord[this.step % 3] * 2, 0.5, { type: 'triangle', vol: 0.05, music: true, attack: 0.02 })
      this.step++
    }, 600)
  }

  stopMusic(): void {
    if (this.musicTimer !== undefined) {
      window.clearInterval(this.musicTimer)
      this.musicTimer = undefined
    }
  }
}

export const sfx = new SoundFX()
