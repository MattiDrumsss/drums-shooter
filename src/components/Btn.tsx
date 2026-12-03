import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'default'
  disabled?: boolean
  wide?: boolean
  icon?: ReactNode
}

/** Pulsante esagonale neon: bordo a gradiente (edge) + faccia scura (face). */
export default function Btn({ children, onClick, variant = 'default', disabled, wide, icon }: Props) {
  return (
    <button type="button" className={`btn ${variant}${wide ? ' wide' : ''}`} onClick={onClick} disabled={disabled}>
      <span className="btn-edge">
        <span className="btn-face">
          {icon}
          <span>{children}</span>
        </span>
      </span>
    </button>
  )
}
