import { useId } from 'react'
import { Check, Building, Laptop, Shuffle, MapPinned } from 'lucide-react'
import { cn } from '../ui/cn'
import { FILTER_GROUPS, UFS } from './jobMeta'

const MODALITY_ICON = { ON_SITE: Building, REMOTE: Laptop, HYBRID: Shuffle }

function Group({ title, children }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className="border-b border-line/70 py-5 first:pt-0 last:border-b-0 last:pb-0">
      <h3 id={id} className="mb-3 text-xs font-bold uppercase tracking-[0.14em] text-muted">{title}</h3>
      {children}
    </div>
  )
}

function Pill({ active, onClick, icon: Icon, children }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-sm font-medium ring-1 ring-inset transition-all',
        active
          ? 'bg-brand-600 text-white shadow-sm ring-brand-600'
          : 'bg-white text-ink ring-line hover:bg-brand-50 hover:text-brand-700 hover:ring-brand-200',
      )}
    >
      {active ? <Check className="size-3.5" aria-hidden /> : Icon && <Icon className="size-3.5" aria-hidden />}
      {children}
    </button>
  )
}

/**
 * Filtros da busca de vagas. Cada grupo aceita uma opção (é o que a API
 * suporta); clicar de novo na opção ativa remove o filtro.
 */
export default function JobFilters({ search, onChange }) {
  const set = (key, value) => onChange({ [key]: value })

  return (
    <div>
      {FILTER_GROUPS.map((g) => (
        <Group key={g.param} title={g.label}>
          <div className="flex flex-wrap gap-2">
            {g.options.map((o) => {
              const active = search[g.param] === o.value
              return (
                <Pill
                  key={o.value}
                  active={active}
                  icon={g.param === 'modalidade' ? MODALITY_ICON[o.value] : null}
                  onClick={() => set(g.param, active ? '' : o.value)}
                >
                  {o.label}
                </Pill>
              )
            })}
          </div>
        </Group>
      ))}

      <Group title="Estado">
        <div className="relative">
          <MapPinned className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <select
            aria-label="Estado"
            value={search.uf}
            onChange={(e) => set('uf', e.target.value)}
            className="block w-full appearance-none rounded-xl border border-line bg-white py-2.5 pl-10 pr-9 text-sm text-ink transition-colors focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
          >
            <option value="">Todos os estados</option>
            {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
          </select>
          <svg className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" viewBox="0 0 20 20" fill="currentColor" aria-hidden><path d="M5.5 7.5 10 12l4.5-4.5" stroke="currentColor" strokeWidth="1.6" fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </div>
      </Group>

    </div>
  )
}
