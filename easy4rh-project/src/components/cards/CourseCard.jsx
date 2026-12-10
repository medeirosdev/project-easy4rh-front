import { Link } from 'react-router-dom'
import { Clock, Users, BarChart2, PlayCircle } from 'lucide-react'
import { PATHS } from '../../routes/paths'
import { cn } from '../ui'

const GRADIENTS = [
  'from-brand-600 to-navy',
  'from-[#0fa3a3] to-[#0b4d5c]',
  'from-[#e27a0e] to-[#8a3b06]',
  'from-[#1e9a64] to-[#0b4a33]',
]

const priceLabel = (price) =>
  !price ? 'Gratuito' : price.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })

/** Card de curso (curso já normalizado por normalizeCourse). */
export default function CourseCard({ course, index = 0, className }) {
  return (
    <Link
      to={PATHS.curso(course.id)}
      className={cn('group flex flex-col overflow-hidden rounded-3xl bg-white ring-1 ring-line transition-all hover:-translate-y-1 hover:shadow-lift', className)}
    >
      <div className={cn('relative aspect-[16/10] overflow-hidden bg-gradient-to-br', GRADIENTS[index % GRADIENTS.length])}>
        {course.thumbnailUrl ? (
          <img src={course.thumbnailUrl} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" loading="lazy" />
        ) : (
          <div className="flex size-full flex-col justify-end p-5 text-white">
            <PlayCircle className="mb-auto size-8 opacity-80" aria-hidden />
            <p className="line-clamp-2 font-display text-xl font-bold leading-tight">{course.title}</p>
          </div>
        )}
        <span className={cn(
          'absolute right-3 top-3 rounded-full px-2.5 py-1 text-xs font-bold',
          course.price ? 'bg-white text-navy' : 'bg-emerald-500 text-white',
        )}>
          {priceLabel(course.price)}
        </span>
      </div>
      <div className="flex flex-1 flex-col p-5">
        {course.category && <p className="text-xs font-bold uppercase tracking-widest text-brand-600">{course.category}</p>}
        <h3 className="mt-1.5 line-clamp-2 font-semibold text-ink group-hover:text-brand-700">{course.title}</h3>
        {course.instructor && !String(course.instructor).includes('@') && <p className="mt-1 truncate text-sm text-muted">com {course.instructor}</p>}
        <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-4 text-xs font-medium text-muted">
          <span className="inline-flex items-center gap-1"><BarChart2 className="size-3.5" aria-hidden />{course.level}</span>
          {course.duration && course.duration !== '—' && <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{course.duration}</span>}
          {course.students > 0 && <span className="inline-flex items-center gap-1"><Users className="size-3.5" aria-hidden />{course.students} alunos</span>}
        </div>
      </div>
    </Link>
  )
}
