import { useEffect, useMemo, useState } from 'react'
import {
  ArrowRight, BookOpen, Briefcase, Building2, Check, ClipboardCheck, FileText, GraduationCap, Inbox, PartyPopper, Plus, Send, Sparkles, TrendingUp, UserCheck, Users,
} from 'lucide-react'
import { coursesApi } from '../../../services/api'
import Button from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import { Avatar, EmptyState, Panel, SkeletonRows, StatCard } from '../../../components/dashboard/kit'
import { PIPELINE_STAGES } from '../../../utils/applicationStages'
import { useRecruiter } from './RecruiterData'
import CandidateDrawer, { FitRing } from './CandidateDrawer'
import { MiniPipeline } from './JobsSection'
import { SendDocumentDialog } from './DocumentsSection'
import { relativeDays } from './meta'

function greeting() {
  const h = new Date().getHours()
  return h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite'
}

export default function OverviewSection({ onNavigate, isInstructorOnly, canTeach }) {
  const { user, company, companyStatus, jobs, jobsStatus, applications, appsStatus, stats } = useRecruiter()
  const [openApp, setOpenApp] = useState(null)
  const [sendTo, setSendTo] = useState(null)
  const first = (user?.name || '').split(/[\s@._]/)[0]
  const name = first ? first[0].toUpperCase() + first.slice(1) : ''
  const today = new Date().toLocaleDateString('pt-BR', { weekday: 'long', day: 'numeric', month: 'long' })

  const header = (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-muted first-letter:uppercase">{today}</p>
        <h1 className="mt-1 font-display text-3xl font-bold tracking-tight text-navy sm:text-4xl">{greeting()}{name && `, ${name}`}</h1>
        {company && !isInstructorOnly && <p className="mt-1.5 text-muted">Painel de recrutamento de <span className="font-semibold text-ink">{company.name}</span></p>}
      </div>
      {!isInstructorOnly && <Button onClick={() => onNavigate('nova-vaga')}><Plus className="size-4" aria-hidden /> Nova vaga</Button>}
    </div>
  )

  if (isInstructorOnly) return <>{header}<CoursesOverview onNavigate={onNavigate} /></>

  const loading = jobsStatus === 'loading' || appsStatus === 'loading'
  const steps = [
    { done: !!company, label: 'Cadastrar a empresa', action: () => onNavigate('empresa'), icon: Building2 },
    { done: !!company?.logoUrl, label: 'Enviar o logo', action: () => onNavigate('empresa'), icon: Sparkles },
    { done: jobs.some((j) => j.status === 'PUBLISHED' || j.publishedAt), label: 'Publicar a primeira vaga', action: () => onNavigate('nova-vaga'), icon: Briefcase },
    { done: applications.length > 0, label: 'Receber o primeiro candidato', action: () => onNavigate('vagas'), icon: Inbox },
  ]
  const onboarding = companyStatus === 'ready' && jobsStatus === 'ready' && steps.some((s) => !s.done)
  const doneCount = steps.filter((s) => s.done).length
  const recent = applications.slice(0, 6)
  const openJobs = jobs.filter((j) => j.status === 'PUBLISHED')
    .map((j) => ({ job: j, apps: applications.filter((a) => a.jobId === j.id) }))
    .sort((a, b) => b.apps.length - a.apps.length).slice(0, 4)

  return (
    <>
      {header}

      {onboarding && (
        <section className="relative mb-8 overflow-hidden rounded-[2rem] bg-gradient-to-br from-navy via-navy-800 to-brand-800 p-6 text-white shadow-lift sm:p-8">
          <div className="pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-brand-500/30 blur-3xl" aria-hidden />
          <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center">
            <div className="lg:w-80">
              <p className="text-xs font-bold uppercase tracking-[0.14em] text-brand-200">Primeiros passos · {doneCount}/{steps.length}</p>
              <h2 className="mt-2 font-display text-2xl font-bold">Deixe tudo pronto para contratar</h2>
              <div className="mt-4 h-2 overflow-hidden rounded-full bg-white/15"><div className="h-full rounded-full bg-gradient-to-r from-brand-300 to-emerald-300 transition-[width] duration-700" style={{ width: `${(doneCount / steps.length) * 100}%` }} /></div>
            </div>
            <ol className="grid flex-1 gap-2 sm:grid-cols-2">
              {steps.map((s) => (
                <li key={s.label}>
                  <button type="button" onClick={s.action} disabled={s.done}
                    className={cn('flex w-full items-center gap-3 rounded-2xl p-3.5 text-left text-sm font-semibold transition',
                      s.done ? 'bg-white/5 text-white/60' : 'bg-white/10 ring-1 ring-white/15 hover:bg-white/15')}>
                    <span className={cn('grid size-8 shrink-0 place-items-center rounded-xl', s.done ? 'bg-emerald-400 text-navy' : 'bg-white/15')}>
                      {s.done ? <Check className="size-4" strokeWidth={3} aria-hidden /> : <s.icon className="size-4" aria-hidden />}
                    </span>
                    <span className={cn('flex-1', s.done && 'line-through decoration-white/40')}>{s.label}</span>
                    {!s.done && <ArrowRight className="size-4 opacity-70" aria-hidden />}
                  </button>
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Vagas abertas" value={stats.openJobs} icon={Briefcase} tone="brand" loading={loading} onClick={() => onNavigate('vagas')} />
        <StatCard label="Candidaturas" value={stats.totalApps} icon={Users} tone="violet" loading={loading} hint={stats.newThisWeek ? `+${stats.newThisWeek} nos últimos 7 dias` : 'Nenhuma nova esta semana'} onClick={() => onNavigate('candidatos')} />
        <StatCard label="Aguardando triagem" value={stats.toReview} icon={ClipboardCheck} tone="amber" loading={loading} onClick={() => onNavigate('candidatos')} />
        <StatCard label="Contratados" value={stats.hired} icon={UserCheck} tone="emerald" loading={loading} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Panel title="Candidaturas recentes" icon={Inbox} bodyClassName="p-0"
          actions={applications.length > 0 && <Button size="sm" variant="ghost" onClick={() => onNavigate('candidatos')}>Ver todas <ArrowRight className="size-4" aria-hidden /></Button>}>
          {loading && !applications.length ? <div className="p-5"><SkeletonRows rows={3} /></div> : recent.length === 0 ? (
            <EmptyState compact icon={Inbox} title="Nenhuma candidatura ainda" description="Quando alguém se candidatar, aparece aqui na hora." />
          ) : (
            <ul className="divide-y divide-line/70">
              {recent.map((a) => (
                <li key={a.id}>
                  <button type="button" onClick={() => setOpenApp(a)} className="flex w-full items-center gap-3 px-5 py-3.5 text-left transition hover:bg-canvas/70 sm:px-6">
                    <Avatar name={a.name} size="sm" />
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-semibold text-ink">{a.name}</span>
                      <span className="block truncate text-xs text-muted">{a.jobTitle} · {relativeDays(a.createdAt)}</span>
                    </span>
                    {a.fit != null && <FitRing value={a.fit} size={38} />}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="space-y-6">
          <Panel title="Funil de seleção" icon={TrendingUp}>
            <Funnel apps={applications} />
          </Panel>

          <Panel title="Atalhos" icon={Sparkles}>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: 'Publicar vaga', icon: Plus, to: 'nova-vaga' },
                { label: 'Banco de talentos', icon: Users, to: 'talentos' },
                { label: 'Enviar documento', icon: Send, onClick: () => setSendTo({}) },
                { label: canTeach ? 'Meus cursos' : 'Minha empresa', icon: canTeach ? GraduationCap : Building2, to: canTeach ? 'cursos' : 'empresa' },
              ].map((s) => (
                <button key={s.label} type="button" onClick={s.onClick || (() => onNavigate(s.to))}
                  className="flex items-center gap-2.5 rounded-2xl bg-canvas p-3.5 text-left text-sm font-semibold text-ink transition hover:bg-brand-50 hover:text-brand-700">
                  <s.icon className="size-4 shrink-0 text-brand-600" aria-hidden /> {s.label}
                </button>
              ))}
            </div>
          </Panel>
        </div>
      </div>

      {openJobs.length > 0 && (
        <Panel className="mt-6" title="Vagas abertas" icon={Briefcase} actions={<Button size="sm" variant="ghost" onClick={() => onNavigate('vagas')}>Gerenciar <ArrowRight className="size-4" aria-hidden /></Button>}>
          <ul className="grid gap-4 md:grid-cols-2">
            {openJobs.map(({ job, apps }) => (
              <li key={job.id}>
                <button type="button" onClick={() => onNavigate('candidatos', { vaga: job.id })} className="block w-full rounded-2xl p-4 text-left ring-1 ring-line transition hover:bg-canvas/60 hover:ring-brand-200">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate font-semibold text-ink">{job.title}</p>
                    <p className="shrink-0 text-sm text-muted"><span className="font-bold text-navy">{apps.length}</span> candidatos</p>
                  </div>
                  <p className="text-xs text-muted">Publicada {relativeDays(job.publishedAt || job.createdAt)}</p>
                  <MiniPipeline apps={apps} />
                </button>
              </li>
            ))}
          </ul>
        </Panel>
      )}

      {openApp && <CandidateDrawer app={openApp} onClose={() => setOpenApp(null)} onSendDocument={(a) => { setOpenApp(null); setSendTo(a) }} />}
      {sendTo && <SendDocumentDialog candidate={sendTo.id ? sendTo : undefined} onClose={() => setSendTo(null)} />}
    </>
  )
}

function Funnel({ apps }) {
  const active = apps.filter((a) => a.stage !== 'REJECTED')
  const rejected = apps.length - active.length
  if (!apps.length) return <p className="text-sm text-muted">O funil aparece quando chegarem os primeiros candidatos.</p>
  // Quantos chegaram ATÉ cada etapa (quem está em Finalistas também passou por Inscritos)
  const reached = PIPELINE_STAGES.map((s, i) => ({ ...s, n: active.filter((a) => PIPELINE_STAGES.findIndex((x) => x.key === a.stage) >= i).length }))
  const max = Math.max(reached[0].n, 1)
  return (
    <>
      <ul className="space-y-3">
        {reached.map((s) => (
          <li key={s.key}>
            <div className="mb-1 flex items-baseline justify-between text-sm">
              <span className="font-medium text-ink">{s.label}</span>
              <span className="font-bold tabular-nums text-navy">{s.n}</span>
            </div>
            <div className="h-2.5 overflow-hidden rounded-full bg-soft">
              <div className="h-full rounded-full transition-[width] duration-700" style={{ width: `${(s.n / max) * 100}%`, background: s.color }} />
            </div>
          </li>
        ))}
      </ul>
      {rejected > 0 && <p className="mt-4 text-xs text-muted">{rejected} reprovado(s) fora do funil.</p>}
    </>
  )
}

/** Resumo para quem só ministra cursos (INSTRUCTOR). */
function CoursesOverview({ onNavigate }) {
  const [courses, setCourses] = useState(null)
  useEffect(() => {
    coursesApi.myCourses().then((d) => setCourses(Array.isArray(d) ? d : d?.data || [])).catch(() => setCourses([]))
  }, [])
  const totals = useMemo(() => {
    const list = courses || []
    return {
      published: list.filter((c) => c.status === 'PUBLISHED').length,
      drafts: list.filter((c) => c.status === 'DRAFT').length,
      students: list.reduce((s, c) => s + (c._count?.enrollments || 0), 0),
    }
  }, [courses])
  return (
    <>
      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-3">
        <StatCard label="Cursos publicados" value={totals.published} icon={BookOpen} loading={!courses} onClick={() => onNavigate('cursos')} />
        <StatCard label="Rascunhos" value={totals.drafts} icon={FileText} tone="amber" loading={!courses} onClick={() => onNavigate('cursos')} />
        <StatCard label="Alunos matriculados" value={totals.students} icon={GraduationCap} tone="emerald" loading={!courses} />
      </div>
      <Panel>
        <EmptyState icon={PartyPopper} title="Compartilhe o que você sabe"
          description="Monte módulos e aulas em vídeo, publique quando estiver pronto e acompanhe o progresso dos alunos."
          action={<Button onClick={() => onNavigate('cursos')}>Ir para meus cursos <ArrowRight className="size-4" aria-hidden /></Button>} />
      </Panel>
    </>
  )
}
