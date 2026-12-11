import { useMemo, useState } from 'react'
import { FileText, MapPin, Search, Sparkles, Star, Users } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { Avatar, EmptyState, PageHeader, Panel, SkeletonRows, StatusPill, inputCls, selectCls, selectStyle } from '../../../components/dashboard/kit'
import { PIPELINE_STAGES, getStageColor, getStageLabel } from '../../../utils/applicationStages'
import { useRecruiter } from './RecruiterData'
import CandidateDrawer, { FitRing } from './CandidateDrawer'
import { SendDocumentDialog } from './DocumentsSection'
import { relativeDays } from './meta'

const stageRank = (s) => (s === 'REJECTED' ? -1 : PIPELINE_STAGES.findIndex((x) => x.key === s))

/**
 * Banco de talentos: todas as pessoas que já se candidataram às vagas
 * da empresa, sem repetição, para reaproveitar em processos futuros.
 */
export default function TalentsSection({ onNavigate }) {
  const { applications, appsStatus } = useRecruiter()
  const [query, setQuery] = useState('')
  const [city, setCity] = useState('')
  const [onlyCv, setOnlyCv] = useState(false)
  const [onlyFinalists, setOnlyFinalists] = useState(false)
  const [openApp, setOpenApp] = useState(null)
  const [sendTo, setSendTo] = useState(null)

  const people = useMemo(() => {
    const map = new Map()
    for (const a of applications) {
      const key = a.candidateId || a.email || a.id
      const p = map.get(key)
      if (!p) {
        map.set(key, { key, latest: a, apps: [a], bestFit: a.fit, bestStage: a.stage })
      } else {
        p.apps.push(a)
        if (a.fit != null && (p.bestFit == null || a.fit > p.bestFit)) p.bestFit = a.fit
        if (stageRank(a.stage) > stageRank(p.bestStage)) p.bestStage = a.stage
      }
    }
    return [...map.values()]
  }, [applications])

  const cities = useMemo(() => [...new Set(people.map((p) => p.latest.location).filter(Boolean))].sort(), [people])

  const visible = people.filter((p) => {
    const a = p.latest
    if (query && !`${a.name} ${a.email || ''} ${a.headline || ''} ${p.apps.map((x) => x.jobTitle).join(' ')}`.toLowerCase().includes(query.toLowerCase())) return false
    if (city && a.location !== city) return false
    if (onlyCv && !a.resumeFileName) return false
    if (onlyFinalists && stageRank(p.bestStage) < 2) return false
    return true
  })

  const chip = (on) => cn('inline-flex h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold ring-1 transition', on ? 'bg-navy text-white ring-navy' : 'bg-white text-ink ring-line hover:ring-brand-300')

  return (
    <>
      <PageHeader
        eyebrow="Recrutamento"
        title="Banco de talentos"
        description="Todas as pessoas que já se candidataram às suas vagas. Reaproveite bons perfis antes de abrir um processo do zero."
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center">
        <label className="relative block flex-1">
          <span className="sr-only">Buscar talento</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Nome, e-mail, cargo ou vaga" className={cn(inputCls, 'pl-10')} />
        </label>
        <select value={city} onChange={(e) => setCity(e.target.value)} className={cn(selectCls, 'lg:w-56')} style={selectStyle} aria-label="Filtrar por cidade">
          <option value="">Todas as cidades</option>
          {cities.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <div className="flex gap-2">
          <button type="button" onClick={() => setOnlyCv((v) => !v)} aria-pressed={onlyCv} className={chip(onlyCv)}><FileText className="size-4" aria-hidden /> Com currículo</button>
          <button type="button" onClick={() => setOnlyFinalists((v) => !v)} aria-pressed={onlyFinalists} className={chip(onlyFinalists)}><Star className="size-4" aria-hidden /> Pré-selecionados+</button>
        </div>
      </div>

      {appsStatus === 'loading' && !applications.length ? <SkeletonRows rows={4} /> : people.length === 0 ? (
        <Panel>
          <EmptyState icon={Sparkles} title="Seu banco de talentos começa com a primeira vaga"
            description="Cada pessoa que se candidatar fica guardada aqui, com respostas e currículo."
            action={<Button onClick={() => onNavigate('nova-vaga')}>Publicar vaga</Button>} />
        </Panel>
      ) : (
        <>
          <p className="mb-3 text-sm text-muted"><span className="font-semibold text-ink">{visible.length}</span> de {people.length} {people.length === 1 ? 'pessoa' : 'pessoas'}</p>
          {visible.length === 0 ? (
            <Panel><EmptyState compact icon={Users} title="Ninguém com esses filtros" /></Panel>
          ) : (
            <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {visible.map((p, i) => {
                const a = p.latest
                return (
                  <li key={p.key} style={{ animation: `fade-up .4s ${Math.min(i, 9) * 30}ms ease both` }}>
                    <button type="button" onClick={() => setOpenApp(a)}
                      className="flex h-full w-full flex-col rounded-3xl bg-white p-5 text-left shadow-card ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-brand-100">
                      <div className="flex items-start gap-3">
                        <Avatar name={a.name} size="md" />
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-[17px] font-bold text-navy">{a.name}</p>
                          <p className="truncate text-sm text-muted">{a.headline || a.email}</p>
                        </div>
                        {p.bestFit != null && <FitRing value={p.bestFit} size={42} />}
                      </div>
                      <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                        {a.location && <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{a.location}</span>}
                        {a.resumeFileName && <span className="inline-flex items-center gap-1"><FileText className="size-3.5" aria-hidden />Currículo</span>}
                        <span>Última candidatura {relativeDays(a.createdAt)}</span>
                      </div>
                      <div className="mt-auto pt-3">
                        <div className="flex flex-wrap items-center gap-1.5 border-t border-line/60 pt-3">
                          <StatusPill color={getStageColor(p.bestStage)}>{getStageLabel(p.bestStage)}</StatusPill>
                          <span className="truncate text-xs text-muted">{p.apps.length === 1 ? a.jobTitle : `${p.apps.length} vagas`}</span>
                        </div>
                      </div>
                    </button>
                  </li>
                )
              })}
            </ul>
          )}
        </>
      )}

      {openApp && <CandidateDrawer app={openApp} onClose={() => setOpenApp(null)} onSendDocument={(a) => { setOpenApp(null); setSendTo(a) }} />}
      {sendTo && <SendDocumentDialog candidate={sendTo} onClose={() => setSendTo(null)} />}
    </>
  )
}
