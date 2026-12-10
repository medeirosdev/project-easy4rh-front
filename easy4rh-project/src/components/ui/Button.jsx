import { Link } from 'react-router-dom'
import { cn } from './cn'

const VARIANTS = {
  primary: 'bg-brand-600 text-white shadow-sm hover:bg-brand-700',
  dark: 'bg-navy text-white hover:bg-navy-800',
  secondary: 'bg-white text-ink ring-1 ring-line hover:ring-brand-300 hover:text-brand-700',
  ghost: 'text-brand-700 hover:bg-brand-50',
  light: 'bg-white text-navy hover:bg-brand-50',
  outlineLight: 'text-white ring-1 ring-white/40 hover:bg-white/10',
}

const SIZES = {
  sm: 'h-9 px-4 text-sm',
  md: 'h-11 px-5 text-[15px]',
  lg: 'h-13 px-7 text-base',
}

/**
 * Botão padrão. Vira <Link> com `to`, <a> com `href` e <button> nos demais casos.
 */
export default function Button({ to, href, variant = 'primary', size = 'md', className, children, ...props }) {
  const classes = cn(
    'inline-flex items-center justify-center gap-2 rounded-full font-semibold whitespace-nowrap',
    'transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    className,
  )
  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>
  if (href) return <a href={href} className={classes} {...props}>{children}</a>
  return <button type="button" className={classes} {...props}>{children}</button>
}
