import { Building2 } from 'lucide-react'
import { cn } from '../ui/cn'

const SIZES = {
  sm: 'size-10 rounded-xl text-xs',
  md: 'size-14 rounded-2xl text-sm',
  lg: 'size-20 rounded-2xl text-lg',
  xl: 'size-24 rounded-3xl text-2xl sm:size-28',
}

const isUrl = (v) => typeof v === 'string' && (v.startsWith('http') || v.startsWith('/'))

/**
 * Logo da empresa: imagem quando houver; senão, iniciais sobre a cor da vaga;
 * vaga confidencial (sem nome) vira um ícone neutro.
 */
export default function CompanyLogo({ src, name, color = '#2f6fed', size = 'md', className }) {
  const box = cn('grid shrink-0 place-items-center overflow-hidden font-bold', SIZES[size], className)

  if (isUrl(src)) {
    return (
      <span className={cn(box, 'bg-white ring-1 ring-line')}>
        <img src={src} alt="" className="size-full object-contain p-1" loading="lazy" />
      </span>
    )
  }
  // src === '' marca vaga confidencial: não mostra iniciais
  const initials = src === '' ? '' : (src || (name || '').trim().slice(0, 2).toUpperCase())
  if (!initials) {
    return (
      <span className={cn(box, 'bg-soft text-muted')}>
        <Building2 className="size-1/2" aria-hidden />
      </span>
    )
  }
  return (
    <span
      className={cn(box, 'text-white shadow-sm')}
      style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 70%, #0b1b3a))` }}
      aria-hidden
    >
      {initials}
    </span>
  )
}
