import { cn } from './cn'

export function Container({ className, children, wide = false }) {
  return (
    <div className={cn('mx-auto w-full px-5 sm:px-6 lg:px-8', wide ? 'max-w-7xl' : 'max-w-6xl', className)}>
      {children}
    </div>
  )
}

const TONES = {
  white: 'bg-white',
  canvas: 'bg-canvas',
  soft: 'bg-soft',
  navy: 'bg-navy text-white',
}

/** Bloco vertical da página, com espaçamento e cor de fundo padronizados. */
export function Section({ id, tone = 'white', className, containerClassName, wide, children }) {
  return (
    <section id={id} className={cn('py-16 sm:py-20 lg:py-24', TONES[tone], className)}>
      <Container wide={wide} className={containerClassName}>{children}</Container>
    </section>
  )
}

export function Eyebrow({ className, children, dark = false }) {
  return (
    <p className={cn(
      'mb-3 text-xs font-bold uppercase tracking-[0.18em]',
      dark ? 'text-brand-300' : 'text-brand-600',
      className,
    )}>
      {children}
    </p>
  )
}

/** Título de seção: sobrelinha opcional, título e parágrafo de apoio. */
export function SectionHeading({ eyebrow, title, lead, align = 'left', dark = false, className, children }) {
  return (
    <div className={cn('max-w-2xl', align === 'center' && 'mx-auto text-center', className)}>
      {eyebrow && <Eyebrow dark={dark}>{eyebrow}</Eyebrow>}
      <h2 className={cn(
        'font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl',
        dark ? 'text-white' : 'text-navy',
      )}>
        {title}
      </h2>
      {lead && (
        <p className={cn('mt-4 text-lg leading-relaxed', dark ? 'text-white/75' : 'text-muted')}>{lead}</p>
      )}
      {children}
    </div>
  )
}
