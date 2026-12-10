import { Fragment, useCallback, useEffect, useState } from 'react'
import { ChevronDown, Download, Loader2, Mail, Phone, Search, Trash2 } from 'lucide-react'
import { leadsApi } from '../../services/api'
import { DIAG_PILLARS, formatScore } from '../../content/diagnostico'
import { cn } from '../ui'

const SOURCES = [
  { value: '', label: 'Todos' },
  { value: 'DIAGNOSTIC', label: 'Diagnóstico' },
  { value: 'CONTACT', label: 'Fale conosco' },
  { value: 'EASY_PLUS', label: 'Easy+' },
  { value: 'TRACKS', label: 'Trilhas' },
]
const SOURCE_LABEL = Object.fromEntries(SOURCES.map((s) => [s.value, s.label]))

const STATUSES = [
  { value: 'NEW', label: 'Novo', cls: 'bg-brand-50 text-brand-700' },
  { value: 'CONTACTED', label: 'Em contato', cls: 'bg-amber-50 text-amber-700' },
  { value: 'CONVERTED', label: 'Convertido', cls: 'bg-emerald-50 text-emerald-700' },
  { value: 'DISCARDED', label: 'Descartado', cls: 'bg-gray-100 text-gray-600' },
]
const statusOf = (v) => STATUSES.find((s) => s.value === v) || STATUSES[0]

const fmtDate = (iso) => new Date(iso).toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' })

function toCsv(rows) {
  const cols = ['createdAt', 'source', 'status', 'name', 'email', 'phone', 'company', 'role', 'segment', 'employeeCount', 'interest', 'wantsContact', 'overallScore', 'message']
  const esc = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`
  return [cols.join(';'), ...rows.map((r) => cols.map((c) => esc(r[c])).join(';'))].join('\n')
}

function LeadRow({ lead, onChange, onDelete }) {
  const [open, setOpen] = useState(false)
  const [notes, setNotes] = useState(lead.internalNotes || '')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const st = statusOf(lead.status)
  const pillars = lead.diagnostic?.pillars

  const save = async (patch) => {
    setSaving(true)
    setError('')
    try {
      onChange(await leadsApi.update(lead.id, patch))
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <li className="rounded-2xl bg-white ring-1 ring-line">
      <div className="flex flex-wrap items-center gap-3 p-4">
        <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex min-w-0 flex-1 items-center gap-3 text-left">
          <ChevronDown className={cn('size-5 shrink-0 text-muted transition-transform', open && 'rotate-180')} aria-hidden />
          <span className="min-w-0">
            <span className="block truncate font-semibold text-ink">
              {lead.name}{lead.company && <span className="font-normal text-muted"> · {lead.company}</span>}
            </span>
            <span className="block truncate text-sm text-muted">{lead.email} · {fmtDate(lead.createdAt)}</span>
          </span>
        </button>
        <span className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-ink">{SOURCE_LABEL[lead.source]}</span>
        {lead.overallScore != null && (
          <span className="rounded-full bg-navy px-2.5 py-1 text-xs font-bold text-white">{formatScore(lead.overallScore)}/5</span>
        )}
        {lead.wantsContact && <span className="rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">Pediu contato</span>}
        <select
          value={lead.status}
          disabled={saving}
          onChange={(e) => save({ status: e.target.value })}
          aria-label="Status"
          className={cn('rounded-full px-3 py-1.5 text-xs font-bold', st.cls)}
        >
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
      </div>

      {open && (
        <div className="grid gap-6 border-t border-line p-5 lg:grid-cols-2">
          <div className="space-y-3 text-sm">
            <div className="flex flex-wrap gap-2">
              <a href={`mailto:${lead.email}`} className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1.5 font-semibold text-brand-700 hover:bg-brand-100">
                <Mail className="size-4" aria-hidden /> E-mail
              </a>
              {lead.phone && (
                <a href={`https://wa.me/55${lead.phone.replace(/\D/g, '').replace(/^55/, '')}`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1.5 font-semibold text-emerald-700 hover:bg-emerald-100">
                  <Phone className="size-4" aria-hidden /> {lead.phone}
                </a>
              )}
            </div>
            <dl className="grid grid-cols-[120px_1fr] gap-x-3 gap-y-1.5">
              {[['Cargo', lead.role], ['Segmento', lead.segment], ['Colaboradores', lead.employeeCount], ['Interesse', lead.interest]]
                .filter(([, v]) => v)
                .map(([k, v]) => (<Fragment key={k}><dt className="text-muted">{k}</dt><dd className="text-ink">{v}</dd></Fragment>))}
            </dl>
            {lead.message && (
              <div>
                <p className="font-semibold text-ink">{lead.source === 'DIAGNOSTIC' ? 'Principal desafio' : 'Mensagem'}</p>
                <p className="mt-1 whitespace-pre-wrap rounded-xl bg-canvas p-3 text-ink">{lead.message}</p>
              </div>
            )}
            {pillars && (
              <div className="space-y-2">
                <p className="font-semibold text-ink">Notas do diagnóstico</p>
                {pillars.map((p, i) => (
                  <div key={p.key} className="grid grid-cols-[90px_1fr_36px] items-center gap-2">
                    <span className="text-muted">{p.name}</span>
                    <span className="h-2.5 overflow-hidden rounded-full bg-canvas">
                      <span className="block h-full rounded-full" style={{ width: `${p.score ? ((p.score - 1) / 4) * 100 : 0}%`, background: DIAG_PILLARS[i]?.color }} />
                    </span>
                    <span className="text-right font-semibold">{p.score != null ? formatScore(p.score) : '–'}</span>
                  </div>
                ))}
                {lead.diagnostic.notSureCount > 0 && <p className="text-xs text-muted">{lead.diagnostic.notSureCount} resposta(s) “Não sei informar”.</p>}
              </div>
            )}
            <p className="text-xs text-muted">Consentimento LGPD em {fmtDate(lead.consentAt)}</p>
          </div>

          <div className="flex flex-col gap-3">
            <label className="text-sm font-semibold text-ink" htmlFor={`notes-${lead.id}`}>Anotações internas</label>
            <textarea
              id={`notes-${lead.id}`}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={5}
              className="w-full rounded-xl border border-line bg-white p-3 text-sm focus:border-brand-500 focus:outline-none"
              placeholder="Ex.: liguei em 12/12, retorno na próxima semana"
            />
            {error && <p className="text-sm text-red-600">{error}</p>}
            <div className="flex flex-wrap justify-between gap-2">
              <button type="button" disabled={saving || notes === (lead.internalNotes || '')} onClick={() => save({ internalNotes: notes })}
                className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">
                {saving && <Loader2 className="size-4 animate-spin" aria-hidden />} Salvar anotações
              </button>
              <button type="button" onClick={() => onDelete(lead)}
                className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-50">
                <Trash2 className="size-4" aria-hidden /> Apagar (LGPD)
              </button>
            </div>
          </div>
        </div>
      )}
    </li>
  )
}

/** Aba do painel admin com os leads dos formulários do site. */
export default function LeadsSection() {
  const [source, setSource] = useState('')
  const [status, setStatus] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(() => {
    setLoading(true)
    setError('')
    leadsApi.list({ source, status, search, page, limit: 20 })
      .then(setData)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [source, status, search, page])

  useEffect(() => { load() }, [load])

  const replace = (updated) =>
    setData((d) => ({ ...d, data: d.data.map((l) => (l.id === updated.id ? updated : l)) }))

  const remove = async (lead) => {
    if (!window.confirm(`Apagar definitivamente o lead de ${lead.name}? Use para pedidos de exclusão de dados (LGPD).`)) return
    try {
      await leadsApi.remove(lead.id)
      // Apagou o último lead da página: volta uma página em vez de mostrar a lista vazia
      if (data?.data?.length === 1 && page > 1) setPage((p) => p - 1)
      else load()
    } catch (err) {
      setError(err.message)
    }
  }

  const exportCsv = () => {
    const blob = new Blob(['﻿' + toCsv(data?.data || [])], { type: 'text/csv;charset=utf-8' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = `leads-easy4rh-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(a.href)
  }

  return (
    <div className="modern font-sans text-ink">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-2xl font-bold text-navy">Leads do site</h2>
          <p className="mt-1 text-sm text-muted">
            Diagnóstico dos 4 Ps, Fale conosco, Easy+ e Trilhas.
            {data?.newCount > 0 && <b className="ml-1 text-brand-700">{data.newCount} novo(s).</b>}
          </p>
        </div>
        <button type="button" onClick={exportCsv} disabled={!data?.data?.length}
          className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold ring-1 ring-line hover:ring-brand-300 disabled:opacity-40">
          <Download className="size-4" aria-hidden /> Exportar página (CSV)
        </button>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {SOURCES.map((s) => (
          <button key={s.value || 'all'} type="button" aria-pressed={source === s.value}
            onClick={() => { setSource(s.value); setPage(1) }}
            className={cn('rounded-full px-4 py-2 text-sm font-semibold ring-1',
              source === s.value ? 'bg-navy text-white ring-navy' : 'bg-white text-ink ring-line hover:ring-brand-300')}>
            {s.label}
          </button>
        ))}
      </div>

      <form className="mt-4 flex flex-wrap gap-3" onSubmit={(e) => { e.preventDefault(); setSearch(searchInput.trim()); setPage(1) }}>
        <label className="relative min-w-60 flex-1">
          <span className="sr-only">Buscar</span>
          <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
          <input value={searchInput} onChange={(e) => setSearchInput(e.target.value)} placeholder="Buscar por nome, e-mail ou empresa"
            className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm focus:border-brand-500 focus:outline-none" />
        </label>
        <select value={status} onChange={(e) => { setStatus(e.target.value); setPage(1) }} aria-label="Filtrar por status"
          className="h-11 rounded-full border border-line bg-white px-4 text-sm">
          <option value="">Todos os status</option>
          {STATUSES.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
        </select>
        <button type="submit" className="h-11 rounded-full bg-brand-600 px-5 text-sm font-semibold text-white hover:bg-brand-700">Buscar</button>
      </form>

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      <div className="mt-6">
        {loading && !data ? (
          <div className="flex justify-center py-16"><Loader2 className="size-8 animate-spin text-brand-600" aria-label="Carregando" /></div>
        ) : data?.data?.length ? (
          <>
            <p className="mb-3 text-sm text-muted">{data.total} lead(s)</p>
            <ul className={cn('space-y-3', loading && 'opacity-60')}>
              {data.data.map((lead) => <LeadRow key={lead.id} lead={lead} onChange={replace} onDelete={remove} />)}
            </ul>
            {data.totalPages > 1 && (
              <div className="mt-6 flex items-center justify-center gap-3 text-sm">
                <button type="button" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="rounded-full bg-white px-4 py-2 font-semibold ring-1 ring-line disabled:opacity-40">Anterior</button>
                <span className="text-muted">Página {data.page} de {data.totalPages}</span>
                <button type="button" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)} className="rounded-full bg-white px-4 py-2 font-semibold ring-1 ring-line disabled:opacity-40">Próxima</button>
              </div>
            )}
          </>
        ) : (
          <p className="rounded-2xl bg-white p-10 text-center text-muted ring-1 ring-line">Nenhum lead encontrado.</p>
        )}
      </div>
    </div>
  )
}
