import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft, MapPin, Briefcase, GraduationCap, Clock, Wallet, Building2, Share2, Check, CheckCircle2,
  Sparkles, ListChecks, ClipboardList, Gift, FileText, Timer, Hourglass, CalendarClock, ArrowRight, Tag,
  Info, PartyPopper,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useJobs, normalizeJob } from '../../context/JobsContext'
import { jobsApi } from '../../services/api'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { Button, Container, Dialog, cn } from '../../components/ui'
import CompanyLogo from '../../components/jobs/CompanyLogo'
import SaveJobButton from '../../components/jobs/SaveJobButton'
import ApplyDialog from '../../components/jobs/ApplyDialog'
import JobTeaser from '../../components/cards/JobTeaser'
import NotFoundPage from './NotFoundPage'
import {
  COMPANY_SIZES, FREELANCE_PAYMENT, MODALITY_TONE, companyName, companyId, companyOf, timeAgo, isNew, hasSalary, jobUrl,
} from '../../components/jobs/jobMeta'

export default function VagaPage() {
  const { id } = useParams()
  const { state } = useLocation()
  const fromList = state?.job?.id === id ? state.job : null
  const [job, setJob] = useState(fromList)
  const [status, setStatus] = useState(fromList ? 'ready' : 'loading')
  useDocumentTitle(job ? job.title : 'Vaga')

  // Sempre busca a versão completa (empresa, contagem de visitas, máscara de confidencial);
  // os dados vindos da listagem só servem para a página aparecer na hora.
  useEffect(() => {
    let alive = true
    setJob(fromList)
    setStatus(fromList ? 'ready' : 'loading')
    jobsApi.get(id)
      .then((data) => { if (alive && data) { setJob(normalizeJob(data)); setStatus('ready') } })
      .catch(() => { if (alive && !fromList) setStatus('missing') })
    return () => { alive = false }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'missing') return <NotFoundPage />
  if (!job) return <DetailSkeleton />
  return <JobDetail key={job.id} job={job} />
}

function JobDetail({ job }) {
  const { user } = useAuth()
  const { appliedJobs, jobs } = useJobs()
  const navigate = useNavigate()
  const location = useLocation()
  const [applyOpen, setApplyOpen] = useState(false)
  const [done, setDone] = useState(null) // { duplicate }
  const ctaRef = useRef(null)
  const showBar = useMobileBar(ctaRef)
  const applied = appliedJobs.includes(job.id)
  const company = companyOf(job)
  const coId = companyId(job)
  const name = companyName(job)
  const freelance = job.isFreelance || job.contract === 'Freelance'

  const startApply = () => {
    if (!user) return navigate(PATHS.login)
    setApplyOpen(true)
  }
  const goBack = () => (location.key !== 'default' ? navigate(-1) : navigate(PATHS.vagas))

  // Outras vagas: primeiro da mesma empresa, depois da mesma área
  const related = useMemo(() => {
    const others = jobs.filter((j) => j.id !== job.id)
    const score = (j) => (coId && companyId(j) === coId ? 2 : 0) + (job.category && j.category === job.category ? 1 : 0)
    return [...others].sort((a, b) => score(b) - score(a)).slice(0, 3)
  }, [jobs, job.id, job.category, coId])

  const facts = [
    { icon: Briefcase, label: 'Modalidade', value: job.type },
    { icon: FileText, label: 'Contrato', value: job.contract },
    { icon: GraduationCap, label: 'Experiência', value: job.level },
    { icon: MapPin, label: 'Local', value: job.location || (job.locationType === 'REMOTE' ? 'Remoto' : null) },
    { icon: Tag, label: 'Área', value: job.category },
    { icon: Clock, label: 'Publicada', value: timeAgo(job.publishedAt || job.createdAt) },
  ].filter((f) => f.value)

  const sections = [
    { icon: ListChecks, title: 'Responsabilidades', items: job.responsibilities },
    { icon: ClipboardList, title: 'Requisitos', items: job.requirements },
    { icon: Gift, title: 'O que oferecemos', items: job.benefits },
  ].map((s) => ({ ...s, items: (s.items || []).map((t) => String(t).replace(/^[-•*]\s*/, '').trim()).filter(Boolean) }))
    .filter((s) => s.items.length)

  return (
    <>
      {/* ── Cabeçalho ── */}
      <section className="relative overflow-hidden bg-ocean text-white">
        <div className="pointer-events-none absolute -right-32 -top-40 size-[30rem] rounded-full bg-brand-600/35 blur-3xl" aria-hidden />
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '22px 22px' }}
          aria-hidden
        />
        <Container wide className="relative pb-28 pt-8 sm:pb-32 sm:pt-10">
          <nav aria-label="Trilha de navegação" className="flex items-center gap-3 text-sm">
            <button type="button" onClick={goBack} className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 font-medium text-white/85 ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/20">
              <ArrowLeft className="size-4" aria-hidden /> Voltar
            </button>
            <ol className="hidden items-center gap-2 text-white/60 sm:flex">
              <li><Link to={PATHS.vagas} className="hover:text-white">Vagas</Link></li>
              <li aria-hidden>/</li>
              <li className="max-w-[28rem] truncate text-white/90" aria-current="page">{job.title}</li>
            </ol>
          </nav>

          <div className="mt-8 flex animate-fade-up flex-col gap-6 sm:flex-row sm:items-center">
            <CompanyLogo src={job.logo} name={name} color={job.logoColor} size="xl" className="ring-4 ring-white/10" />
            <div className="min-w-0">
              <div className="flex flex-wrap gap-2">
                {isNew(job) && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-400/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-amber-300 ring-1 ring-inset ring-amber-300/30">
                    <Sparkles className="size-3.5" aria-hidden /> Nova
                  </span>
                )}
                {freelance && <span className="rounded-full bg-fuchsia-400/15 px-2.5 py-1 text-xs font-bold uppercase tracking-wide text-fuchsia-200 ring-1 ring-inset ring-fuchsia-300/30">Freelance</span>}
                {job.category && <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs font-semibold text-white/80 ring-1 ring-inset ring-white/15">{job.category}</span>}
              </div>
              <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight sm:text-4xl lg:text-5xl">{job.title}</h1>
              <p className="mt-2 text-lg text-white/75">
                {coId ? <Link to={PATHS.empresa(coId)} state={{ company }} className="font-semibold text-white underline-offset-4 hover:underline">{name}</Link> : name}
                {job.location && <> · {job.location}</>}
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* ── Conteúdo ── */}
      <section className="bg-canvas pb-20">
        <Container wide className="-mt-20 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
          <div className="space-y-6">
            {/* Resumo rápido */}
            <div className="grid animate-fade-up grid-cols-2 gap-px overflow-hidden rounded-2xl bg-line shadow-card ring-1 ring-line sm:grid-cols-3">
              {facts.map((f) => (
                <div key={f.label} className="flex items-center gap-3 bg-white p-4 sm:p-5">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><f.icon className="size-5" aria-hidden /></span>
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-muted">{f.label}</p>
                    <p className="font-semibold leading-snug text-ink [overflow-wrap:anywhere]">{f.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {job.description && (
              <Panel icon={Info} title="Sobre a vaga">
                <p className="whitespace-pre-line leading-relaxed text-ink/85">{job.description}</p>
              </Panel>
            )}

            {freelance && (job.freelanceDuration || job.freelancePaymentType || job.freelanceHoursPerWeek) && (
              <Panel icon={Timer} title="Detalhes do projeto freelance" tone="fuchsia">
                <dl className="grid gap-3 sm:grid-cols-3">
                  {job.freelanceDuration && <Fact icon={Hourglass} label="Duração" value={job.freelanceDuration} />}
                  {job.freelancePaymentType && <Fact icon={Wallet} label="Pagamento" value={FREELANCE_PAYMENT[job.freelancePaymentType] || job.freelancePaymentType} />}
                  {job.freelanceHoursPerWeek && <Fact icon={CalendarClock} label="Dedicação" value={`${job.freelanceHoursPerWeek}h por semana`} />}
                </dl>
              </Panel>
            )}

            {sections.map((s) => (
              <Panel key={s.title} icon={s.icon} title={s.title}>
                <ul className="space-y-2.5">
                  {s.items.map((item, i) => (
                    <li key={i} className="flex gap-3 leading-relaxed text-ink/85">
                      <span className="mt-1 grid size-5 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-600"><Check className="size-3.5" aria-hidden /></span>
                      {item}
                    </li>
                  ))}
                </ul>
              </Panel>
            ))}

            {company && (coId || company.description) && <CompanyPanel company={company} />}
          </div>

          {/* ── Lateral: candidatura ── */}
          <aside className="lg:sticky lg:top-24">
            <div ref={ctaRef} className="animate-fade-up overflow-hidden rounded-3xl bg-white shadow-lift ring-1 ring-line [animation-delay:80ms]">
              <div className="bg-gradient-to-br from-brand-50 via-white to-white p-6">
                <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Remuneração</p>
                <p className={cn('mt-1 font-display text-2xl font-bold', hasSalary(job) ? 'text-emerald-700' : 'text-navy')}>
                  {hasSalary(job) ? job.salary : 'A combinar'}
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <span className={cn('rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset', MODALITY_TONE[job.type])}>{job.type}</span>
                  {job.contract && <span className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-inset ring-line">{job.contract}</span>}
                </div>
              </div>
              <div className="space-y-3 p-6 pt-4">
                <ApplyCta user={user} applied={applied} onApply={startApply} />
                <div className="grid grid-cols-2 gap-3">
                  <SaveJobButton jobId={job.id} withLabel className="w-full" />
                  <ShareButton job={job} />
                </div>
              </div>
            </div>
          </aside>
        </Container>

        {related.length > 0 && (
          <Container wide className="mt-16">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">Outras vagas</h2>
              <Link to={PATHS.vagas} className="inline-flex items-center gap-1 text-sm font-semibold text-brand-700 hover:underline">
                Ver todas <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((j) => <JobTeaser key={j.id} job={j} />)}
            </div>
          </Container>
        )}
      </section>

      {/* ── Barra fixa no celular ── */}
      <div
        className={cn(
          'fixed inset-x-0 bottom-0 z-40 border-t border-line bg-white/95 px-5 py-3 shadow-[0_-8px_24px_rgb(20_33_61/0.08)] backdrop-blur transition-transform duration-300 lg:hidden print:hidden',
          showBar ? 'translate-y-0' : 'translate-y-full',
        )}
        aria-hidden={!showBar}
        inert={!showBar ? '' : undefined}
      >
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs text-muted">{job.title}</p>
            <p className={cn('truncate font-semibold', hasSalary(job) ? 'text-emerald-700' : 'text-ink')}>{hasSalary(job) ? job.salary : 'Salário a combinar'}</p>
          </div>
          <div className="shrink-0"><ApplyCta user={user} applied={applied} onApply={startApply} compact /></div>
        </div>
      </div>

      {user?.role === 'CANDIDATE' && (
        <ApplyDialog
          job={job}
          open={applyOpen}
          onClose={() => setApplyOpen(false)}
          onDone={(r) => { setApplyOpen(false); setDone(r) }}
        />
      )}

      <Dialog open={!!done} onClose={() => setDone(null)} size="sm">
        <div className="flex flex-col items-center pb-2 pt-2 text-center">
          <span className="relative grid size-20 animate-pop-in place-items-center">
            <span className="absolute inset-0 animate-ping rounded-full bg-emerald-200 opacity-40 [animation-iteration-count:2]" />
            <span className="relative grid size-20 place-items-center rounded-full bg-emerald-500 text-white shadow-lg">
              {done?.duplicate ? <Info className="size-9" aria-hidden /> : <PartyPopper className="size-9" aria-hidden />}
            </span>
          </span>
          <h2 className="mt-6 font-display text-2xl font-bold text-navy">
            {done?.duplicate ? 'Você já se candidatou' : 'Candidatura enviada!'}
          </h2>
          <p className="mt-2 text-muted">
            {done?.duplicate
              ? 'Sua candidatura para esta vaga já estava registrada.'
              : `${name} recebeu seus dados. Você acompanha o andamento pelo seu painel.`}
          </p>
          <div className="mt-7 flex w-full flex-col gap-2 sm:flex-row">
            <Button to={PATHS.painelCandidato} className="flex-1">Ir para o meu painel</Button>
            <Button variant="secondary" to={PATHS.vagas} className="flex-1">Ver outras vagas</Button>
          </div>
        </div>
      </Dialog>
    </>
  )
}

/**
 * A barra fixa do celular só aparece quando o cartão de candidatura saiu
 * da tela e o rodapé ainda não chegou (para não cobri-lo).
 */
function useMobileBar(ctaRef) {
  const [ctaVisible, setCtaVisible] = useState(true)
  const [footerVisible, setFooterVisible] = useState(false)
  useEffect(() => {
    const footer = document.querySelector('footer')
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.target === ctaRef.current) setCtaVisible(e.isIntersecting)
        else setFooterVisible(e.isIntersecting)
      }
    })
    if (ctaRef.current) io.observe(ctaRef.current)
    if (footer) io.observe(footer)
    return () => io.disconnect()
  }, [ctaRef])
  return !ctaVisible && !footerVisible
}

/** Botão principal: muda conforme login, papel e se já houve candidatura. */
function ApplyCta({ user, applied, onApply, compact = false }) {
  if (applied) {
    return (
      <span className={cn('inline-flex w-full items-center justify-center gap-2 rounded-full bg-emerald-50 font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-100', compact ? 'h-11 px-4 text-sm' : 'h-13 px-6')}>
        <CheckCircle2 className="size-5" aria-hidden /> {compact ? 'Enviada' : 'Candidatura enviada'}
      </span>
    )
  }
  if (user && user.role !== 'CANDIDATE') {
    return compact ? null : (
      <p className="rounded-2xl bg-canvas p-4 text-sm text-muted">
        Você está com uma conta de <strong className="text-ink">empresa</strong>. Para se candidatar, entre com uma conta de candidato.
      </p>
    )
  }
  return (
    <Button onClick={onApply} size={compact ? 'md' : 'lg'} className={cn('group w-full', !compact && 'shadow-lg shadow-brand-600/25')}>
      {user ? 'Candidatar-se' : compact ? 'Candidatar-se' : 'Entrar para se candidatar'}
      <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" aria-hidden />
    </Button>
  )
}

function ShareButton({ job }) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = jobUrl(job.id)
    try {
      if (navigator.share) { await navigator.share({ title: job.title, text: `${job.title} · ${companyName(job)}`, url }); return }
      await navigator.clipboard.writeText(url)
      setCopied(true)
      setTimeout(() => setCopied(false), 2200)
    } catch { /* usuário cancelou o compartilhamento */ }
  }
  return (
    <button
      type="button"
      onClick={share}
      className={cn(
        'inline-flex h-11 w-full items-center justify-center gap-2 rounded-full px-5 text-[15px] font-semibold ring-1 transition-all',
        copied ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-white text-ink ring-line hover:text-brand-700 hover:ring-brand-300',
      )}
    >
      {copied ? <Check className="size-5" aria-hidden /> : <Share2 className="size-5" aria-hidden />}
      <span aria-live="polite">{copied ? 'Link copiado' : 'Compartilhar'}</span>
    </button>
  )
}

function Panel({ icon: Icon, title, tone = 'brand', children }) {
  return (
    <section className="animate-fade-up rounded-2xl bg-white p-6 ring-1 ring-line sm:p-8">
      <h2 className="mb-4 flex items-center gap-3 font-display text-xl font-bold text-navy">
        <span className={cn('grid size-9 place-items-center rounded-xl', tone === 'fuchsia' ? 'bg-fuchsia-50 text-fuchsia-600' : 'bg-brand-50 text-brand-600')}>
          <Icon className="size-5" aria-hidden />
        </span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Fact({ icon: Icon, label, value }) {
  return (
    <div className="rounded-xl bg-fuchsia-50/60 p-4 ring-1 ring-inset ring-fuchsia-100">
      <dt className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-fuchsia-700"><Icon className="size-3.5" aria-hidden />{label}</dt>
      <dd className="mt-1 font-semibold text-ink">{value}</dd>
    </div>
  )
}

function CompanyPanel({ company }) {
  const place = [company.city, company.state].filter(Boolean).join(', ')
  return (
    <section className="animate-fade-up rounded-2xl bg-white p-6 ring-1 ring-line sm:p-8">
      <div className="flex items-start gap-4">
        <CompanyLogo src={company.logoUrl} name={company.name} size="lg" />
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Sobre a empresa</p>
          <h2 className="mt-1 font-display text-xl font-bold text-navy">{company.name}</h2>
          <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm text-muted">
            {company.industry && <span className="inline-flex items-center gap-1.5"><Building2 className="size-4" aria-hidden />{company.industry}</span>}
            {place && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" aria-hidden />{place}</span>}
            {COMPANY_SIZES[company.size] && <span>{COMPANY_SIZES[company.size]}</span>}
          </div>
        </div>
      </div>
      {company.description && <p className="mt-5 line-clamp-4 whitespace-pre-line leading-relaxed text-ink/80">{company.description}</p>}
      {company.id && (
        <Link to={PATHS.empresa(company.id)} state={{ company }} className="group mt-5 inline-flex items-center gap-1.5 font-semibold text-brand-700">
          Ver perfil e outras vagas <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
        </Link>
      )}
    </section>
  )
}

function DetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando vaga">
      <div className="bg-ocean pb-32 pt-10">
        <Container wide>
          <div className="h-8 w-24 rounded-full bg-white/10" />
          <div className="mt-8 flex items-center gap-6">
            <div className="size-24 rounded-3xl bg-white/10" />
            <div className="flex-1 space-y-3">
              <div className="h-10 w-2/3 rounded-lg bg-white/10" />
              <div className="h-5 w-1/3 rounded-lg bg-white/10" />
            </div>
          </div>
        </Container>
      </div>
      <Container wide className="-mt-20 grid gap-6 pb-20 lg:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="skeleton h-40 rounded-2xl" />
          <div className="skeleton h-64 rounded-2xl" />
        </div>
        <div className="skeleton h-72 rounded-3xl" />
      </Container>
    </div>
  )
}
