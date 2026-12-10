import { cn } from '../ui'

/** Linha do tempo numerada (horizontal no desktop, vertical no celular). */
export default function Steps({ steps, dark = false, className }) {
  return (
    <ol className={cn('grid gap-6 sm:grid-cols-2', steps.length > 4 ? 'lg:grid-cols-3' : 'lg:grid-cols-4', className)}>
      {steps.map((s, i) => (
        <li key={s.title} className={cn('relative rounded-2xl p-6 ring-1', dark ? 'bg-white/[0.04] ring-white/10' : 'bg-white ring-line')}>
          <span className={cn('font-display text-4xl font-bold tabular-nums', dark ? 'text-brand-300/80' : 'text-brand-200')}>
            {String(i + 1).padStart(2, '0')}
          </span>
          <h3 className={cn('mt-3 text-lg font-semibold', dark ? 'text-white' : 'text-navy')}>{s.title}</h3>
          <p className={cn('mt-1.5 text-[15px] leading-relaxed', dark ? 'text-white/70' : 'text-muted')}>{s.text}</p>
        </li>
      ))}
    </ol>
  )
}
