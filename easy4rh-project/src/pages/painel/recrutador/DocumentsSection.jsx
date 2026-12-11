import { useCallback, useEffect, useMemo, useState } from 'react'
import { ArrowRight, Building2, Check, ExternalLink, FileText, FolderOpen, Inbox, Loader2, Plus, Search, Send, Trash2 } from 'lucide-react'
import { documentsApi } from '../../../services/api'
import Button from '../../../components/ui/Button'
import Dialog from '../../../components/ui/Dialog'
import { cn } from '../../../components/ui/cn'
import {
  ActionMenu, Avatar, EmptyState, FormField, Notice, PageHeader, Panel, SkeletonRows, StatusPill, Tabs, inputCls, selectCls, selectStyle,
} from '../../../components/dashboard/kit'
import { useConfirm, useToast } from '../../../components/dashboard/feedback'
import { useRecruiter } from './RecruiterData'
import { DOC_CATEGORIES, DOC_STATUS, fmtDate, labelOf, normalizeUrl, relativeDays } from './meta'

const catColor = (value) => DOC_CATEGORIES.find((c) => c.value === value)?.color || '#64748b'

/** Candidatos únicos (uma pessoa pode ter várias candidaturas). */
export function useCandidates() {
  const { applications } = useRecruiter()
  return useMemo(() => {
    const map = new Map()
    for (const a of applications) {
      if (!a.candidateId) continue
      const prev = map.get(a.candidateId)
      if (!prev) map.set(a.candidateId, { id: a.candidateId, name: a.name, email: a.email, jobs: [a.jobTitle], last: a })
      else if (!prev.jobs.includes(a.jobTitle)) prev.jobs.push(a.jobTitle)
    }
    return [...map.values()].sort((a, b) => a.name.localeCompare(b.name, 'pt-BR'))
  }, [applications])
}

const HEADER = {
  eyebrow: 'Admissão',
  title: 'Documentos',
  description: 'Guarde modelos (carta proposta, contrato, fichas) e envie para os candidatos aprovados acompanharem e assinarem.',
}

/** Os documentos pertencem à empresa: sem empresa cadastrada, a API recusa (403). */
export default function DocumentsSection({ onNavigate }) {
  const { company, companyStatus } = useRecruiter()
  if (companyStatus === 'loading') {
    return <div className="grid place-items-center py-32"><Loader2 className="size-8 animate-spin text-brand-500" aria-label="Carregando" /></div>
  }
  if (!company) {
    return (
      <>
        <PageHeader {...HEADER} />
        <Panel>
          <EmptyState
            icon={Building2}
            title="Cadastre sua empresa para usar os documentos"
            description="A biblioteca de documentos fica ligada à empresa. Depois do cadastro, você já pode adicionar modelos e enviar para os candidatos."
            action={<Button onClick={() => onNavigate('empresa')}>Cadastrar empresa <ArrowRight className="size-4" aria-hidden /></Button>}
          />
        </Panel>
      </>
    )
  }
  return <DocumentsLibrary />
}

function DocumentsLibrary() {
  const toast = useToast()
  const confirm = useConfirm()
  const [tab, setTab] = useState('library')
  const [library, setLibrary] = useState([])
  const [sent, setSent] = useState([])
  const [status, setStatus] = useState('loading')
  const [adding, setAdding] = useState(false)
  const [sendDoc, setSendDoc] = useState(null)

  const load = useCallback(async () => {
    setStatus('loading')
    try {
      const [lib, snt] = await Promise.all([documentsApi.listLibrary(), documentsApi.listSent()])
      setLibrary(Array.isArray(lib) ? lib : [])
      setSent(Array.isArray(snt) ? snt : [])
      setStatus('ready')
    } catch {
      setStatus('error')
    }
  }, [])
  useEffect(() => { load() }, [load])

  const remove = async (doc) => {
    const ok = await confirm({ title: 'Remover da biblioteca?', description: doc.title, body: 'Os envios já feitos continuam visíveis para os candidatos.', confirmLabel: 'Remover', tone: 'danger' })
    if (!ok) return
    try {
      await documentsApi.deleteFromLibrary(doc.id)
      setLibrary((l) => l.filter((d) => d.id !== doc.id))
      toast.success('Documento removido.')
    } catch (err) {
      toast.error(err.message || 'Não foi possível remover.')
    }
  }

  const pending = sent.filter((s) => s.status === 'PENDING').length

  return (
    <>
      <PageHeader
        {...HEADER}
        actions={<Button onClick={() => setAdding(true)}><Plus className="size-4" aria-hidden /> Adicionar documento</Button>}
      />

      <Tabs className="mb-5" label="Documentos" value={tab} onChange={setTab}
        items={[{ value: 'library', label: 'Biblioteca', icon: FolderOpen, count: library.length }, { value: 'sent', label: 'Enviados', icon: Send, count: sent.length }]} />

      {status === 'error' && <Notice tone="error" title="Não conseguimos carregar os documentos" action={<Button size="sm" variant="secondary" onClick={load}>Tentar de novo</Button>} />}

      {status === 'loading' ? <SkeletonRows rows={3} /> : status === 'error' ? null : tab === 'library' ? (
        library.length === 0 ? (
          <Panel>
            <EmptyState icon={FolderOpen} title="Sua biblioteca está vazia"
              description="Adicione os documentos que você costuma mandar na admissão. Depois é só escolher o candidato e enviar."
              action={<Button onClick={() => setAdding(true)}><Plus className="size-4" aria-hidden /> Adicionar documento</Button>} />
          </Panel>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {library.map((doc) => {
              const color = catColor(doc.category)
              return (
                <li key={doc.id} className="group flex flex-col rounded-3xl bg-white p-5 shadow-card ring-1 ring-line/70 transition hover:-translate-y-0.5 hover:shadow-lift">
                  <div className="flex items-start justify-between gap-3">
                    <span className="grid size-12 place-items-center rounded-2xl text-white shadow-sm" style={{ background: `linear-gradient(135deg, ${color}, color-mix(in srgb, ${color} 70%, #0b1b3a))` }}>
                      <FileText className="size-5" aria-hidden />
                    </span>
                    <ActionMenu label={`Ações de ${doc.title}`} items={[
                      { label: 'Abrir arquivo', icon: ExternalLink, href: doc.fileUrl, external: true },
                      { label: 'Remover', icon: Trash2, tone: 'danger', onClick: () => remove(doc) },
                    ]} />
                  </div>
                  <p className="mt-4 text-xs font-semibold" style={{ color }}>{labelOf(DOC_CATEGORIES, doc.category) || 'Documento'}</p>
                  <h3 className="mt-0.5 font-display text-lg font-bold leading-snug text-navy">{doc.title}</h3>
                  {doc.description && <p className="mt-1 line-clamp-2 text-sm text-muted">{doc.description}</p>}
                  <div className="mt-auto flex items-center justify-between gap-2 pt-4">
                    <span className="text-xs text-muted">{doc._count?.sentDocuments ?? 0} envio(s)</span>
                    <Button size="sm" onClick={() => setSendDoc(doc)}><Send className="size-4" aria-hidden /> Enviar</Button>
                  </div>
                </li>
              )
            })}
          </ul>
        )
      ) : sent.length === 0 ? (
        <Panel><EmptyState icon={Inbox} title="Nada enviado ainda" description="Os documentos enviados aparecem aqui com o status de cada candidato." /></Panel>
      ) : (
        <Panel bodyClassName="p-0" title={pending ? `${pending} aguardando resposta` : 'Todos respondidos'} icon={Send}>
          <ul className="divide-y divide-line/70">
            {sent.map((sd) => {
              const st = DOC_STATUS[sd.status] || DOC_STATUS.PENDING
              const name = sd.candidate?.candidateProfile?.fullName || sd.candidate?.email || 'Candidato'
              return (
                <li key={sd.id} className="flex flex-wrap items-center gap-4 px-5 py-4 sm:px-6">
                  <Avatar name={name} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{sd.companyDocument?.title}</p>
                    <p className="truncate text-sm text-muted">Para {name} · {relativeDays(sd.createdAt)}</p>
                    {sd.message && <p className="mt-1 truncate text-xs italic text-muted">“{sd.message}”</p>}
                  </div>
                  <span className="hidden text-xs text-muted sm:block">{fmtDate(sd.createdAt)}</span>
                  <StatusPill color={st.color}>{st.label}</StatusPill>
                </li>
              )
            })}
          </ul>
        </Panel>
      )}

      {adding && <AddDocumentDialog onClose={() => setAdding(false)} onCreated={(doc) => { setLibrary((l) => [doc, ...l]); setTab('library') }} />}
      {sendDoc && <SendDocumentDialog document={sendDoc} library={library} onClose={() => setSendDoc(null)} onSent={load} />}
    </>
  )
}

function AddDocumentDialog({ onClose, onCreated }) {
  const toast = useToast()
  const [form, setForm] = useState({ title: '', category: 'OFFER_LETTER', description: '', fileUrl: '', fileName: '' })
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))

  const submit = async (e) => {
    e.preventDefault()
    if (!form.title.trim() || !form.fileUrl.trim()) { setError('Preencha o título e o link do arquivo.'); return }
    const fileUrl = normalizeUrl(form.fileUrl)
    const lastSegment = fileUrl.split('?')[0].split('/').pop() || ''
    let decoded = lastSegment
    try { decoded = decodeURIComponent(lastSegment) } catch { /* "%" solto no link: usa o trecho como está */ }
    const fileName = form.fileName.trim() || decoded || `${form.title.trim()}.pdf`
    setSaving(true)
    setError('')
    try {
      const created = await documentsApi.addToLibrary({ ...form, title: form.title.trim(), fileUrl, fileName, description: form.description.trim() || undefined })
      onCreated(created)
      toast.success('Documento adicionado à biblioteca.')
      onClose()
    } catch (err) {
      setError(err.message || 'Não foi possível salvar.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open onClose={onClose} title="Adicionar documento" description="Cole o link de um arquivo já hospedado (Google Drive, Dropbox, OneDrive…)."
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button type="submit" form="add-doc" disabled={saving}>{saving && <Loader2 className="size-4 animate-spin" aria-hidden />} Salvar</Button>
        </div>
      }>
      <form id="add-doc" onSubmit={submit} className="space-y-4 pt-2">
        <FormField label="Título" required>{(a) => <input {...a} data-autofocus value={form.title} onChange={set('title')} className={inputCls} placeholder="Ex.: Carta proposta – Vendedor(a)" />}</FormField>
        <FormField label="Categoria">
          {(a) => <select {...a} value={form.category} onChange={set('category')} className={selectCls} style={selectStyle}>{DOC_CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}</select>}
        </FormField>
        <FormField label="Link do arquivo" required hint="Confira se o link está liberado para quem tiver o endereço.">
          {(a) => <input {...a} value={form.fileUrl} onChange={set('fileUrl')} className={inputCls} placeholder="https://drive.google.com/…" inputMode="url" />}
        </FormField>
        <FormField label="Nome do arquivo" hint="Opcional. Ex.: carta-proposta.pdf">{(a) => <input {...a} value={form.fileName} onChange={set('fileName')} className={inputCls} />}</FormField>
        <FormField label="Descrição" hint="Opcional. Aparece para o candidato.">{(a) => <textarea {...a} rows={2} value={form.description} onChange={set('description')} className={cn(inputCls, 'resize-y')} />}</FormField>
        {error && <Notice tone="error">{error}</Notice>}
      </form>
    </Dialog>
  )
}

/**
 * Envio de documento. Pode abrir já com o documento (biblioteca) ou já
 * com o candidato (perfil do candidato) — o que faltar é escolhido aqui.
 */
export function SendDocumentDialog({ document: initialDoc, candidate: initialCandidate, library: initialLibrary, onClose, onSent }) {
  const toast = useToast()
  const candidates = useCandidates()
  const [library, setLibrary] = useState(initialLibrary || [])
  const [docId, setDocId] = useState(initialDoc?.id || '')
  const [candidateId, setCandidateId] = useState(initialCandidate?.candidateId || '')
  const [query, setQuery] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  useEffect(() => {
    if (initialDoc || initialLibrary) return
    documentsApi.listLibrary().then((l) => setLibrary(Array.isArray(l) ? l : [])).catch(() => setLibrary([]))
  }, [initialDoc, initialLibrary])

  const filtered = candidates.filter((c) => !query || `${c.name} ${c.email || ''} ${c.jobs.join(' ')}`.toLowerCase().includes(query.toLowerCase()))
  const doc = initialDoc || library.find((d) => d.id === docId)

  const send = async () => {
    if (!docId || !candidateId) return
    setSending(true)
    setError('')
    try {
      await documentsApi.send(docId, { candidateId, message: message.trim() || undefined })
      const who = candidates.find((c) => c.id === candidateId)?.name || initialCandidate?.name
      toast.success(`Documento enviado para ${who}.`)
      onSent?.()
      onClose()
    } catch (err) {
      setError(err.message || 'Não foi possível enviar.')
    } finally {
      setSending(false)
    }
  }

  return (
    <Dialog open onClose={onClose} title="Enviar documento" description={initialCandidate ? `Para ${initialCandidate.name}` : doc?.title}
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="secondary" onClick={onClose}>Cancelar</Button>
          <Button onClick={send} disabled={sending || !docId || !candidateId}>
            {sending ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />} Enviar
          </Button>
        </div>
      }>
      <div className="space-y-5 pt-2">
        {!initialDoc && (
          <FormField label="Documento" required>
            {(a) => library.length ? (
              <select {...a} data-autofocus value={docId} onChange={(e) => setDocId(e.target.value)} className={selectCls} style={selectStyle}>
                <option value="">Escolha um documento da biblioteca</option>
                {library.map((d) => <option key={d.id} value={d.id}>{d.title}</option>)}
              </select>
            ) : <Notice tone="info">Sua biblioteca está vazia. Adicione um documento na seção Documentos.</Notice>}
          </FormField>
        )}

        {!initialCandidate && (
          <div>
            <p className="mb-1.5 text-sm font-semibold text-ink">Candidato <span className="text-brand-600">*</span></p>
            {candidates.length === 0 ? (
              <Notice tone="info">Ainda não há candidatos nas suas vagas.</Notice>
            ) : (
              <>
                <label className="relative block">
                  <span className="sr-only">Buscar candidato</span>
                  <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted" aria-hidden />
                  <input data-autofocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Buscar por nome ou vaga" className={cn(inputCls, 'pl-10')} />
                </label>
                <ul className="mt-2 max-h-60 divide-y divide-line/60 overflow-y-auto rounded-2xl ring-1 ring-line" role="listbox" aria-label="Candidatos">
                  {filtered.map((c) => {
                    const on = c.id === candidateId
                    return (
                      <li key={c.id} role="option" aria-selected={on}>
                        <button type="button" onClick={() => setCandidateId(c.id)} className={cn('flex w-full items-center gap-3 px-3 py-2.5 text-left transition', on ? 'bg-brand-50' : 'hover:bg-canvas')}>
                          <Avatar name={c.name} size="xs" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-semibold text-ink">{c.name}</span>
                            <span className="block truncate text-xs text-muted">{c.jobs.join(' · ')}</span>
                          </span>
                          {on && <Check className="size-4 shrink-0 text-brand-600" aria-hidden />}
                        </button>
                      </li>
                    )
                  })}
                  {!filtered.length && <li className="px-3 py-4 text-sm text-muted">Nenhum candidato encontrado.</li>}
                </ul>
              </>
            )}
          </div>
        )}

        <FormField label="Mensagem" hint="Opcional. Ex.: Por favor, assine e devolva até sexta.">
          {(a) => <textarea {...a} rows={3} value={message} onChange={(e) => setMessage(e.target.value)} className={cn(inputCls, 'resize-y')} />}
        </FormField>
        {error && <Notice tone="error">{error}</Notice>}
      </div>
    </Dialog>
  )
}
