import { useEffect, useState, type Dispatch, type SetStateAction } from 'react'

/** Stato React salvato automaticamente nel browser (localStorage). */
export function usePersistent<T extends object>(
  key: string,
  initial: T,
): [T, Dispatch<SetStateAction<T>>] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = localStorage.getItem(key)
      if (raw) return { ...initial, ...JSON.parse(raw) } as T
    } catch {
      /* storage non disponibile: si usa il valore iniziale */
    }
    return initial
  })

  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(value))
    } catch {
      /* ignorato */
    }
  }, [key, value])

  return [value, setValue]
}

export function levelFromXp(xp: number): number {
  return Math.floor(Math.sqrt(xp / 100)) + 1
}

export function xpForLevel(level: number): number {
  return (level - 1) * (level - 1) * 100
}

export function levelProgress(xp: number): number {
  const l = levelFromXp(xp)
  const from = xpForLevel(l)
  const to = xpForLevel(l + 1)
  return (xp - from) / (to - from)
}
