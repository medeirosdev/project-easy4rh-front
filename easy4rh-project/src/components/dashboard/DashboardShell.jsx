import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { Link } from 'react-router-dom'
import { ExternalLink, LogOut, Menu, ShieldCheck, X } from 'lucide-react'
import logo from '../../assets/brand/logo.webp'
import { PATHS } from '../../routes/paths'
import { cn } from '../ui/cn'
import { Avatar } from './kit'

/**
 * Moldura dos painéis: menu lateral fixo no desktop, barra superior +
 * gaveta no celular. `nav` = [{ id, label, icon, badge?, group? }].
 */
export default function DashboardShell({ nav, active, onNavigate, user, roleLabel, onLogout, isAdmin, banner, children }) {
  const [drawer, setDrawer] = useState(false)

  // Fecha a gaveta com Esc
  useEffect(() => {
    if (!drawer) return
    const onKey = (e) => { if (e.key === 'Escape') setDrawer(false) }
    document.addEventListener('keydown', onKey)
    const { overflow } = document.body.style
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow }
  }, [drawer])

  const go = (id) => { onNavigate(id); setDrawer(false) }
  const displayName = user?.name || user?.email || 'Usuário'
  const activeItem = nav.find((n) => n.id === active)

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link to={PATHS.home} className="rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100" aria-label="Easy4RH, ir para o site">
          <img src={logo} alt="Easy4RH" width={104} height={35} className="h-[35px] w-auto" />
        </Link>
      </div>

      <nav className="flex-1 overflow-y-auto px-3 pb-4" aria-label="Seções do painel">
        {groupsOf(nav).map(([group, items]) => (
          <div key={group || 'main'} className="mt-4 first:mt-2">
            {group && <p className="px-3 pb-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-muted/70">{group}</p>}
            <ul className="space-y-0.5">
              {items.map((item) => {
                const Icon = item.icon
                const on = item.id === active
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => go(item.id)}
                      aria-current={on ? 'page' : undefined}
                      className={cn(
                        'group relative flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-[14.5px] font-semibold transition',
                        on ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-canvas hover:text-ink',
                      )}
                    >
                      {on && <span className="absolute inset-y-2 left-0 w-1 rounded-r-full bg-brand-600" aria-hidden />}
                      <Icon className={cn('size-[18px] shrink-0 transition', on ? 'text-brand-600' : 'text-muted/80 group-hover:text-ink')} aria-hidden />
                      <span className="min-w-0 flex-1 truncate text-left">{item.label}</span>
                      {item.badge ? (
                        <span className={cn('rounded-full px-2 py-0.5 text-[11px] font-bold tabular-nums', item.badgeTone === 'alert' ? 'bg-amber-100 text-amber-800' : on ? 'bg-brand-600 text-white' : 'bg-canvas text-muted ring-1 ring-line')}>
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="border-t border-line p-3">
        {isAdmin && (
          <Link to={PATHS.adminDashboard} className="mb-1 flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">
            <ShieldCheck className="size-4" aria-hidden /> Painel admin
          </Link>
        )}
        <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
          <Avatar name={displayName} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-bold text-ink" title={displayName}>{displayName}</p>
            <p className="truncate text-xs text-muted">{roleLabel}</p>
          </div>
        </div>
        <div className="mt-2 grid grid-cols-2 gap-1">
          <Link to={PATHS.home} className="flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[13px] font-semibold text-muted hover:bg-canvas hover:text-ink">
            <ExternalLink className="size-3.5" aria-hidden /> Ver site
          </Link>
          <button type="button" onClick={onLogout} className="flex items-center justify-center gap-1.5 rounded-xl px-2 py-2 text-[13px] font-semibold text-red-600 hover:bg-red-50">
            <LogOut className="size-3.5" aria-hidden /> Sair
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh bg-canvas">
      {/* Desktop */}
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[264px] border-r border-line bg-white lg:block">{sidebar}</aside>

      {/* Celular: barra superior */}
      <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur lg:hidden">
        <button type="button" onClick={() => setDrawer(true)} className="-ml-1.5 grid size-10 place-items-center rounded-xl text-ink hover:bg-canvas" aria-label="Abrir menu" aria-expanded={drawer}>
          <Menu className="size-5" aria-hidden />
        </button>
        <p className="min-w-0 flex-1 truncate font-display text-base font-bold text-navy">{activeItem?.label}</p>
        <Avatar name={displayName} size="xs" />
      </header>

      {drawer && createPortal(
        <div className="fixed inset-0 z-[95] lg:hidden">
          <div className="absolute inset-0 animate-fade-in bg-navy/50 backdrop-blur-[2px]" onClick={() => setDrawer(false)} aria-hidden />
          <div role="dialog" aria-modal="true" aria-label="Menu do painel" className="relative h-full w-[284px] max-w-[85vw] animate-drawer-left bg-white shadow-lift">
            <button type="button" onClick={() => setDrawer(false)} className="absolute right-3 top-3 z-10 grid size-10 place-items-center rounded-full text-muted hover:bg-canvas" aria-label="Fechar menu">
              <X className="size-5" aria-hidden />
            </button>
            {sidebar}
          </div>
        </div>,
        document.body,
      )}

      <main className="lg:pl-[264px]">
        <div className="mx-auto w-full max-w-[1320px] px-4 py-6 sm:px-6 sm:py-8 lg:px-10 lg:py-10">
          {banner}
          <div key={active} className="animate-fade-in">{children}</div>
        </div>
      </main>
    </div>
  )
}

function groupsOf(nav) {
  const map = new Map()
  for (const item of nav) {
    const g = item.group || ''
    if (!map.has(g)) map.set(g, [])
    map.get(g).push(item)
  }
  return [...map.entries()]
}
