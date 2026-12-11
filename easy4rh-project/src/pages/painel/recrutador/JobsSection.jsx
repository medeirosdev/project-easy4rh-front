import { useMemo, useState } from 'react'
import {
  Briefcase, CalendarClock, Copy, ExternalLink, ImageDown, Lock, MapPin, Pause, Pencil, Play, Plus, Rocket, Search, Trash2, Users, XCircle,
} from 'lucide-react'
import { PATHS } from '../../../routes/paths'
import Button from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import JobPosterModal from '../../../components/JobPosterModal'
import { ActionMenu, EmptyState, Notice, PageHeader, Panel, SkeletonRows, StatusPill, Tabs, inputCls } from '../../../components/dashboard/kit'
import { useConfirm, useToast } from '../../../components/dashboard/feedback'
import { PIPELINE_STAGES } from '../../../utils/applicationStages'
import { useRecruiter } from './RecruiterData'
import { CONTRACTS, JOB_STATUS, LOCATION_TYPES, daysSince, fmtDate, labelOf, relativeDays, salaryText } from './meta'

const FILTERS = [
  { value: 'all', label: 'Todas' },
  { value: 'PUBLISHED', label: 'Abertas' },
  { value: 'PAUSED', label: 'Pausadas' },
  { value: 'DRAFT', label: 'Rascunhos' },
  { value: 'CLOSED', label: 'Encerradas' },
]

const matchStatus = (job, f) => f === 'all' || job.status === f || (f === 'CLOSED' && job.status === 'FILLED')

export default function JobsSection({ onNavigate }) {
  const { jobs, jobsStatus, loadJobs, applications, company, changeJobStatus, removeJob } = useRecruiter()
  const toast = useToast()
  const confirm = useConfirm()
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [poster, setPoster] = useState(null)
  const [busy, setBusy] = useState(null)

  const appsByJob = useMemo(() => {
    const map = {}
    for (const a of applications) (map[a.jobId] ||= []).push(a)
    return map
  }, [applications])

  const visible = jobs
    .filter((j) => matchStatus(j, filter))
    .filter((j) => !query || `${j.title} ${j.city || ''} ${j.area || ''}`.toLowerCase().includes(query.toLowerCase()))

  const run = async (job, action, message) => {
    setBusy(job.id)
    try {
      await changeJobStatus(job.id, action)
      toast.success(message)
    } catch (err) {
      toast.error(err.message || 'Não foi possível atualizar a vaga.')
    } finally {
      setBusy(null)
    }
  }

  const close = async (job) => {
    const ok = await confirm({
      title: 'Encerrar esta vaga?',
      description: job.title,
      body: 'Ela sai do site e ninguém mais consegue se candidatar. Os candidatos atuais continuam no seu painel, e você pode reabrir depois.',
      confirmLabel: 'Encerrar vaga', tone: 'danger',
    })
    if (ok) run(job, 'close', 'Vaga encerrada.')
  }

  const remove = async (job) => {
    const ok = await confirm({ title: 'Excluir rascunho?', description: job.title, body: 'Esta ação não pode ser desfeita.', confirmLabel: 'Excluir', tone: 'danger' })
    if (!ok) return
    try { await removeJob(job.id); toast.success('Rascunho excluído.') } catch (err) { toast.error(err.message || 'Não foi possível excluir.') }
  }

  return (
    <>
      <PageHeader
        eyebrow="Recrutamento"
        title="Minhas vagas"
        description="Acompanhe cada vaga, os candidatos e o tempo de cada processo."
        actions={<Button onClick={() => onNavigate('nova-vaga')}><Plus className="size-4" aria-hidden /> Nova vaga</Button>}
      />

      <div className="mb-5 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <Tabs
          label="Filtrar por status"
          value={filter}
          onChange={setFilter}
          items={FILTERS.map((f) => ({ ...f, count: jobs.filter((j) => matchStatus(j, f.value)).length }))}
        />
        <label className="relative block lg:w-72">
          <span className="sr-only">Buscar vaga</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por cargo ou cidade" className={cn(inputCls, 'pl-10')} />
        </label>
      </div>

      {jobsStatus === 'error' && (
        <Notice tone="error" title="Não conseguimos carregar suas vagas" action={<Button size="sm" variant="secondary" onClick={() => loadJobs()}>Tentar de novo</Button>} />
      )}

      {jobsStatus === 'loading' ? <SkeletonRows rows={4} /> : jobs.length === 0 && jobsStatus !== 'error' ? (
        <Panel>
          <EmptyState
            icon={Briefcase}
            title="Sua primeira vaga começa aqui"
            description="Publique em poucos minutos: a vaga aparece na busca da Easy4RH e os candidatos chegam direto no seu painel."
            action={<Button onClick={() => onNavigate('nova-vaga')}><Plus className="size-4" aria-hidden /> Publicar vaga</Button>}
          />
        </Panel>
      ) : visible.length === 0 ? (
        <Panel><EmptyState compact icon={Search} title="Nenhuma vaga encontrada" description="Tente outro filtro ou termo de busca." /></Panel>
      ) : (
        <ul className="space-y-3">
          {visible.map((job, i) => (
            <JobRow
              key={job.id}
              job={job}
              index={i}
              apps={appsByJob[job.id] || []}
              busy={busy === job.id}
              onCandidates={() => onNavigate('candidatos', { vaga: job.id })}
              onEdit={() => onNavigate('nova-vaga', { editar: job.id })}
              onDuplicate={() => onNavigate('nova-vaga', { modelo: job.id })}
              onPoster={() => setPoster(job)}
              onPublish={() => run(job, 'publish', job.status === 'DRAFT' ? 'Vaga publicada!' : 'Vaga reaberta.')}
              onPause={() => run(job, 'pause', 'Vaga pausada. Ela não aparece no site até você retomar.')}
              onClose={() => close(job)}
              onDelete={() => remove(job)}
            />
          ))}
        </ul>
      )}

      {poster && <JobPosterModal job={poster} company={company} onClose={() => setPoster(null)} />}
    </>
  )
}

function JobRow({ job, index, apps, busy, onCandidates, onEdit, onDuplicate, onPoster, onPublish, onPause, onClose, onDelete }) {
  const st = JOB_STATUS[job.status] || JOB_STATUS.DRAFT
  const total = job._count?.applications ?? apps.length
  const fresh = apps.filter((a) => a.stage === 'APPLIED').length
  const open = job.status === 'PUBLISHED'
  const days = daysSince(job.publishedAt)
  // expiresAt é uma data (dia) salva como meia-noite UTC: lê só o dia para não voltar um dia no fuso do Brasil
  const expiresDay = job.expiresAt ? String(job.expiresAt).slice(0, 10) : null
  const expired = expiresDay && new Date(`${expiresDay}T23:59:59`) < new Date()

  return (
    <li
      className="group relative overflow-hidden rounded-3xl bg-white p-5 shadow-card ring-1 ring-line/70 transition hover:shadow-lift sm:p-6"
      style={{ animation: `fade-up .45s ${Math.min(index, 8) * 40}ms ease both` }}
    >
      <span className="absolute inset-y-0 left-0 w-1" style={{ background: st.color }} aria-hidden />
      <div className="flex flex-col gap-5 lg:flex-row lg:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusPill color={st.color} pulse={open}>{st.label}</StatusPill>
            {job.isConfidential && <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700"><Lock className="size-3" aria-hidden /> Confidencial</span>}
            {expired && open && <span className="rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold text-red-700">Prazo vencido</span>}
          </div>
          <button type="button" onClick={onCandidates} className="mt-2 block max-w-full text-left">
            <h3 className="truncate font-display text-lg font-bold text-navy transition group-hover:text-brand-700 sm:text-xl">{job.title}</h3>
          </button>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
            <span className="inline-flex items-center gap-1"><MapPin className="size-3.5" aria-hidden />{[[job.city, job.state].filter(Boolean).join(', '), labelOf(LOCATION_TYPES, job.locationType)].filter(Boolean).join(' · ')}</span>
            <span>{labelOf(CONTRACTS, job.contractType)}</span>
            <span className="font-semibold text-emerald-700">{salaryText(job)}</span>
          </p>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 text-xs text-muted/90">
            <span className="inline-flex items-center gap-1"><CalendarClock className="size-3.5" aria-hidden />{job.publishedAt ? `Publicada ${relativeDays(job.publishedAt)}` : `Criada ${relativeDays(job.createdAt)}`}</span>
            {expiresDay && <span>Inscrições até {fmtDate(`${expiresDay}T12:00`)}</span>}
            {open && days != null && days > 30 && <span className="font-semibold text-amber-700">Aberta há {days} dias</span>}
          </p>
        </div>

        <div className="w-full shrink-0 lg:w-64">
          <div className="flex items-baseline justify-between">
            <p className="text-sm text-muted"><span className="font-display text-2xl font-bold text-navy tabular-nums">{total}</span> {total === 1 ? 'candidato' : 'candidatos'}</p>
            {fresh > 0 && <span className="rounded-full bg-brand-600 px-2 py-0.5 text-[11px] font-bold text-white">{fresh} {fresh === 1 ? 'novo' : 'novos'}</span>}
          </div>
          <MiniPipeline apps={apps} />
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <Button size="sm" variant={total ? 'primary' : 'secondary'} onClick={onCandidates} disabled={busy}>
            <Users className="size-4" aria-hidden /> Candidatos
          </Button>
          <ActionMenu
            label={`Ações da vaga ${job.title}`}
            items={[
              { label: 'Editar vaga', icon: Pencil, onClick: onEdit },
              { label: 'Ver no site', icon: ExternalLink, href: PATHS.vaga(job.id), external: true, hidden: !open },
              { label: 'Gerar cartaz', icon: ImageDown, onClick: onPoster, hidden: !open },
              { label: 'Usar como modelo', icon: Copy, onClick: onDuplicate },
              { label: 'Publicar agora', icon: Rocket, onClick: onPublish, hidden: job.status !== 'DRAFT' },
              { label: 'Pausar inscrições', icon: Pause, onClick: onPause, hidden: !open },
              { label: 'Reabrir vaga', icon: Play, onClick: onPublish, hidden: !['PAUSED', 'CLOSED', 'FILLED'].includes(job.status) },
              { label: 'Encerrar vaga', icon: XCircle, onClick: onClose, tone: 'danger', hidden: !['PUBLISHED', 'PAUSED'].includes(job.status) },
              { label: 'Excluir rascunho', icon: Trash2, onClick: onDelete, tone: 'danger', hidden: job.status !== 'DRAFT' || total > 0 },
            ]}
          />
        </div>
      </div>
    </li>
  )
}

/** Barra empilhada com a distribuição dos candidatos por etapa. */
export function MiniPipeline({ apps }) {
  const active = apps.filter((a) => a.stage !== 'REJECTED')
  if (!apps.length) return <div className="mt-2 h-2 rounded-full bg-soft" aria-hidden />
  return (
    <>
      <div className="mt-2 flex h-2 overflow-hidden rounded-full bg-soft" role="img"
        aria-label={PIPELINE_STAGES.map((s) => `${s.label}: ${active.filter((a) => a.stage === s.key).length}`).join(', ')}>
        {PIPELINE_STAGES.map((s) => {
          const n = active.filter((a) => a.stage === s.key).length
          return n ? <span key={s.key} style={{ width: `${(n / apps.length) * 100}%`, background: s.color }} title={`${s.label}: ${n}`} /> : null
        })}
      </div>
      <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5">
        {PIPELINE_STAGES.map((s) => {
          const n = active.filter((a) => a.stage === s.key).length
          return n ? (
            <span key={s.key} className="inline-flex items-center gap-1 text-[11px] text-muted">
              <span className="size-1.5 rounded-full" style={{ background: s.color }} />{s.label} {n}
            </span>
          ) : null
        })}
      </div>
    </>
  )
}
