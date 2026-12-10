import { useNavigate } from 'react-router-dom'
import { Bookmark } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { PATHS } from '../../routes/paths'
import { cn } from '../ui/cn'

/** Salvar/remover vaga dos favoritos. Sem login, leva para /entrar. */
export default function SaveJobButton({ jobId, withLabel = false, className }) {
  const { user, savedJobs, toggleSaveJob } = useAuth()
  const navigate = useNavigate()
  const saved = savedJobs.includes(jobId)

  const onClick = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) return navigate(PATHS.login)
    toggleSaveJob(jobId)
  }

  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={saved}
      aria-label={saved ? 'Remover dos salvos' : 'Salvar vaga'}
      title={saved ? 'Remover dos salvos' : 'Salvar vaga'}
      className={cn(
        'group/save relative z-10 inline-flex shrink-0 items-center justify-center gap-2 rounded-full font-semibold transition-all',
        withLabel ? 'h-11 px-5 text-[15px] ring-1' : 'size-10',
        saved
          ? withLabel ? 'bg-brand-50 text-brand-700 ring-brand-200' : 'text-brand-600 hover:bg-brand-50'
          : withLabel ? 'bg-white text-ink ring-line hover:ring-brand-300 hover:text-brand-700' : 'text-muted hover:bg-canvas hover:text-ink',
        className,
      )}
    >
      <Bookmark
        className={cn('size-5 transition-transform group-active/save:scale-75', saved && 'fill-current')}
        aria-hidden
      />
      {withLabel && (saved ? 'Salva' : 'Salvar')}
    </button>
  )
}
