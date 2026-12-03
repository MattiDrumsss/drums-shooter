import { useId } from 'react'

export default function Logo({ className = '' }: { className?: string }) {
  const id = useId().replace(/:/g, '')
  return (
    <svg className={`logo ${className}`} viewBox="0 0 600 270" role="img" aria-label="DRUMS SHOOTER">
      <defs>
        <linearGradient id={`f${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" />
          <stop offset="0.55" stopColor="#d9b8ff" />
          <stop offset="1" stopColor="#8a2be2" />
        </linearGradient>
        <linearGradient id={`s${id}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#00e5ff" />
          <stop offset="1" stopColor="#ff2bd6" />
        </linearGradient>
        <filter id={`g${id}`} x="-20%" y="-30%" width="140%" height="160%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g filter={`url(#g${id})`}>
        <ellipse className="orbit" cx="300" cy="150" rx="285" ry="62" transform="rotate(-8 300 150)"
          fill="none" stroke={`url(#s${id})`} strokeWidth="3" opacity="0.85" />
        <ellipse className="orbit orbit-2" cx="300" cy="150" rx="250" ry="40" transform="rotate(6 300 150)"
          fill="none" stroke="#8a2be2" strokeWidth="2" opacity="0.6" />
        <circle cx="582" cy="110" r="9" fill="#00e5ff" />
        <circle cx="18" cy="190" r="6" fill="#ff2bd6" />
        <circle cx="520" cy="205" r="4" fill="#ffffff" />

        <g transform="translate(30 0) skewX(-10)">
          <path d="M-32 0 L-32 -26 L-16 -10 L0 -34 L16 -10 L32 -26 L32 0 Z"
            transform="translate(300 92)" fill="#ffd23f" stroke="#fff" strokeWidth="2" strokeLinejoin="round" />
          <text x="65" y="175" textLength="470" lengthAdjust="spacingAndGlyphs"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 112 }}
            fill={`url(#f${id})`} stroke={`url(#s${id})`} strokeWidth="2.5" paintOrder="stroke">
            DRUMS
          </text>
          <text x="110" y="232" textLength="380" lengthAdjust="spacingAndGlyphs"
            style={{ fontFamily: 'var(--font-display)', fontWeight: 900, fontSize: 54 }}
            fill={`url(#f${id})`} stroke={`url(#s${id})`} strokeWidth="2" paintOrder="stroke">
            SHOOTER
          </text>
        </g>
      </g>
    </svg>
  )
}
