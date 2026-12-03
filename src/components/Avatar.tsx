import { useId } from 'react'

export const AVATARS: [string, string][] = [
  ['#00e5ff', '#0a3a6b'],
  ['#ff2bd6', '#5a0b4d'],
  ['#9d6bff', '#2a0b66'],
  ['#ffd23f', '#6b4a00'],
  ['#3dff9a', '#0a5a3a'],
  ['#ff6b4a', '#6b1a0a'],
  ['#ffffff', '#3a3a6b'],
  ['#00e5ff', '#6b0b5a'],
]

export default function Avatar({ index, size = 48 }: { index: number; size?: number }) {
  const id = useId().replace(/:/g, '')
  const [a, b] = AVATARS[index % AVATARS.length]
  const ring = index % 2 === 1
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
      <defs>
        <radialGradient id={`a${id}`} cx="0.35" cy="0.3" r="0.9">
          <stop offset="0" stopColor="#fff" />
          <stop offset="0.25" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="28" fill={`url(#a${id})`} />
      {ring && <ellipse cx="32" cy="34" rx="31" ry="8" fill="none" stroke={a} strokeWidth="3" transform="rotate(-18 32 34)" />}
    </svg>
  )
}
