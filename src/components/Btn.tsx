import type { ReactNode } from 'react'

interface Props {
  children: ReactNode
  onClick?: () => void
  variant?: 'primary' | 'ghost' | 'default'
  disabled?: boolean
  wide?: boolean
}

export default function Btn({ children, onClick, variant = 'default', disabled, wide }: Props) {
  return (
    <button
      type="button"
      className={`btn ${variant}${wide ? ' wide' : ''}`}
      onClick={onClick}
      disabled={disabled}
    >
      <span>{children}</span>
    </button>
  )
}
