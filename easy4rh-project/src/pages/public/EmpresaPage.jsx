import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ArrowLeft, Building2, MapPin, Users, Landmark, Globe, Star, Target, Sparkles, Briefcase, PlayCircle, ArrowRight, ExternalLink, Inbox,
} from 'lucide-react'
import { companiesApi, jobsApi } from '../../services/api'
import { normalizeJob } from '../../context/JobsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { Button, Container, cn } from '../../components/ui'
import CompanyLogo from '../../components/jobs/CompanyLogo'
import JobCard, { JobCardSkeleton } from '../../components/jobs/JobCard'
import { InstagramIcon, LinkedInIcon } from '../../components/layout/SocialIcons'
import { COMPANY_SIZES } from '../../components/jobs/jobMeta'
import NotFoundPage from './NotFoundPage'

const listOf = (d) => (Array.isArray(d) ? d : d?.data || d?.jobs || [])
const isYouTube = (url) => /youtube\.com|youtu\.be/.test(url || '')
function youTubeEmbed(url) {
  const m = url.match(/(?:v=|youtu\.be\/|embed\/)([A-Za-z0-9_-]{11})/)
  return m ? `https://www.youtube-nocookie.com/embed/${m[1]}` : url
}
/** Aceita "loja.com.br" sem protocolo; descarta esquemas que não sejam http(s). */
function safeUrl(url) {
  if (!url) return null
  const withProto = /^https?:\/\//i.test(url) ? url : `https://${url}`
  try { const u = new URL(withProto); return ['http:', 'https:'].includes(u.protocol) ? u.href : null } catch { return null }
}

export default function EmpresaPage() {
  const { id } = useParams()
  const { state, key: locationKey } = useLocation()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const initial = state?.company?.id === id ? state.company : null
  const [company, setCompany] = useState(initial)
  const [status, setStatus] = useState(initial ? 'ready' : 'loading')
  const [jobs, setJobs] = useState(null)
  useDocumentTitle(company?.name || 'Empresa')

  useEffect(() => {
    let alive = true
    setCompany(initial); setStatus(initial ? 'ready' : 'loading'); setJobs(null)
    companiesApi.get(id)
      .then((c) => { if (alive) { setCompany(c); setStatus('ready') } })
      .catch(() => { if (alive && !initial) setStatus('missing') })
    jobsApi.list({ companyId: id, limit: 100 })
      .then((d) => alive && setJobs(listOf(d).map(normalizeJob)))
      .catch(() => alive && setJobs([]))
    return () => { alive = false }
  }, [id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (status === 'missing') return <NotFoundPage />
  if (!company) return <HeaderSkeleton />

  const tabs = [
    { key: 'sobre', label: 'Sobre', icon: Building2 },
    { key: 'vagas', label: 'Vagas', icon: Briefcase, count: jobs?.length },
    ...(company.aboutVideoUrl ? [{ key: 'video', label: 'Vídeo', icon: PlayCircle }] : []),
  ]
  const tab = tabs.some((t) => t.key === params.get('aba')) ? params.get('aba') : 'sobre'
  const setTab = (key) => setParams(key === 'sobre' ? {} : { aba: key }, { replace: true })

  const place = [company.city, company.state].filter(Boolean).join(', ')
  const links = [
    { href: safeUrl(company.website), label: 'Site', icon: Globe },
    { href: safeUrl(company.linkedinUrl), label: 'LinkedIn', icon: LinkedInIcon },
    { href: safeUrl(company.instagramUrl), label: 'Instagram', icon: InstagramIcon },
    { href: safeUrl(company.glassdoorUrl), label: 'Glassdoor', icon: Star },
  ].filter((l) => l.href)

  return (
    <>
      {/* ── Cabeçalho ── */}
      <section className="relative overflow-hidden bg-ocean text-white">
        <div className="pointer-events-none absolute -left-24 -top-32 size-[28rem] rounded-full bg-brand-600/35 blur-3xl" aria-hidden />
        <div className="pointer-events-none absolute -bottom-40 right-0 size-[26rem] rounded-full bg-processos/20 blur-3xl" aria-hidden />
        <Container wide className="relative pb-10 pt-8 sm:pt-10">
          <button
            type="button"
            onClick={() => (locationKey !== 'default' ? navigate(-1) : navigate(PATHS.vagas))}
            className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1.5 text-sm font-medium text-white/85 ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/20"
          >
            <ArrowLeft className="size-4" aria-hidden /> Voltar
          </button>

          <div className="mt-8 flex animate-fade-up flex-col gap-6 sm:flex-row sm:items-end">
            <CompanyLogo src={company.logoUrl} name={company.name} size="xl" className="bg-white shadow-xl ring-4 ring-white/15" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">Perfil da empresa</p>
              <h1 className="mt-2 font-display text-3xl font-bold leading-tight sm:text-5xl">{company.name}</h1>
              <div className="mt-4 flex flex-wrap gap-2 text-sm">
                {company.industry && <HeroTag icon={Building2}>{company.industry}</HeroTag>}
                {place && <HeroTag icon={MapPin}>{place}</HeroTag>}
                {COMPANY_SIZES[company.size] && <HeroTag icon={Users}>{COMPANY_SIZES[company.size]}</HeroTag>}
              </div>
            </div>
            {jobs && (
              <button
                type="button"
                onClick={() => setTab('vagas')}
                className="group shrink-0 rounded-2xl bg-white/10 px-6 py-4 text-left ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/15"
              >
                <span className="block font-display text-4xl font-bold leading-none">{jobs.length}</span>
                <span className="mt-1 flex items-center gap-1 text-sm text-white/75">
                  {jobs.length === 1 ? 'vaga aberta' : 'vagas abertas'}
                  <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden />
                </span>
              </button>
            )}
          </div>
        </Container>

        {/* Abas */}
        <Container wide className="relative">
          <div role="tablist" aria-label="Seções da empresa" className="-mb-px flex gap-1 overflow-x-auto">
            {tabs.map((t) => (
              <button
                key={t.key}
                role="tab"
                type="button"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={cn(
                  'relative inline-flex shrink-0 items-center gap-2 rounded-t-2xl px-5 py-3.5 text-sm font-semibold transition-colors',
                  tab === t.key ? 'bg-canvas text-navy' : 'text-white/70 hover:bg-white/5 hover:text-white',
                )}
              >
                <t.icon className="size-4" aria-hidden /> {t.label}
                {t.count != null && (
                  <span className={cn('rounded-full px-2 py-0.5 text-xs font-bold', tab === t.key ? 'bg-brand-100 text-brand-700' : 'bg-white/10')}>{t.count}</span>
                )}
              </button>
            ))}
          </div>
        </Container>
      </section>

      {/* ── Conteúdo ── */}
      <section className="bg-canvas py-10 sm:py-14">
        <Container wide>
          <div key={tab} className="animate-fade-up">
            {tab === 'sobre' && (
              <div className="grid gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
                <div className="space-y-6">
                  {company.description && (
                    <Card title="Sobre a empresa" icon={Building2}>
                      <p className="whitespace-pre-line leading-relaxed text-ink/85">{company.description}</p>
                    </Card>
                  )}
                  {company.mission && (
                    <Card title="Missão" icon={Target} tone="emerald">
                      <p className="whitespace-pre-line text-lg leading-relaxed text-ink/85">{company.mission}</p>
                    </Card>
                  )}
                  {company.values && (
                    <Card title="Valores" icon={Sparkles} tone="violet">
                      <Values text={company.values} />
                    </Card>
                  )}
                  {!company.description && !company.mission && !company.values && (
                    <Empty icon={Building2} title="Perfil em construção" text="Esta empresa ainda não adicionou uma apresentação." />
                  )}
                </div>

                <aside className="space-y-4 lg:sticky lg:top-24">
                  <div className="rounded-2xl bg-white p-6 ring-1 ring-line">
                    <h2 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">Informações</h2>
                    <dl className="mt-4 space-y-4">
                      <Info icon={Building2} label="Setor" value={company.industry} />
                      <Info icon={Users} label="Porte" value={COMPANY_SIZES[company.size]} />
                      <Info icon={MapPin} label="Localização" value={place} />
                      <Info icon={Landmark} label="Natureza jurídica" value={company.legalNature} />
                    </dl>
                    {links.length > 0 && (
                      <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
                        {links.map((l) => (
                          <a
                            key={l.label}
                            href={l.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-canvas px-3.5 py-2 text-sm font-semibold text-ink ring-1 ring-inset ring-line transition-colors hover:text-brand-700 hover:ring-brand-200"
                          >
                            <l.icon className="size-4" aria-hidden /> {l.label}
                            <ExternalLink className="size-3 text-muted" aria-hidden />
                          </a>
                        ))}
                      </div>
                    )}
                  </div>
                  {jobs?.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTab('vagas')}
                      className="group flex w-full items-center justify-between rounded-2xl bg-gradient-to-br from-brand-600 to-navy p-6 text-left text-white transition-shadow hover:shadow-lift"
                    >
                      <span>
                        <span className="block font-display text-lg font-bold">{jobs.length === 1 ? '1 vaga aberta' : `${jobs.length} vagas abertas`}</span>
                        <span className="text-sm text-white/75">Veja as oportunidades</span>
                      </span>
                      <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                    </button>
                  )}
                </aside>
              </div>
            )}

            {tab === 'vagas' && (
              <div className="mx-auto max-w-4xl">
                <h2 className="font-display text-2xl font-bold text-navy">Vagas abertas em {company.name}</h2>
                <div className="mt-6 space-y-4">
                  {jobs === null && Array.from({ length: 3 }, (_, i) => <JobCardSkeleton key={i} />)}
                  {jobs?.length === 0 && (
                    <Empty icon={Inbox} title="Nenhuma vaga aberta agora" text={`${company.name} não tem vagas publicadas no momento.`}>
                      <Button to={PATHS.vagas}>Ver todas as vagas</Button>
                    </Empty>
                  )}
                  {jobs?.map((j, i) => <JobCard key={j.id} job={j} index={i} />)}
                </div>
              </div>
            )}

            {tab === 'video' && company.aboutVideoUrl && (
              <div className="mx-auto max-w-4xl">
                <div className="aspect-video overflow-hidden rounded-3xl bg-black shadow-lift">
                  {isYouTube(company.aboutVideoUrl) ? (
                    <iframe
                      src={youTubeEmbed(company.aboutVideoUrl)}
                      className="size-full"
                      allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                      title={`Vídeo institucional de ${company.name}`}
                    />
                  ) : (
                    <video src={safeUrl(company.aboutVideoUrl) || undefined} controls className="size-full object-contain" />
                  )}
                </div>
              </div>
            )}
          </div>

          <p className="mt-12 text-center text-sm text-muted">
            Procurando outras oportunidades? <Link to={PATHS.vagas} className="font-semibold text-brand-700 hover:underline">Ver todas as vagas</Link>
          </p>
        </Container>
      </section>
    </>
  )
}

function HeroTag({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1.5 font-medium text-white/85 ring-1 ring-inset ring-white/15">
      <Icon className="size-4" aria-hidden /> {children}
    </span>
  )
}

const TONES = {
  brand: 'bg-brand-50 text-brand-600',
  emerald: 'bg-emerald-50 text-emerald-600',
  violet: 'bg-violet-50 text-violet-600',
}

function Card({ title, icon: Icon, tone = 'brand', children }) {
  return (
    <section className="rounded-2xl bg-white p-6 ring-1 ring-line sm:p-8">
      <h2 className="mb-4 flex items-center gap-3 font-display text-xl font-bold text-navy">
        <span className={cn('grid size-9 place-items-center rounded-xl', TONES[tone])}><Icon className="size-5" aria-hidden /></span>
        {title}
      </h2>
      {children}
    </section>
  )
}

function Info({ icon: Icon, label, value }) {
  if (!value) return null
  return (
    <div className="flex gap-3">
      <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-canvas text-muted"><Icon className="size-4" aria-hidden /></span>
      <div>
        <dt className="text-xs font-semibold uppercase tracking-wide text-muted">{label}</dt>
        <dd className="font-medium text-ink">{value}</dd>
      </div>
    </div>
  )
}

function Values({ text }) {
  const items = text.split(/\n|;|•/).map((v) => v.trim().replace(/^[-*]\s*/, '')).filter(Boolean)
  if (items.length <= 1) return <p className="whitespace-pre-line leading-relaxed text-ink/85">{text}</p>
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((v, i) => (
        <li key={i} className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3.5 py-1.5 text-sm font-semibold text-violet-700 ring-1 ring-inset ring-violet-100">
          <Sparkles className="size-3.5" aria-hidden /> {v}
        </li>
      ))}
    </ul>
  )
}

function Empty({ icon: Icon, title, text, children }) {
  return (
    <div className="flex flex-col items-center rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-line">
      <span className="grid size-16 place-items-center rounded-full bg-brand-50 text-brand-600"><Icon className="size-7" aria-hidden /></span>
      <h3 className="mt-5 font-display text-xl font-bold text-navy">{title}</h3>
      <p className="mt-2 max-w-md text-muted">{text}</p>
      {children && <div className="mt-6">{children}</div>}
    </div>
  )
}

function HeaderSkeleton() {
  return (
    <div aria-busy="true" aria-label="Carregando empresa">
      <div className="bg-ocean pb-16 pt-10">
        <Container wide>
          <div className="h-8 w-24 rounded-full bg-white/10" />
          <div className="mt-8 flex items-end gap-6">
            <div className="size-28 rounded-3xl bg-white/10" />
            <div className="flex-1 space-y-3"><div className="h-4 w-32 rounded bg-white/10" /><div className="h-12 w-1/2 rounded-lg bg-white/10" /></div>
          </div>
        </Container>
      </div>
      <Container wide className="grid gap-6 py-10 lg:grid-cols-[1fr_340px]">
        <div className="skeleton h-64 rounded-2xl" />
        <div className="skeleton h-56 rounded-2xl" />
      </Container>
    </div>
  )
}
