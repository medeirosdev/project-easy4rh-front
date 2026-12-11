// ============================================================
// Peças visuais dos painéis (empresa, candidato, admin): cabeçalho de
// página, cartões, métricas, estados vazios, abas, chips, interruptores,
// menu de ações e avatar. Tudo em Tailwind com os tokens do site.
// ============================================================

import { useEffect, useId, useRef, useState } from 'react'
import { AlertTriangle, CheckCircle2, Info, MoreHorizontal, X, XCircle } from 'lucide-react'
import { cn } from '../ui/cn'

/** Classe padrão de campo de formulário dos painéis. */
export const inputCls =
  'block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink placeholder:text-muted/60 ' +
  'transition focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:bg-canvas disabled:text-muted'

export const selectCls = cn(inputCls, 'appearance-none bg-[right_0.85rem_center] bg-no-repeat pr-10')
export const selectStyle = {
  backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%235b6780' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
}

/** Título da seção + ações à direita. */
export function PageHeader({ eyebrow, title, description, actions, className }) {
  return (
    <div className={cn('mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8', className)}>
      <div className="min-w-0">
        {eyebrow && <p className="mb-1 text-xs font-bold uppercase tracking-[0.14em] text-brand-600">{eyebrow}</p>}
        <h1 className="font-display text-2xl font-bold tracking-tight text-navy sm:text-3xl">{title}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-[15px] text-muted">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}

/** Cartão branco com título opcional. */
export function Panel({ title, description, icon: Icon, actions, className, bodyClassName, children, as: Tag = 'section' }) {
  return (
    <Tag className={cn('rounded-3xl bg-white shadow-card ring-1 ring-line/70', className)}>
      {(title || actions) && (
        <header className="flex flex-wrap items-start justify-between gap-3 border-b border-line/70 px-5 py-4 sm:px-6">
          <div className="flex min-w-0 items-start gap-3">
            {Icon && (
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="size-[18px]" aria-hidden />
              </span>
            )}
            <div className="min-w-0">
              {title && <h2 className="font-display text-lg font-bold text-navy">{title}</h2>}
              {description && <p className="mt-0.5 text-sm text-muted">{description}</p>}
            </div>
          </div>
          {actions && <div className="flex items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('p-5 sm:p-6', bodyClassName)}>{children}</div>
    </Tag>
  )
}

const STAT_TONES = {
  brand: 'from-brand-500 to-brand-700',
  amber: 'from-amber-400 to-orange-500',
  emerald: 'from-emerald-400 to-emerald-600',
  violet: 'from-violet-500 to-fuchsia-600',
  sky: 'from-sky-400 to-cyan-600',
}

/** Número em destaque com ícone. */
export function StatCard({ label, value, icon: Icon, tone = 'brand', hint, loading, onClick }) {
  const Tag = onClick ? 'button' : 'div'
  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      className={cn(
        'group relative flex flex-col items-start justify-start overflow-hidden rounded-3xl bg-white p-5 text-left shadow-card ring-1 ring-line/70 transition',
        onClick && 'hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100',
      )}
    >
      <span className={cn('grid size-11 place-items-center rounded-2xl bg-gradient-to-br text-white shadow-sm', STAT_TONES[tone])}>
        {Icon && <Icon className="size-5" aria-hidden />}
      </span>
      <div className="mt-4 font-display text-3xl font-bold tabular-nums text-navy">
        {loading ? <span className="skeleton inline-block h-8 w-12 align-middle" /> : value}
      </div>
      <div className="mt-0.5 text-sm font-medium text-muted">{label}</div>
      {hint && <div className="mt-2 text-xs text-muted/80">{hint}</div>}
      <span className={cn('pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-gradient-to-br opacity-[0.07] transition group-hover:scale-110', STAT_TONES[tone])} />
    </Tag>
  )
}

/** Estado vazio ilustrado. */
export function EmptyState({ icon: Icon, title, description, action, className, compact }) {
  return (
    <div className={cn('flex flex-col items-center text-center', compact ? 'px-4 py-8' : 'px-6 py-14', className)}>
      {Icon && (
        <span className="relative mb-4 grid size-16 place-items-center rounded-3xl bg-gradient-to-br from-brand-50 to-soft text-brand-600 ring-1 ring-brand-100">
          <Icon className="size-7" aria-hidden />
        </span>
      )}
      <h3 className="font-display text-lg font-bold text-navy">{title}</h3>
      {description && <p className="mt-1.5 max-w-md text-sm leading-relaxed text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

const NOTICE = {
  info: ['bg-brand-50 text-brand-900 ring-brand-100', Info, 'text-brand-600'],
  warning: ['bg-amber-50 text-amber-900 ring-amber-200', AlertTriangle, 'text-amber-600'],
  error: ['bg-red-50 text-red-900 ring-red-200', XCircle, 'text-red-600'],
  success: ['bg-emerald-50 text-emerald-900 ring-emerald-200', CheckCircle2, 'text-emerald-600'],
}

/** Aviso em linha (erro, alerta, info). */
export function Notice({ tone = 'info', title, children, action, onDismiss, className }) {
  const [cls, Icon, iconCls] = NOTICE[tone]
  return (
    <div role={tone === 'error' ? 'alert' : 'status'} className={cn('flex items-start gap-3 rounded-2xl p-4 text-sm ring-1', cls, className)}>
      <Icon className={cn('mt-0.5 size-5 shrink-0', iconCls)} aria-hidden />
      <div className="min-w-0 flex-1 leading-relaxed">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className={cn(title && 'mt-0.5 opacity-90')}>{children}</div>}
        {action && <div className="mt-2.5">{action}</div>}
      </div>
      {onDismiss && (
        <button type="button" onClick={onDismiss} className="-m-1 grid size-7 shrink-0 place-items-center rounded-full opacity-60 hover:bg-black/5 hover:opacity-100" aria-label="Fechar aviso">
          <X className="size-4" aria-hidden />
        </button>
      )}
    </div>
  )
}

/** Abas em formato de pílula; `items` = [{ value, label, count?, icon? }]. */
export function Tabs({ items, value, onChange, className, size = 'md', label }) {
  return (
    <div role="tablist" aria-label={label} className={cn('inline-flex max-w-full gap-1 overflow-x-auto rounded-2xl bg-white p-1 shadow-card ring-1 ring-line/70', className)}>
      {items.map((it) => {
        const active = it.value === value
        const Icon = it.icon
        return (
          <button
            key={it.value}
            type="button"
            role="tab"
            aria-selected={active}
            onClick={() => onChange(it.value)}
            className={cn(
              'inline-flex shrink-0 items-center gap-2 rounded-xl font-semibold transition',
              size === 'sm' ? 'px-3 py-1.5 text-[13px]' : 'px-4 py-2 text-sm',
              active ? 'bg-navy text-white shadow-sm' : 'text-muted hover:bg-canvas hover:text-ink',
            )}
          >
            {Icon && <Icon className="size-4" aria-hidden />}
            {it.label}
            {it.count != null && (
              <span className={cn('rounded-full px-1.5 py-px text-[11px] tabular-nums', active ? 'bg-white/20' : 'bg-canvas text-muted')}>{it.count}</span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Escolha única em botões (rádio acessível). `options` = [{ value, label, icon?, hint? }].
 * `variant="cards"` mostra cartões maiores com ícone.
 */
export function ChoiceGroup({ label, options, value, onChange, variant = 'chips', allowEmpty, className, error }) {
  const id = useId()
  return (
    <div className={className} role="radiogroup" aria-labelledby={label ? id : undefined}>
      {label && <p id={id} className="mb-2 text-sm font-semibold text-ink">{label}</p>}
      <div className={cn('flex flex-wrap gap-2', variant === 'cards' && 'grid grid-cols-1 sm:grid-cols-3')}>
        {options.map((o) => {
          const active = o.value === value
          const Icon = o.icon
          return (
            <button
              key={o.value}
              type="button"
              role="radio"
              aria-checked={active}
              onClick={() => onChange(active && allowEmpty ? '' : o.value)}
              className={cn(
                'transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100',
                variant === 'cards'
                  ? cn('flex items-center gap-3 rounded-2xl p-3.5 text-left ring-1',
                    active ? 'bg-brand-50 ring-2 ring-brand-500' : 'bg-white ring-line hover:ring-brand-300')
                  : cn('inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-semibold ring-1',
                    active ? 'bg-navy text-white ring-navy' : 'bg-white text-ink ring-line hover:ring-brand-300 hover:text-brand-700'),
              )}
            >
              {Icon && (
                <span className={cn(variant === 'cards' && cn('grid size-10 shrink-0 place-items-center rounded-xl', active ? 'bg-brand-600 text-white' : 'bg-canvas text-muted'))}>
                  <Icon className={variant === 'cards' ? 'size-5' : 'size-4'} aria-hidden />
                </span>
              )}
              {variant === 'cards' ? (
                <span className="min-w-0">
                  <span className={cn('block text-sm font-bold', active ? 'text-brand-800' : 'text-ink')}>{o.label}</span>
                  {o.hint && <span className="block text-xs text-muted">{o.hint}</span>}
                </span>
              ) : o.label}
            </button>
          )
        })}
      </div>
      {error && <p className="mt-1.5 text-sm font-medium text-red-600">{error}</p>}
    </div>
  )
}

/** Interruptor liga/desliga com rótulo e descrição. */
export function Toggle({ checked, onChange, label, description, disabled, className }) {
  const id = useId()
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-start justify-between gap-4 rounded-2xl p-4 ring-1 transition', checked ? 'bg-brand-50/60 ring-brand-200' : 'bg-white ring-line hover:ring-brand-200', disabled && 'cursor-not-allowed opacity-60', className)}>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-ink">{label}</span>
        {description && <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">{description}</span>}
      </span>
      <span className="relative mt-0.5 inline-flex shrink-0">
        <input id={id} type="checkbox" role="switch" className="peer sr-only" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} />
        <span className="h-6 w-11 rounded-full bg-line transition peer-checked:bg-brand-600 peer-focus-visible:ring-4 peer-focus-visible:ring-brand-100" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition peer-checked:translate-x-5" />
      </span>
    </label>
  )
}

/** Campo com rótulo, dica e erro. O filho recebe id/aria por render-prop. */
export function FormField({ label, required, hint, error, className, children, counter }) {
  const id = useId()
  const hintId = `${id}-hint`
  return (
    <div className={className}>
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <label htmlFor={id} className="text-sm font-semibold text-ink">
          {label}{required && <span className="text-brand-600"> *</span>}
        </label>
        {counter}
      </div>
      {children({ id, 'aria-invalid': error ? true : undefined, 'aria-describedby': hint || error ? hintId : undefined })}
      {(error || hint) && (
        <p id={hintId} className={cn('mt-1.5 text-[13px]', error ? 'font-medium text-red-600' : 'text-muted')}>{error || hint}</p>
      )}
    </div>
  )
}

const AVATAR_COLORS = ['#2f6fed', '#0fa3a3', '#e27a0e', '#1e9a64', '#8b5cf6', '#db2777', '#0284c7', '#ca8a04']

export function colorForText(text = '') {
  let h = 0
  for (const ch of String(text)) h = (h * 31 + ch.charCodeAt(0)) >>> 0
  return AVATAR_COLORS[h % AVATAR_COLORS.length]
}

export function initialsOf(name = '') {
  const parts = String(name).replace(/@.*/, '').trim().split(/[\s._-]+/).filter(Boolean)
  if (!parts.length) return '?'
  return ((parts[0][0] || '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase()
}

/** Avatar com iniciais e cor estável pelo nome. */
export function Avatar({ name, src, size = 'md', className }) {
  const sizes = { xs: 'size-7 text-[10px]', sm: 'size-9 text-xs', md: 'size-11 text-sm', lg: 'size-14 text-lg', xl: 'size-16 text-xl' }
  if (src) return <img src={src} alt="" className={cn('shrink-0 rounded-full object-cover', sizes[size], className)} />
  const color = colorForText(name)
  return (
    <span
      className={cn('grid shrink-0 place-items-center rounded-full font-bold text-white', sizes[size], className)}
      style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 65%, #0b1b3a))` }}
      aria-hidden
    >
      {initialsOf(name)}
    </span>
  )
}

/** Etiqueta de status com bolinha. */
export function StatusPill({ color = '#64748b', children, className, pulse }) {
  return (
    <span
      className={cn('inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold', className)}
      style={{ background: `color-mix(in srgb, ${color} 12%, white)`, color: `color-mix(in srgb, ${color} 80%, #0b1b3a)` }}
    >
      <span className="relative flex size-1.5">
        {pulse && <span className="absolute inline-flex size-full animate-ping rounded-full opacity-60" style={{ background: color }} />}
        <span className="relative inline-flex size-1.5 rounded-full" style={{ background: color }} />
      </span>
      {children}
    </span>
  )
}

/** Barra de progresso simples (0–100). */
export function ProgressBar({ value = 0, color, className, label }) {
  const v = Math.max(0, Math.min(100, Math.round(value)))
  return (
    <div className={cn('h-2 w-full overflow-hidden rounded-full bg-soft', className)} role="progressbar" aria-valuenow={v} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-700 transition-[width] duration-500" style={{ width: `${v}%`, ...(color && { background: color }) }} />
    </div>
  )
}

/** Linhas de carregamento. */
export function SkeletonRows({ rows = 3, className }) {
  return (
    <div className={cn('space-y-3', className)} aria-hidden>
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className="flex items-center gap-4 rounded-3xl bg-white p-5 shadow-card ring-1 ring-line/70">
          <span className="skeleton size-11 shrink-0 rounded-full" />
          <div className="flex-1 space-y-2">
            <span className="skeleton block h-4 w-2/5" />
            <span className="skeleton block h-3 w-3/5" />
          </div>
        </div>
      ))}
    </div>
  )
}

/**
 * Menu de ações (⋯). `items` = [{ label, icon, onClick, href, tone: 'danger', hidden }]
 * Fecha com Esc, clique fora ou ao escolher; setas navegam entre itens.
 */
export function ActionMenu({ items, label = 'Mais ações', className, align = 'right', trigger }) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef(null)
  const menuRef = useRef(null)
  const visible = items.filter((i) => i && !i.hidden)

  useEffect(() => {
    if (!open) return
    const onDown = (e) => { if (!rootRef.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => {
      if (e.key === 'Escape') { setOpen(false); rootRef.current?.querySelector('button')?.focus() }
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault()
        const els = [...(menuRef.current?.querySelectorAll('[role="menuitem"]') || [])]
        const idx = els.indexOf(document.activeElement)
        const next = e.key === 'ArrowDown' ? (idx + 1) % els.length : (idx - 1 + els.length) % els.length
        els[next]?.focus()
      }
    }
    document.addEventListener('mousedown', onDown)
    document.addEventListener('keydown', onKey)
    menuRef.current?.querySelector('[role="menuitem"]')?.focus()
    return () => { document.removeEventListener('mousedown', onDown); document.removeEventListener('keydown', onKey) }
  }, [open])

  if (!visible.length) return null
  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={trigger ? undefined : label}
        onClick={() => setOpen((o) => !o)}
        className={cn(trigger ? '' : 'grid size-9 place-items-center rounded-full text-muted ring-1 ring-line transition hover:bg-canvas hover:text-ink')}
      >
        {trigger || <MoreHorizontal className="size-[18px]" aria-hidden />}
      </button>
      {open && (
        <div
          ref={menuRef}
          role="menu"
          className={cn('absolute z-30 mt-2 min-w-52 animate-pop-in rounded-2xl bg-white p-1.5 shadow-lift ring-1 ring-line', align === 'right' ? 'right-0' : 'left-0')}
        >
          {visible.map((it) => {
            const Icon = it.icon
            const cls = cn(
              'flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm font-medium transition focus:outline-none',
              it.tone === 'danger' ? 'text-red-600 hover:bg-red-50 focus:bg-red-50' : 'text-ink hover:bg-canvas focus:bg-canvas',
            )
            const content = <>{Icon && <Icon className="size-4 shrink-0 opacity-70" aria-hidden />}{it.label}</>
            return it.href ? (
              <a key={it.label} role="menuitem" href={it.href} target={it.external ? '_blank' : undefined} rel={it.external ? 'noreferrer' : undefined} className={cls} onClick={() => setOpen(false)}>{content}</a>
            ) : (
              <button key={it.label} type="button" role="menuitem" className={cls} onClick={() => { setOpen(false); it.onClick?.() }}>{content}</button>
            )
          })}
        </div>
      )}
    </div>
  )
}

/** Pequeno contador de caracteres para textareas. */
export function CharCount({ value = '', min, max }) {
  const n = value.length
  const tone = max && n > max ? 'text-red-600' : min && n < min ? 'text-muted' : 'text-emerald-600'
  return <span className={cn('text-xs tabular-nums', tone)}>{n}{max ? ` / ${max}` : min && n < min ? ` · mín. ${min}` : ''}</span>
}
