import type { ButtonHTMLAttributes, ReactNode } from 'react'

export const inputCls =
  'w-full rounded-xl border-2 border-iw-wood/25 bg-white/85 px-3 py-2 text-[15px] text-iw-night placeholder:text-iw-night/40 focus:border-iw-sunset focus:outline-none focus:ring-4 focus:ring-iw-amber/40 disabled:opacity-50'

export function Field({ label, hint, children, className = '' }: { label: string; hint?: string; children: ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <span className="mb-1 block font-display text-[15px] font-semibold text-iw-deep">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-xs text-iw-night/60">{hint}</span>}
    </label>
  )
}

type Variant = 'primary' | 'ghost' | 'danger' | 'green' | 'sky'
const V: Record<Variant, string> = {
  primary: 'bg-iw-sunset text-white shadow-[0_4px_0_#C95F38]',
  ghost: 'bg-iw-paper text-iw-night shadow-[0_4px_0_#CDB287] border border-iw-wood/20',
  danger: 'bg-[#FBD5CF] text-[#9B2C1E] shadow-[0_4px_0_#D9998F]',
  green: 'bg-iw-green text-white shadow-[0_4px_0_#146B45]',
  sky: 'bg-iw-sky text-iw-night shadow-[0_4px_0_#3E86BD]',
}
export function Btn({ variant = 'ghost', small, className = '', ...p }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; small?: boolean }) {
  return <button type="button" {...p} className={`iw-btn inline-flex items-center justify-center gap-2 rounded-xl font-display font-semibold ${small ? 'px-2.5 py-1 text-sm' : 'px-4 py-2 text-[15px]'} ${V[variant]} ${className}`} />
}

export function Card({ title, children, right, className = '' }: { title?: string; children: ReactNode; right?: ReactNode; className?: string }) {
  return (
    <section className={`iw-paper-card rounded-3xl p-5 ${className}`}>
      {(title || right) && (
        <header className="mb-4 flex items-center justify-between gap-3">
          {title && <h3 className="font-display text-xl font-bold text-iw-night">{title}</h3>}
          {right}
        </header>
      )}
      {children}
    </section>
  )
}

export const Hint = ({ children }: { children: ReactNode }) => (
  <p className="rounded-2xl border-2 border-dashed border-iw-wood/30 bg-white/50 p-4 text-sm text-iw-night/70">{children}</p>
)
