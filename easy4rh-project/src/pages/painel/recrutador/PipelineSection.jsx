import { useMemo, useState } from 'react'
import { ArrowDownWideNarrow, ChevronLeft, ChevronRight, Columns3, Inbox, List, RefreshCw, Search, UserX, Users } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { Avatar, EmptyState, Notice, PageHeader, Panel, StatusPill, Tabs, inputCls, selectCls, selectStyle } from '../../../components/dashboard/kit'
import { useToast } from '../../../components/dashboard/feedback'
import { PIPELINE_STAGES, getStageColor, getStageLabel } from '../../../utils/applicationStages'
import { useRecruiter } from './RecruiterData'
import CandidateDrawer, { FitRing } from './CandidateDrawer'
import { SendDocumentDialog } from './DocumentsSection'
import { relativeDays } from './meta'

const REJECTED = { key: 'REJECTED', label: 'Reprovados', color: '#ef4444' }

export default function PipelineSection({ jobFilter, onJobFilter, onNavigate }) {
  const { jobs, applications, appsStatus, appsWarning, setAppsWarning, moveApplication, reloadApplications } = useRecruiter()
  const toast = useToast()
  const [query, setQuery] = useState('')
  const [sortByFit, setSortByFit] = useState(false)
  const [showRejected, setShowRejected] = useState(false)
  const [view, setView] = useState('board')
  const [openApp, setOpenApp] = useState(null)
  const [sendTo, setSendTo] = useState(null)
  const [dragId, setDragId] = useState(null)
  const [overStage, setOverStage] = useState(null)

  const visible = useMemo(() => {
    let list = applications
    if (jobFilter) list = list.filter((a) => a.jobId === jobFilter)
    if (query) {
      const q = query.toLowerCase()
      list = list.filter((a) => `${a.name} ${a.email || ''} ${a.city || ''} ${a.jobTitle}`.toLowerCase().includes(q))
    }
    if (sortByFit) list = [...list].sort((a, b) => (b.fit ?? -1) - (a.fit ?? -1))
    return list
  }, [applications, jobFilter, query, sortByFit])

  const columns = showRejected ? [...PIPELINE_STAGES, REJECTED] : PIPELINE_STAGES
  const rejectedCount = visible.filter((a) => a.stage === 'REJECTED').length

  const move = async (app, stage) => {
    if (!app || app.stage === stage) return
    try {
      await moveApplication(app.id, stage)
      toast.success(`${app.name} → ${getStageLabel(stage)}`, { action: { label: 'Desfazer', onClick: () => moveApplication(app.id, app.stage).catch(() => {}) } })
    } catch (err) {
      toast.error(err.message || 'Não foi possível mover o candidato.')
    }
  }

  const step = (app, dir) => {
    const idx = PIPELINE_STAGES.findIndex((s) => s.key === app.stage)
    const next = PIPELINE_STAGES[idx + dir]
    if (next) move(app, next.key)
  }

  const jobOptions = jobs.filter((j) => j.id === jobFilter || applications.some((a) => a.jobId === j.id) || j.status === 'PUBLISHED')

  return (
    <>
      <PageHeader
        eyebrow="Recrutamento"
        title="Candidatos"
        description="Arraste entre as etapas ou abra o perfil para ver respostas, currículo e contato."
        actions={
          <Button variant="secondary" size="sm" onClick={reloadApplications} disabled={appsStatus === 'loading'}>
            <RefreshCw className={cn('size-4', appsStatus === 'loading' && 'animate-spin')} aria-hidden /> Atualizar
          </Button>
        }
      />

      <div className="mb-5 flex flex-col gap-3 xl:flex-row xl:items-center">
        <select value={jobFilter || ''} onChange={(e) => onJobFilter(e.target.value || null)} className={cn(selectCls, 'xl:w-80')} style={selectStyle} aria-label="Filtrar por vaga">
          <option value="">Todas as vagas ({applications.length})</option>
          {jobOptions.map((j) => <option key={j.id} value={j.id}>{j.title} ({applications.filter((a) => a.jobId === j.id).length})</option>)}
        </select>
        <label className="relative block flex-1">
          <span className="sr-only">Buscar candidato</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome, e-mail ou cidade" className={cn(inputCls, 'pl-10')} />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => setSortByFit((v) => !v)} aria-pressed={sortByFit}
            className={cn('inline-flex h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold ring-1 transition', sortByFit ? 'bg-navy text-white ring-navy' : 'bg-white text-ink ring-line hover:ring-brand-300')}>
            <ArrowDownWideNarrow className="size-4" aria-hidden /> Maior fit
          </button>
          <button type="button" onClick={() => setShowRejected((v) => !v)} aria-pressed={showRejected}
            className={cn('inline-flex h-11 items-center gap-2 rounded-xl px-3.5 text-sm font-semibold ring-1 transition', showRejected ? 'bg-red-600 text-white ring-red-600' : 'bg-white text-ink ring-line hover:ring-red-200')}>
            <UserX className="size-4" aria-hidden /> Reprovados <span className="tabular-nums opacity-80">{rejectedCount}</span>
          </button>
          <Tabs size="sm" label="Modo de visualização" value={view} onChange={setView}
            items={[{ value: 'board', label: 'Quadro', icon: Columns3 }, { value: 'list', label: 'Lista', icon: List }]} />
        </div>
      </div>

      {appsWarning && <Notice tone="warning" className="mb-4" onDismiss={() => setAppsWarning('')}>{appsWarning}</Notice>}

      {appsStatus === 'loading' && !applications.length ? (
        <div className="flex gap-4 overflow-hidden">
          {PIPELINE_STAGES.map((s) => <div key={s.key} className="skeleton h-80 w-72 shrink-0 rounded-3xl" />)}
        </div>
      ) : applications.length === 0 ? (
        <Panel>
          <EmptyState
            icon={Inbox}
            title="Nenhuma candidatura ainda"
            description={jobs.some((j) => j.status === 'PUBLISHED') ? 'Assim que alguém se candidatar, aparece aqui. Divulgue o cartaz da vaga para acelerar.' : 'Publique uma vaga para começar a receber candidatos.'}
            action={<Button onClick={() => onNavigate(jobs.length ? 'vagas' : 'nova-vaga')}>{jobs.length ? 'Ver minhas vagas' : 'Publicar vaga'}</Button>}
          />
        </Panel>
      ) : view === 'board' ? (
        <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-6 sm:px-6 lg:mx-0 lg:px-0">
          <div className="flex snap-x snap-mandatory gap-4">
            {columns.map((stage) => {
              const items = visible.filter((a) => a.stage === stage.key)
              const over = overStage === stage.key && dragId
              return (
                <section
                  key={stage.key}
                  aria-label={`${stage.label}: ${items.length}`}
                  onDragOver={(e) => { e.preventDefault(); if (overStage !== stage.key) setOverStage(stage.key) }}
                  onDragLeave={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOverStage(null) }}
                  onDrop={(e) => { e.preventDefault(); move(applications.find((a) => a.id === dragId), stage.key); setDragId(null); setOverStage(null) }}
                  className={cn('flex w-[280px] shrink-0 snap-start flex-col rounded-3xl p-3 transition-colors sm:w-[300px]', over ? 'bg-brand-50 ring-2 ring-brand-300' : 'bg-soft/70')}
                >
                  <header className="flex items-center justify-between px-2 pb-3 pt-1">
                    <span className="flex items-center gap-2 text-sm font-bold text-navy">
                      <span className="size-2.5 rounded-full" style={{ background: stage.color }} />{stage.label}
                    </span>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-bold tabular-nums text-muted shadow-sm">{items.length}</span>
                  </header>
                  <ul className="flex min-h-24 flex-1 flex-col gap-2.5">
                    {items.map((a) => (
                      <CandidateCard key={a.id} app={a} showJob={!jobFilter} dragging={dragId === a.id}
                        onOpen={() => setOpenApp(a)} onDragStart={() => setDragId(a.id)} onDragEnd={() => { setDragId(null); setOverStage(null) }}
                        onPrev={() => step(a, -1)} onNext={() => step(a, 1)} />
                    ))}
                    {!items.length && (
                      <li className={cn('grid flex-1 place-items-center rounded-2xl border-2 border-dashed px-4 py-8 text-center text-xs font-medium', over ? 'border-brand-400 text-brand-700' : 'border-line text-muted')}>
                        {over ? 'Soltar aqui' : 'Ninguém nesta etapa'}
                      </li>
                    )}
                  </ul>
                </section>
              )
            })}
          </div>
        </div>
      ) : (
        <Panel bodyClassName="p-0">
          {visible.filter((a) => showRejected || a.stage !== 'REJECTED').length === 0 ? (
            <EmptyState compact icon={Users} title="Nenhum candidato encontrado" />
          ) : (
            <ul className="divide-y divide-line/70">
              {visible.filter((a) => showRejected || a.stage !== 'REJECTED').map((a) => (
                <li key={a.id} className="flex flex-wrap items-center gap-3 px-4 py-3 transition hover:bg-canvas/60 sm:px-6">
                  <button type="button" onClick={() => setOpenApp(a)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                    <Avatar name={a.name} size="sm" />
                    <span className="min-w-0">
                      <span className="block truncate font-semibold text-ink">{a.name}</span>
                      <span className="block truncate text-xs text-muted">{a.jobTitle} · {relativeDays(a.createdAt)}</span>
                    </span>
                  </button>
                  {a.fit != null && <FitRing value={a.fit} size={40} />}
                  <select value={a.stage} onChange={(e) => move(a, e.target.value)} className={cn(selectCls, 'w-44 py-2 text-sm')} style={selectStyle} aria-label={`Etapa de ${a.name}`}>
                    {[...PIPELINE_STAGES, REJECTED].map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
                  </select>
                </li>
              ))}
            </ul>
          )}
        </Panel>
      )}

      {openApp && <CandidateDrawer app={openApp} onClose={() => setOpenApp(null)} onSendDocument={(a) => { setOpenApp(null); setSendTo(a) }} />}
      {sendTo && <SendDocumentDialog candidate={sendTo} onClose={() => setSendTo(null)} />}
    </>
  )
}

function CandidateCard({ app, showJob, dragging, onOpen, onDragStart, onDragEnd, onPrev, onNext }) {
  const idx = PIPELINE_STAGES.findIndex((s) => s.key === app.stage)
  const rejected = app.stage === 'REJECTED'
  const isNew = Date.now() - new Date(app.createdAt).getTime() < 2 * 86_400_000 && app.stage === 'APPLIED'
  return (
    <li
      draggable
      onDragStart={(e) => { e.dataTransfer.effectAllowed = 'move'; e.dataTransfer.setData('text/plain', app.id); onDragStart() }}
      onDragEnd={onDragEnd}
      className={cn(
        'group relative cursor-grab rounded-2xl bg-white p-3.5 shadow-card ring-1 ring-line/70 transition active:cursor-grabbing',
        'hover:-translate-y-0.5 hover:shadow-lift',
        dragging && 'rotate-2 opacity-50',
      )}
    >
      <button type="button" onClick={onOpen} className="flex w-full items-start gap-3 text-left after:absolute after:inset-0 after:rounded-2xl">
        <Avatar name={app.name} size="sm" />
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <span className="truncate text-sm font-bold text-ink">{app.name}</span>
            {isNew && <span className="shrink-0 rounded-full bg-brand-600 px-1.5 py-px text-[10px] font-bold uppercase text-white">novo</span>}
          </span>
          <span className="block truncate text-xs text-muted">{showJob ? app.jobTitle : app.headline || app.location || app.email}</span>
        </span>
        {app.fit != null && <FitRing value={app.fit} size={38} />}
      </button>
      <div className="relative mt-3 flex items-center justify-between border-t border-line/60 pt-2.5">
        <span className="text-[11px] text-muted">{relativeDays(app.createdAt)}{app.resumeFileName ? ' · com CV' : ''}</span>
        {!rejected ? (
          <span className="flex gap-1 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100">
            <button type="button" onClick={onPrev} disabled={idx <= 0} className="grid size-7 place-items-center rounded-lg text-muted ring-1 ring-line hover:bg-canvas hover:text-ink disabled:opacity-30" aria-label={`Voltar ${app.name} uma etapa`}>
              <ChevronLeft className="size-4" aria-hidden />
            </button>
            <button type="button" onClick={onNext} disabled={idx >= PIPELINE_STAGES.length - 1} className="grid size-7 place-items-center rounded-lg text-muted ring-1 ring-line hover:bg-canvas hover:text-ink disabled:opacity-30" aria-label={`Avançar ${app.name} uma etapa`}>
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </span>
        ) : <StatusPill color={getStageColor('REJECTED')}>Reprovado</StatusPill>}
      </div>
    </li>
  )
}
