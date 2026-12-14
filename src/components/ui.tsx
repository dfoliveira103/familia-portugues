import type { ButtonHTMLAttributes, ReactNode } from 'react'

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger'

const VARIANTS: Record<Variant, string> = {
  primary: 'bg-verde text-white border-b-4 border-verde-escuro hover:brightness-105 active:border-b-0 active:translate-y-1',
  secondary: 'bg-white text-tinta border-2 border-b-4 border-stone-200 hover:bg-stone-50 active:border-b-2 active:translate-y-0.5',
  ghost: 'bg-transparent text-verde-escuro hover:bg-green-50',
  danger: 'bg-red-500 text-white border-b-4 border-red-700 active:border-b-0 active:translate-y-1',
}

export function Button({
  variant = 'primary',
  className = '',
  children,
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      type="button"
      className={`rounded-2xl px-5 py-3 font-extrabold uppercase tracking-wide transition disabled:cursor-not-allowed disabled:opacity-40 disabled:active:translate-y-0 ${VARIANTS[variant]} ${className}`}
      {...rest}
    >
      {children}
    </button>
  )
}

export function ProgressBar({ value, color = '#16a34a', className = '' }: { value: number; color?: string; className?: string }) {
  return (
    <div className={`h-4 w-full overflow-hidden rounded-full bg-stone-200 ${className}`}>
      <div
        className="h-full rounded-full transition-all duration-500"
        style={{ width: `${Math.max(0, Math.min(1, value)) * 100}%`, background: color }}
      >
        <div className="mx-2 mt-1 h-1 rounded-full bg-white/40" />
      </div>
    </div>
  )
}

export function Card({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-3xl border-2 border-stone-200 bg-white p-4 ${className}`}>{children}</div>
}

export function Field({ label, help, children }: { label: string; help?: string; children: ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-sm font-bold text-stone-600">{label}</span>
      {children}
      {help && <span className="mt-1 block text-xs text-stone-500">{help}</span>}
    </label>
  )
}

export const inputClass =
  'w-full rounded-2xl border-2 border-stone-200 bg-white px-4 py-3 text-base font-semibold outline-none focus:border-verde'

export function Choice({
  selected,
  onClick,
  children,
  className = '',
  disabled,
}: {
  selected?: boolean
  onClick?: () => void
  children: ReactNode
  className?: string
  disabled?: boolean
}) {
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      aria-pressed={selected}
      className={`w-full rounded-2xl border-2 border-b-4 px-4 py-3 text-left font-bold transition active:translate-y-0.5 ${
        selected ? 'border-sky-400 bg-sky-50 text-sky-800' : 'border-stone-200 bg-white hover:bg-stone-50'
      } ${className}`}
    >
      {children}
    </button>
  )
}

export function Flame({ active = true, size = 22 }: { active?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path
        d="M12 2c1 4 6 6 6 12a6 6 0 0 1-12 0c0-3 2-5 3-6 0 2 1 3 2 3 0-4-1-6 1-9z"
        fill={active ? '#f97316' : '#d6d3d1'}
      />
      <path d="M12 12c1 2 3 3 3 5a3 3 0 0 1-6 0c0-1 1-2 1-3 1 1 2 0 2-2z" fill={active ? '#facc15' : '#e7e5e4'} />
    </svg>
  )
}

export function HeartIcon({ filled = true, size = 22 }: { filled?: boolean; size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path
        d="M12 21s-8-5-8-11a4.5 4.5 0 0 1 8-3 4.5 4.5 0 0 1 8 3c0 6-8 11-8 11z"
        fill={filled ? '#ef4444' : '#e7e5e4'}
      />
    </svg>
  )
}

export function Gem({ size = 22 }: { size?: number }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} aria-hidden>
      <path d="M12 2l3 6 6 1-4.5 4.5 1 6.5-5.5-3-5.5 3 1-6.5L3 9l6-1z" fill="#facc15" stroke="#ca8a04" strokeWidth={1.2} />
    </svg>
  )
}
