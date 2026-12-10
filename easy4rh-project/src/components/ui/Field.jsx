import { useId } from 'react'
import { cn } from './cn'

const control =
  'mt-1.5 block w-full rounded-xl border border-line bg-white px-3.5 py-2.5 text-[15px] text-ink ' +
  'placeholder:text-muted/60 transition-colors focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100'

function Label({ htmlFor, label, required, hint }) {
  return (
    <label htmlFor={htmlFor} className="block text-sm font-semibold text-ink">
      {label}
      {required ? <span className="text-brand-600"> *</span> : <span className="font-normal text-muted"> (opcional)</span>}
      {hint && <span className="mt-0.5 block text-xs font-normal text-muted">{hint}</span>}
    </label>
  )
}

export function TextField({ label, required, hint, className, ...props }) {
  const id = useId()
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} hint={hint} />
      <input id={id} required={required} className={control} {...props} />
    </div>
  )
}

export function TextareaField({ label, required, hint, className, rows = 4, ...props }) {
  const id = useId()
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} hint={hint} />
      <textarea id={id} required={required} rows={rows} className={cn(control, 'resize-y')} {...props} />
    </div>
  )
}

export function SelectField({ label, required, hint, className, options, placeholder = 'Selecione', ...props }) {
  const id = useId()
  return (
    <div className={className}>
      <Label htmlFor={id} label={label} required={required} hint={hint} />
      <select id={id} required={required} className={cn(control, 'appearance-none bg-[right_0.9rem_center] bg-no-repeat pr-10')}
        style={{ backgroundImage: "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%235b6780' stroke-width='2' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")" }}
        {...props}
      >
        <option value="">{placeholder}</option>
        {options.map((o) => {
          const value = typeof o === 'string' ? o : o.value
          const text = typeof o === 'string' ? o : o.label
          return <option key={value} value={value}>{text}</option>
        })}
      </select>
    </div>
  )
}

export function Checkbox({ label, className, ...props }) {
  const id = useId()
  return (
    <div className={cn('flex items-start gap-3', className)}>
      <input id={id} type="checkbox" className="mt-0.5 size-5 shrink-0 rounded border-line accent-brand-600" {...props} />
      <label htmlFor={id} className="text-sm leading-relaxed text-muted">{label}</label>
    </div>
  )
}
