import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  Search, MapPin, SlidersHorizontal, X, ArrowDownWideNarrow, RefreshCw, SearchX, Briefcase,
  ClipboardCheck, LayoutDashboard, Bookmark, UserPlus, Building2, ArrowRight, Loader2,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useJobs } from '../../context/JobsContext'
import { useJobSearch } from '../../hooks/useJobSearch'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS, dashboardPathFor } from '../../routes/paths'
import { Button, Container, Dialog, cn } from '../../components/ui'
import JobCard, { JobCardSkeleton } from '../../components/jobs/JobCard'
import JobFilters from '../../components/jobs/JobFilters'
import { FILTER_GROUPS, SORTS, readSearch, toApiFilters, countActiveFilters } from '../../components/jobs/jobMeta'

const SUGGESTIONS = ['Vendedor', 'Gerente de loja', 'Operador de caixa', 'Estoquista', 'Visual merchandising']
const RECRUITER_ROLES = ['RECRUITER', 'RECRUITER_INSTRUCTOR', 'ADMIN']
const plural = (n, one, many) => `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`

export default function VagasPage() {
  useDocumentTitle('Vagas')
  const [params, setParams] = useSearchParams()
  const search = useMemo(() => readSearch(params), [params])
  const apiFilters = useMemo(() => toApiFilters(search), [search])
  const result = useJobSearch(apiFilters)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const resultsRef = useRef(null)

  /** Atualiza a URL: valores vazios saem; `true` vira "1". */
  const update = (patch, { push = false } = {}) => {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      for (const [k, v] of Object.entries(patch)) {
        if (v === '' || v === false || v == null) next.delete(k)
        else next.set(k, v === true ? '1' : v)
      }
      return next
    }, { replace: !push })
  }

  const clearAll = () => setParams(search.ordem !== 'recentes' ? { ordem: search.ordem } : {}, { replace: true })

  const onSearch = (q, cidade) => {
    update({ q: q.trim(), cidade: cidade.trim() }, { push: true })
    // No celular a lista fica abaixo do herói: rola até ela
    if (window.innerWidth < 1024) {
      requestAnimationFrame(() => resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
    }
  }

  const activeCount = countActiveFilters(search)
  const hasQuery = !!(search.q || search.cidade || activeCount)

  return (
    <>
      <Hero search={search} onSearch={onSearch} />

      <section ref={resultsRef} className="scroll-mt-20 bg-canvas py-10 sm:py-14">
        <Container wide>
          <div className="grid gap-8 lg:grid-cols-[300px_1fr]">
            {/* ── Filtros (desktop) ── */}
            <aside className="hidden lg:block">
              <div className="sticky top-24 space-y-5">
                <div className="rounded-2xl bg-white p-6 ring-1 ring-line">
                  <div className="mb-5 flex items-center justify-between">
                    <h2 className="flex items-center gap-2 font-display text-lg font-bold text-navy">
                      <SlidersHorizontal className="size-4.5 text-brand-600" aria-hidden /> Filtros
                    </h2>
                    {activeCount > 0 && (
                      <button type="button" onClick={clearAll} className="text-sm font-semibold text-brand-700 hover:underline">Limpar</button>
                    )}
                  </div>
                  <JobFilters search={search} onChange={(p) => update(p)} />
                </div>
                <AccountCard />
              </div>
            </aside>

            {/* ── Resultados ── */}
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-3">
                <p className="mr-auto text-[15px] text-muted" aria-live="polite">
                  {result.status === 'loading' ? 'Buscando vagas…' : (
                    <>
                      <strong className="font-display text-xl font-bold text-navy">{result.total.toLocaleString('pt-BR')}</strong>{' '}
                      {result.total === 1 ? 'vaga encontrada' : 'vagas encontradas'}
                      {search.q && <> para <strong className="text-ink">“{search.q}”</strong></>}
                    </>
                  )}
                </p>

                <button
                  type="button"
                  onClick={() => setFiltersOpen(true)}
                  className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:ring-brand-300 lg:hidden"
                >
                  <SlidersHorizontal className="size-4" aria-hidden /> Filtros
                  {activeCount > 0 && <span className="grid size-5 place-items-center rounded-full bg-brand-600 text-[11px] font-bold text-white">{activeCount}</span>}
                </button>

                <label className="relative inline-flex items-center">
                  <span className="sr-only">Ordenar por</span>
                  <ArrowDownWideNarrow className="pointer-events-none absolute left-3.5 size-4 text-muted" aria-hidden />
                  <select
                    value={search.ordem}
                    onChange={(e) => update({ ordem: e.target.value === 'recentes' ? '' : e.target.value })}
                    className="h-11 appearance-none rounded-full bg-white pl-10 pr-9 text-sm font-semibold text-ink ring-1 ring-line transition-colors hover:ring-brand-300 focus:outline-none focus:ring-2 focus:ring-brand-400"
                  >
                    {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
                  </select>
                  <svg className="pointer-events-none absolute right-3.5 size-4 text-muted" viewBox="0 0 20 20" aria-hidden><path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
                </label>
              </div>

              <ActiveFilters search={search} onRemove={(p) => update(p)} onClear={clearAll} />

              <div className="mt-6 space-y-4">
                {result.status === 'loading' && Array.from({ length: 4 }, (_, i) => <JobCardSkeleton key={i} />)}

                {result.status === 'error' && (
                  <StateBox icon={RefreshCw} title="Não conseguimos carregar as vagas" text={result.error}>
                    <Button onClick={result.retry}><RefreshCw className="size-4" aria-hidden /> Tentar de novo</Button>
                  </StateBox>
                )}

                {result.status === 'ready' && result.jobs.length === 0 && (
                  hasQuery ? (
                    <StateBox icon={SearchX} title="Nenhuma vaga com esses critérios" text="Tente outra palavra-chave, outra cidade ou remova alguns filtros.">
                      <Button onClick={clearAll}><X className="size-4" aria-hidden /> Limpar busca e filtros</Button>
                    </StateBox>
                  ) : (
                    <StateBox icon={Briefcase} title="Ainda não há vagas abertas" text="Novas oportunidades são publicadas pelas empresas parceiras. Crie sua conta e deixe seu currículo pronto para quando elas chegarem.">
                      <Button to={PATHS.cadastro}><UserPlus className="size-4" aria-hidden /> Criar minha conta</Button>
                    </StateBox>
                  )
                )}

                {result.status === 'ready' && result.jobs.map((job, i) => <JobCard key={job.id} job={job} index={i} />)}
              </div>

              {result.status === 'ready' && result.hasMore && (
                <div className="mt-8 flex flex-col items-center gap-2">
                  <Button variant="secondary" size="lg" onClick={result.loadMore} disabled={result.loadingMore}>
                    {result.loadingMore ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <ArrowDownWideNarrow className="size-4" aria-hidden />}
                    {result.loadingMore ? 'Carregando…' : 'Carregar mais vagas'}
                  </Button>
                  <p className="text-sm text-muted">Mostrando {result.jobs.length} de {result.total.toLocaleString('pt-BR')}</p>
                </div>
              )}

              <div className="mt-8 lg:hidden"><AccountCard /></div>
            </div>
          </div>
        </Container>
      </section>

      <CompanyBand />

      {/* ── Filtros (celular) ── */}
      <Dialog
        open={filtersOpen}
        onClose={() => setFiltersOpen(false)}
        title="Filtros"
        size="md"
        footer={
          <div className="flex items-center gap-3">
            <Button variant="secondary" onClick={clearAll} disabled={!activeCount}>Limpar</Button>
            <Button className="flex-1" onClick={() => setFiltersOpen(false)}>
              {result.status === 'loading' ? 'Buscando…' : `Ver ${plural(result.total, 'vaga', 'vagas')}`}
            </Button>
          </div>
        }
      >
        <JobFilters search={search} onChange={(p) => update(p)} />
      </Dialog>
    </>
  )
}

// ── Herói com busca ─────────────────────────────────────────

function Hero({ search, onSearch }) {
  const { jobsMeta } = useJobs()
  const [q, setQ] = useState(search.q)
  const [cidade, setCidade] = useState(search.cidade)

  // Mantém os campos em sincronia quando a URL muda (voltar/avançar, chips)
  useEffect(() => { setQ(search.q) }, [search.q])
  useEffect(() => { setCidade(search.cidade) }, [search.cidade])

  const submit = (e) => { e.preventDefault(); onSearch(q, cidade) }
  const openJobs = jobsMeta?.total

  return (
    <section className="relative overflow-hidden bg-ocean text-white">
      {/* Fundo: brilhos e grade pontilhada */}
      <div className="pointer-events-none absolute -left-40 -top-40 size-[34rem] rounded-full bg-brand-600/30 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -bottom-48 right-0 size-[30rem] rounded-full bg-processos/20 blur-3xl" aria-hidden />
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]"
        style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, white 1px, transparent 0)', backgroundSize: '22px 22px' }}
        aria-hidden
      />

      <Container wide className="relative grid items-center gap-12 py-14 sm:py-20 lg:grid-cols-[1.25fr_1fr] lg:py-24">
        <div className="animate-fade-up">
          <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-brand-100 ring-1 ring-inset ring-white/15">
            <span className="relative flex size-2">
              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
            </span>
            {openJobs != null ? `${plural(openJobs, 'vaga aberta', 'vagas abertas')} agora` : 'Vagas no varejo'}
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.08] tracking-tight sm:text-5xl lg:text-6xl">
            Sua próxima oportunidade no{' '}
            <span className="bg-gradient-to-r from-brand-300 via-sky-300 to-processos bg-clip-text text-transparent">varejo</span>{' '}
            começa aqui.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
            Vagas de lojas, franquias e redes do varejo publicadas na Easy4RH. Encontre, salve e candidate-se em poucos passos.
          </p>

          <form onSubmit={submit} role="search" className="mt-8 rounded-2xl bg-white p-2 shadow-lift sm:rounded-full">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center">
              <label className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3 text-ink transition-colors focus-within:bg-canvas sm:rounded-full">
                <Search className="size-5 shrink-0 text-brand-600" aria-hidden />
                <span className="sr-only">Cargo ou palavra-chave</span>
                <input
                  value={q}
                  onChange={(e) => setQ(e.target.value)}
                  placeholder="Cargo ou palavra-chave"
                  className="w-full bg-transparent text-[15px] placeholder:text-muted/70 focus:outline-none"
                />
              </label>
              <span className="hidden h-8 w-px bg-line sm:block" aria-hidden />
              <label className="flex flex-1 items-center gap-3 rounded-xl px-4 py-3 text-ink transition-colors focus-within:bg-canvas sm:max-w-[15rem] sm:rounded-full">
                <MapPin className="size-5 shrink-0 text-brand-600" aria-hidden />
                <span className="sr-only">Cidade</span>
                <input
                  value={cidade}
                  onChange={(e) => setCidade(e.target.value)}
                  placeholder="Cidade"
                  className="w-full bg-transparent text-[15px] placeholder:text-muted/70 focus:outline-none"
                />
              </label>
              <Button type="submit" size="lg" className="h-12 shrink-0 sm:px-8">
                <Search className="size-4" aria-hidden /> Buscar
              </Button>
            </div>
          </form>

          <div className="mt-5 flex flex-wrap items-center gap-2 text-sm">
            <span className="text-white/60">Sugestões:</span>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => { setQ(s); onSearch(s, cidade) }}
                className="rounded-full bg-white/5 px-3 py-1 font-medium text-white/85 ring-1 ring-inset ring-white/15 transition-colors hover:bg-white/15 hover:text-white"
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <HeroArt />
      </Container>
    </section>
  )
}

/** Composição decorativa do herói: três cartões flutuando com o fluxo da candidatura. */
function HeroArt() {
  const steps = [
    { icon: Search, title: 'Encontre', text: 'Filtre por cidade, modalidade e experiência.', tone: 'bg-brand-500' },
    { icon: ClipboardCheck, title: 'Candidate-se', text: 'Currículo, perguntas da empresa e envio.', tone: 'bg-processos' },
    { icon: LayoutDashboard, title: 'Acompanhe', text: 'Veja o andamento no seu painel.', tone: 'bg-performance' },
  ]
  return (
    <div className="relative hidden h-full min-h-[22rem] lg:block" aria-hidden>
      {steps.map((s, i) => (
        <div
          key={s.title}
          className="absolute w-72 animate-float rounded-2xl bg-white/[0.07] p-5 shadow-2xl ring-1 ring-inset ring-white/15 backdrop-blur-md"
          style={{
            top: `${8 + i * 30}%`,
            left: i === 1 ? '22%' : i === 2 ? '6%' : '30%',
            animationDelay: `${i * -2}s`,
          }}
        >
          <div className="flex items-center gap-3">
            <span className={cn('grid size-10 place-items-center rounded-xl text-white shadow-lg', s.tone)}>
              <s.icon className="size-5" />
            </span>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-white/50">Passo {i + 1}</p>
              <p className="font-display text-lg font-bold">{s.title}</p>
            </div>
          </div>
          <p className="mt-3 text-sm text-white/70">{s.text}</p>
        </div>
      ))}
    </div>
  )
}

// ── Peças da listagem ───────────────────────────────────────

function ActiveFilters({ search, onRemove, onClear }) {
  const chips = []
  if (search.q) chips.push({ key: 'q', label: `“${search.q}”` })
  if (search.cidade) chips.push({ key: 'cidade', label: search.cidade, icon: MapPin })
  for (const g of FILTER_GROUPS) {
    if (search[g.param]) chips.push({ key: g.param, label: g.options.find((o) => o.value === search[g.param])?.label })
  }
  if (search.uf) chips.push({ key: 'uf', label: search.uf, icon: MapPin })
  if (!chips.length) return null

  return (
    <div className="mt-4 flex flex-wrap items-center gap-2">
      {chips.map((c) => (
        <button
          key={c.key}
          type="button"
          onClick={() => onRemove({ [c.key]: '' })}
          className="group inline-flex animate-pop-in items-center gap-1.5 rounded-full bg-brand-50 py-1.5 pl-3 pr-2 text-sm font-medium text-brand-800 ring-1 ring-inset ring-brand-100 transition-colors hover:bg-brand-100"
          aria-label={`Remover filtro ${c.label}`}
        >
          {c.icon && <c.icon className="size-3.5" aria-hidden />}
          {c.label}
          <X className="size-3.5 rounded-full text-brand-500 transition-colors group-hover:text-brand-800" aria-hidden />
        </button>
      ))}
      {chips.length > 1 && (
        <button type="button" onClick={onClear} className="px-2 text-sm font-semibold text-muted hover:text-ink">Limpar tudo</button>
      )}
    </div>
  )
}

function StateBox({ icon: Icon, title, text, children }) {
  return (
    <div className="flex animate-fade-up flex-col items-center rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-line sm:py-20">
      <span className="relative grid size-20 place-items-center">
        <span className="absolute inset-0 rounded-full bg-brand-50" />
        <span className="absolute inset-2 rounded-full bg-brand-100/70" />
        <Icon className="relative size-8 text-brand-600" aria-hidden />
      </span>
      <h3 className="mt-6 font-display text-xl font-bold text-navy">{title}</h3>
      <p className="mt-2 max-w-md text-muted">{text}</p>
      <div className="mt-6">{children}</div>
    </div>
  )
}

/** Atalhos da conta, conforme quem está navegando. */
function AccountCard() {
  const { user, savedJobs } = useAuth()

  if (user && RECRUITER_ROLES.includes(user.role)) {
    return (
      <CardShell icon={Building2} title="Publique uma vaga" text="Crie vagas, receba candidaturas e acompanhe tudo pelo painel do recrutador.">
        <Button to={dashboardPathFor(user)} variant="light" className="w-full">Ir para o painel <ArrowRight className="size-4" aria-hidden /></Button>
      </CardShell>
    )
  }
  if (user) {
    return (
      <CardShell icon={Bookmark} title={savedJobs.length ? plural(savedJobs.length, 'vaga salva', 'vagas salvas') : 'Salve vagas para depois'} text="Suas vagas salvas e candidaturas ficam no seu painel.">
        <Button to={PATHS.painelCandidato} variant="light" className="w-full">Meu painel <ArrowRight className="size-4" aria-hidden /></Button>
      </CardShell>
    )
  }
  return (
    <CardShell icon={UserPlus} title="Crie sua conta" text="Salve vagas, envie seu currículo e acompanhe suas candidaturas.">
      <Button to={PATHS.cadastro} variant="light" className="w-full">Criar conta grátis</Button>
      <p className="mt-3 text-center text-sm text-white/60">Já tem conta? <Link to={PATHS.login} className="font-semibold text-white hover:underline">Entrar</Link></p>
    </CardShell>
  )
}

function CardShell({ icon: Icon, title, text, children }) {
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-brand-600 to-navy p-6 text-white">
      <div className="pointer-events-none absolute -right-10 -top-10 size-36 rounded-full bg-white/10" aria-hidden />
      <span className="relative grid size-11 place-items-center rounded-xl bg-white/15"><Icon className="size-5" aria-hidden /></span>
      <h3 className="relative mt-4 font-display text-lg font-bold">{title}</h3>
      <p className="relative mt-1 text-sm text-white/75">{text}</p>
      <div className="relative mt-5">{children}</div>
    </div>
  )
}

function CompanyBand() {
  const { user } = useAuth()
  const isRecruiter = user && RECRUITER_ROLES.includes(user.role)
  return (
    <section className="bg-canvas pb-16 sm:pb-24">
      <Container wide>
        <div className="relative overflow-hidden rounded-3xl bg-ocean px-6 py-12 text-white sm:px-12 lg:flex lg:items-center lg:justify-between lg:gap-10">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-brand-600/40 blur-3xl" aria-hidden />
          <div className="relative max-w-2xl">
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">Para empresas</p>
            <h2 className="mt-3 font-display text-3xl font-bold leading-tight sm:text-4xl">Precisa contratar para a sua loja?</h2>
            <p className="mt-4 text-lg text-white/75">
              Publique vagas, organize a triagem com perguntas e acompanhe os candidatos. Se preferir, nossa consultoria conduz o recrutamento com você.
            </p>
          </div>
          <div className="relative mt-8 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
            <Button to={isRecruiter ? dashboardPathFor(user) : PATHS.cadastro} variant="light" size="lg">
              {isRecruiter ? 'Publicar vaga' : 'Cadastrar empresa'} <ArrowRight className="size-4" aria-hidden />
            </Button>
            <Button to={PATHS.contato} variant="outlineLight" size="lg">Falar com a Easy4RH</Button>
          </div>
        </div>
      </Container>
    </section>
  )
}
