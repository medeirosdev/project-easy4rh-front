import { cn } from './cn'

const TONES = {
  brand: 'bg-brand-50 text-brand-700 ring-brand-100',
  neutral: 'bg-canvas text-muted ring-line',
  success: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  dark: 'bg-white/10 text-white ring-white/15',
}

export default function Badge({ tone = 'brand', className, children, style }) {
  return (
    <span
      style={style}
      className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ring-1 ring-inset', TONES[tone], className)}
    >
      {children}
    </span>
  )
}
