import { cn } from '../ui/cn'

// ============================================================
// Composição do site original: pessoas recortadas sobre um grande
// círculo azul claro, com as esferas "P" flutuando em volta.
// ============================================================

/** Esfera de vidro azul com um "P" (ou outro texto) e rótulo opcional. */
export function Orb({ label, children = 'P', size = 'md', className, style }) {
  const sizes = { sm: 'size-9 text-sm', md: 'size-11 text-base', lg: 'size-14 text-lg' }
  return (
    <span className={cn('pointer-events-none absolute flex flex-col items-center gap-1', className)} style={style} aria-hidden>
      {label && <span className="rounded-full bg-white/70 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-navy shadow-sm backdrop-blur">{label}</span>}
      <span className={cn('orb grid place-items-center rounded-full font-display font-extrabold text-white [text-shadow:0_1px_2px_rgba(27,53,99,.45)]', sizes[size])}>
        {children}
      </span>
    </span>
  )
}

const DEFAULT_ORBS = [
  { label: 'Pessoas', className: 'left-[52%] top-[2%]', delay: '0s' },
  { label: 'Processos', className: 'left-[6%] top-[34%]', delay: '1.2s' },
  { label: 'Performance', className: 'left-[38%] top-[62%]', delay: '2.1s' },
  { label: 'Prevenção', className: 'right-[2%] top-[44%]', delay: '0.6s' },
]

/**
 * `image` é a foto recortada (fundo transparente). `circle` controla o tamanho
 * do círculo atrás das pessoas; `orbs` pode ser false para esconder as esferas.
 */
export default function PeopleScene({ image, alt = '', className, imgClassName, circleClassName, orbs = DEFAULT_ORBS, children, priority }) {
  return (
    <div className={cn('relative isolate', className)}>
      <div
        className={cn(
          'absolute left-1/2 top-[6%] -z-10 aspect-square w-[88%] -translate-x-1/2 rounded-full',
          'bg-[radial-gradient(circle_at_35%_30%,#eaf3fb_0%,#b9d4ea_55%,#8cb4d6_100%)] shadow-[inset_0_-20px_60px_rgba(27,53,99,0.12)]',
          circleClassName,
        )}
        aria-hidden
      />
      <img
        src={image}
        alt={alt}
        className={cn('relative mx-auto block w-full drop-shadow-[0_24px_30px_rgba(27,53,99,0.18)]', imgClassName)}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : undefined}
      />
      {orbs && orbs.map((o) => (
        <Orb key={o.label} label={o.label} className={cn('animate-float', o.className)} style={{ animationDelay: o.delay }}>{o.content || 'P'}</Orb>
      ))}
      {children}
    </div>
  )
}
