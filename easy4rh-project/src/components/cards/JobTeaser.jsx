import { Link } from 'react-router-dom'
import { MapPin, Briefcase, ArrowUpRight } from 'lucide-react'
import { PATHS } from '../../routes/paths'
import CompanyLogo from '../jobs/CompanyLogo'

const companyName = (job) => (typeof job.company === 'object' ? job.company?.name : job.company) || 'Empresa'

/** Card compacto de vaga (job já normalizado pelo JobsContext). */
export default function JobTeaser({ job }) {
  return (
    <Link
      to={PATHS.vaga(job.id)}
      state={{ job }}
      className="group flex flex-col rounded-2xl bg-white p-6 ring-1 ring-line transition-all hover:-translate-y-0.5 hover:shadow-lift hover:ring-brand-200"
    >
      <div className="flex items-start gap-3">
        <CompanyLogo src={job.logo} name={companyName(job)} color={job.logoColor} size="sm" className="size-12" />
        <div className="min-w-0 flex-1">
          <h3 className="line-clamp-2 font-semibold text-ink group-hover:text-brand-700">{job.title}</h3>
          <p className="truncate text-sm text-muted">{companyName(job)}</p>
        </div>
        <ArrowUpRight className="size-5 shrink-0 text-muted transition-colors group-hover:text-brand-600" aria-hidden />
      </div>
      <div className="mt-5 flex flex-wrap gap-2 text-xs font-medium text-muted">
        {job.location && <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1"><MapPin className="size-3.5" aria-hidden />{job.location}</span>}
        <span className="inline-flex items-center gap-1 rounded-full bg-canvas px-2.5 py-1"><Briefcase className="size-3.5" aria-hidden />{job.type}</span>
        {job.contract && <span className="rounded-full bg-canvas px-2.5 py-1">{job.contract}</span>}
      </div>
    </Link>
  )
}
