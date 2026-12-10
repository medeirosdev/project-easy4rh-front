import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { ChevronDown, Menu, X, LogOut, LayoutDashboard, GraduationCap, ClipboardCheck, PlayCircle, Route, Sparkles } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { PATHS, dashboardPathFor } from '../../routes/paths'
import { PILARES } from '../../content/pilares'
import { Button, cn } from '../ui'
import logo from '../../assets/brand/logo.webp'

const TREINAMENTOS_MENU = [
  { to: PATHS.treinamentos, icon: PlayCircle, title: 'Cursos online', text: 'Catálogo da plataforma, com certificado' },
  { to: PATHS.trilhas, icon: Route, title: 'Trilhas corporativas', text: 'Liderança no varejo, NR-01 e operação' },
  { to: PATHS.easyPlus, icon: Sparkles, title: 'Easy+ (PLUS)', text: 'Treinamentos em pacotes prontos' },
]

const SERVICOS_MENU = PILARES.map((p) => ({ to: PATHS.pilar(p.key), icon: p.icon, title: p.name, text: p.tagline, color: p.color }))

const linkBase = 'rounded-full px-3.5 py-2 text-[15px] font-medium transition-colors'
const linkClass = ({ isActive }) => cn(linkBase, isActive ? 'text-brand-700 bg-brand-50' : 'text-ink/80 hover:text-ink hover:bg-canvas')

function Dropdown({ label, items, active }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { pathname } = useLocation()

  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDoc = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    const onKey = (e) => { if (e.key === 'Escape') setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    document.addEventListener('keydown', onKey)
    return () => { document.removeEventListener('mousedown', onDoc); document.removeEventListener('keydown', onKey) }
  }, [open])

  return (
    <div ref={ref} className="relative" onMouseEnter={() => setOpen(true)} onMouseLeave={() => setOpen(false)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(linkBase, 'inline-flex items-center gap-1', active ? 'text-brand-700 bg-brand-50' : 'text-ink/80 hover:text-ink hover:bg-canvas')}
      >
        {label}
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      {open && (
        <div className="absolute left-1/2 top-full z-50 w-[22rem] -translate-x-1/2 pt-2">
          <div className="animate-fade-up rounded-2xl bg-white p-2 shadow-lift ring-1 ring-line">
            {items.map(({ to, icon: Icon, title, text, color }) => (
              <Link key={to} to={to} className="flex items-start gap-3 rounded-xl p-3 transition-colors hover:bg-canvas">
                <span
                  className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"
                  style={color ? { color, backgroundColor: `color-mix(in srgb, ${color} 12%, white)` } : undefined}
                >
                  <Icon className="size-5" aria-hidden />
                </span>
                <span>
                  <span className="block text-sm font-semibold text-ink">{title}</span>
                  <span className="block text-[13px] text-muted">{text}</span>
                </span>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function UserMenu({ user, onLogout }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  const { pathname } = useLocation()
  useEffect(() => setOpen(false), [pathname])
  useEffect(() => {
    if (!open) return
    const onDoc = (e) => { if (!ref.current?.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', onDoc)
    return () => document.removeEventListener('mousedown', onDoc)
  }, [open])

  const firstName = user.name?.split(' ')[0] || user.email?.split('@')[0]
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="inline-flex h-10 items-center gap-2 rounded-full bg-canvas pl-1.5 pr-3 text-sm font-semibold text-ink ring-1 ring-line hover:ring-brand-300"
      >
        <span className="grid size-7 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white uppercase">
          {firstName?.[0]}
        </span>
        <span className="max-w-28 truncate">{firstName}</span>
        <ChevronDown className="size-4 text-muted" aria-hidden />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-50 mt-2 w-56 animate-fade-up rounded-2xl bg-white p-2 shadow-lift ring-1 ring-line">
          <p className="truncate px-3 py-2 text-xs text-muted">{user.email}</p>
          <Link to={dashboardPathFor(user)} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-canvas">
            <LayoutDashboard className="size-4 text-brand-600" aria-hidden /> Meu painel
          </Link>
          <Link to={PATHS.plataforma} className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium hover:bg-canvas">
            <GraduationCap className="size-4 text-brand-600" aria-hidden /> Meus cursos
          </Link>
          <button type="button" onClick={onLogout} className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-left text-sm font-medium text-red-600 hover:bg-red-50">
            <LogOut className="size-4" aria-hidden /> Sair
          </button>
        </div>
      )}
    </div>
  )
}

function MobileMenu({ open, onClose, user, onLogout }) {
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e) => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    return () => { document.body.style.overflow = ''; document.removeEventListener('keydown', onKey) }
  }, [open, onClose])

  if (!open) return null
  const item = 'flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium text-ink hover:bg-canvas'
  return (
    <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
      <div className="absolute inset-0 bg-navy/40" onClick={onClose} />
      <div className="absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto bg-white shadow-lift">
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <img src={logo} alt="Easy4RH" className="h-8 w-auto" />
          <button type="button" onClick={onClose} className="grid size-10 place-items-center rounded-full hover:bg-canvas" aria-label="Fechar menu">
            <X className="size-5" />
          </button>
        </div>
        <nav className="flex-1 space-y-6 px-3 py-5">
          <div>
            <p className="px-3 pb-1 text-xs font-bold uppercase tracking-widest text-muted">Serviços</p>
            {SERVICOS_MENU.map(({ to, icon: Icon, title, color }) => (
              <Link key={to} to={to} className={item}><Icon className="size-5" style={{ color }} aria-hidden />{title}</Link>
            ))}
          </div>
          <div>
            <p className="px-3 pb-1 text-xs font-bold uppercase tracking-widest text-muted">Treinamentos</p>
            {TREINAMENTOS_MENU.map(({ to, icon: Icon, title }) => (
              <Link key={to} to={to} className={item}><Icon className="size-5 text-brand-600" aria-hidden />{title}</Link>
            ))}
          </div>
          <div>
            <p className="px-3 pb-1 text-xs font-bold uppercase tracking-widest text-muted">Easy4RH</p>
            <Link to={PATHS.diagnostico} className={item}><ClipboardCheck className="size-5 text-brand-600" aria-hidden />Diagnóstico dos 4 Ps</Link>
            <Link to={PATHS.vagas} className={item}>Vagas</Link>
            <Link to={PATHS.sobre} className={item}>Sobre nós</Link>
            <Link to={PATHS.faq} className={item}>Perguntas frequentes</Link>
          </div>
        </nav>
        <div className="space-y-2 border-t border-line p-5">
          {user ? (
            <>
              <Button to={dashboardPathFor(user)} className="w-full">Meu painel</Button>
              <Button variant="secondary" className="w-full" onClick={onLogout}>Sair</Button>
            </>
          ) : (
            <>
              <Button to={PATHS.contato} className="w-full">Fale conosco</Button>
              <Button to={PATHS.login} variant="secondary" className="w-full">Entrar</Button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => setMobileOpen(false), [pathname])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const handleLogout = async () => {
    await logout()
    navigate(PATHS.home)
  }

  return (
    <header className={cn(
      'sticky top-0 z-50 border-b transition-colors print:hidden',
      scrolled ? 'border-line bg-white/90 backdrop-blur-md' : 'border-transparent bg-white',
    )}>
      <div className="mx-auto flex h-18 w-full max-w-7xl items-center gap-4 px-5 sm:px-6 lg:px-8">
        <Link to={PATHS.home} className="shrink-0" aria-label="Easy4RH, página inicial">
          <img src={logo} alt="Easy4RH" className="h-9 w-auto" width="107" height="36" />
        </Link>

        <nav className="ml-6 hidden items-center gap-0.5 lg:flex" aria-label="Principal">
          <NavLink to={PATHS.sobre} className={linkClass}>Sobre</NavLink>
          <Dropdown label="Serviços" items={SERVICOS_MENU} active={pathname.startsWith('/servicos')} />
          <Dropdown label="Treinamentos" items={TREINAMENTOS_MENU} active={[PATHS.treinamentos, PATHS.trilhas, PATHS.easyPlus].includes(pathname)} />
          <NavLink to={PATHS.vagas} className={linkClass}>Vagas</NavLink>
          <NavLink to={PATHS.faq} className={linkClass}>FAQ</NavLink>
        </nav>

        <div className="ml-auto hidden items-center gap-2 lg:flex">
          <Link
            to={PATHS.diagnostico}
            className="inline-flex items-center gap-2 rounded-full px-3.5 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50"
          >
            <ClipboardCheck className="size-4" aria-hidden /> Diagnóstico 4 Ps
          </Link>
          {user ? (
            <UserMenu user={user} onLogout={handleLogout} />
          ) : (
            <>
              <Link to={PATHS.login} className="rounded-full px-3.5 py-2 text-sm font-semibold text-ink hover:bg-canvas">Entrar</Link>
              <Button to={PATHS.contato} size="sm">Fale conosco</Button>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          className="ml-auto grid size-11 place-items-center rounded-full hover:bg-canvas lg:hidden"
          aria-label="Abrir menu"
        >
          <Menu className="size-6" />
        </button>
      </div>
      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} user={user} onLogout={handleLogout} />
    </header>
  )
}
