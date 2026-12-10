import { Link } from 'react-router-dom'
import { MapPin, Clock, Wallet, ArrowRight, CheckCircle2, Sparkles } from 'lucide-react'
import { useJobs } from '../../context/JobsContext'
import { PATHS } from '../../routes/paths'
import { cn } from '../ui/cn'
import CompanyLogo from './CompanyLogo'
import SaveJobButton from './SaveJobButton'
import { MODALITY_TONE, companyName, companyId, timeAgo, isNew, hasSalary } from './jobMeta'

export function Chip({ className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1 text-xs font-medium text-muted ring-1 ring-inset ring-line/70', className)}>
      {children}
    </span>
  )
}

/**
 * Card de vaga da listagem. O card inteiro é clicável (link "esticado" no
 * título), mas empresa e botão de salvar continuam com ação própria.
 */
export default function JobCard({ job, index = 0 }) {
  const { appliedJobs } = useJobs()
  const applied = appliedJobs.includes(job.id)
  const coId = companyId(job)
  const name = companyName(job)
  const fresh = isNew(job)

  return (
    <article
      className={cn(
        'group relative flex flex-col rounded-2xl bg-white p-5 ring-1 ring-line transition-all duration-200 sm:p-6',
        'hover:-translate-y-0.5 hover:shadow-lift hover:ring-brand-200 focus-within:ring-2 focus-within:ring-brand-400',
        'animate-fade-up',
      )}
      style={{ animationDelay: `${Math.min(index, 8) * 45}ms` }}
    >
      {/* Faixa de destaque que surge no hover */}
      <span className="pointer-events-none absolute inset-y-5 left-0 w-1 origin-center scale-y-0 rounded-r-full bg-gradient-to-b from-brand-400 to-brand-700 transition-transform duration-300 group-hover:scale-y-100" aria-hidden />

      <div className="flex items-start gap-4">
        <CompanyLogo src={job.logo} name={name} color={job.logoColor} />

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            {fresh && (
              <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-amber-700 ring-1 ring-inset ring-amber-100">
                <Sparkles className="size-3" aria-hidden /> Nova
              </span>
            )}
            {(job.isFreelance || job.contract === 'Freelance') && (
              <span className="rounded-full bg-fuchsia-50 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-fuchsia-700 ring-1 ring-inset ring-fuchsia-100">Freelance</span>
            )}
          </div>
          <h3 className="mt-0.5 font-display text-lg font-bold leading-snug text-navy transition-colors group-hover:text-brand-700">
            <Link to={PATHS.vaga(job.id)} state={{ job }} className="outline-none after:absolute after:inset-0 after:rounded-2xl after:content-['']">
              {job.title}
            </Link>
          </h3>
          {coId ? (
            <Link to={PATHS.empresa(coId)} className="relative z-10 text-sm font-medium text-muted transition-colors hover:text-brand-700 hover:underline">
              {name}
            </Link>
          ) : (
            <p className="text-sm font-medium text-muted">{name}</p>
          )}
        </div>

        <SaveJobButton jobId={job.id} className="-mr-2 -mt-1" />
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Chip className={MODALITY_TONE[job.type]}>{job.type}</Chip>
        {job.location && <Chip><MapPin className="size-3.5" aria-hidden />{job.location}</Chip>}
        {job.contract && job.contract !== 'Freelance' && <Chip>{job.contract}</Chip>}
        {job.level && <Chip>{job.level}</Chip>}
      </div>

      {job.description && (
        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-muted">{job.description}</p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line/70 pt-4 text-sm">
        <span className={cn('inline-flex items-center gap-1.5 font-semibold', hasSalary(job) ? 'text-emerald-700' : 'text-muted')}>
          <Wallet className="size-4" aria-hidden />
          {hasSalary(job) ? job.salary : 'Salário a combinar'}
        </span>
        <span className="inline-flex items-center gap-1.5 text-muted">
          <Clock className="size-4" aria-hidden />{timeAgo(job.publishedAt || job.createdAt) || 'Recente'}
        </span>
        <span className="ml-auto inline-flex items-center gap-1.5 font-semibold">
          {applied ? (
            <span className="inline-flex items-center gap-1.5 text-emerald-700"><CheckCircle2 className="size-4" aria-hidden /> Candidatura enviada</span>
          ) : (
            <span className="inline-flex items-center gap-1 text-brand-700">
              Ver vaga <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          )}
        </span>
      </div>
    </article>
  )
}

export function JobCardSkeleton() {
  return (
    <div className="rounded-2xl bg-white p-6 ring-1 ring-line" aria-hidden>
      <div className="flex gap-4">
        <div className="skeleton size-14 rounded-2xl" />
        <div className="flex-1 space-y-2.5 pt-1">
          <div className="skeleton h-5 w-3/5" />
          <div className="skeleton h-4 w-2/5" />
        </div>
      </div>
      <div className="mt-5 flex gap-2">
        <div className="skeleton h-6 w-20 rounded-full" />
        <div className="skeleton h-6 w-28 rounded-full" />
        <div className="skeleton h-6 w-14 rounded-full" />
      </div>
      <div className="skeleton mt-4 h-4 w-full" />
      <div className="skeleton mt-2 h-4 w-4/5" />
    </div>
  )
}
