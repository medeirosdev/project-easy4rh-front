// ============================================================
// Publicar / editar vaga em 3 etapas: dados, triagem e revisão.
// Tudo fica no navegador até o envio final (com rascunho salvo
// automaticamente), então voltar etapas não duplica nada na API.
// ============================================================

import { useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Building2, Check, CheckCircle2, ClipboardList, Copy, Eye, EyeOff,
  FileText, ImageDown, Loader2, Lock, MapPin, Plus, Rocket, Sparkles, Trash2, Wallet, X,
} from 'lucide-react'
import { jobQuestionsApi, jobsApi } from '../../../services/api'
import { PATHS } from '../../../routes/paths'
import Button from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import CompanyLogo from '../../../components/jobs/CompanyLogo'
import JobPosterModal from '../../../components/JobPosterModal'
import { UFS } from '../../../components/jobs/jobMeta'
import {
  ChoiceGroup, CharCount, EmptyState, FormField, Notice, PageHeader, Panel, ProgressBar, Toggle, inputCls, selectCls, selectStyle,
} from '../../../components/dashboard/kit'
import { useToast } from '../../../components/dashboard/feedback'
import { useRecruiter } from './RecruiterData'
import {
  CONTRACTS, FREELANCE_PAYMENTS, LEVELS, LOCATION_TYPES, OPENING_REASONS, QUESTION_TEMPLATES, QUESTION_TYPES,
  formatThousands, labelOf, onlyDigits, salaryText,
} from './meta'

const EMPTY = {
  title: '', area: '', experienceLevel: '', openingReason: '',
  locationType: 'ON_SITE', city: '', state: '', contractType: 'CLT',
  freelanceDuration: '', freelancePaymentType: '', freelanceHoursPerWeek: '',
  salaryMin: '', salaryMax: '', hideSalary: false,
  description: '', responsibilities: '', requirements: '',
  isConfidential: false, expiresAt: '',
}

const AREAS = ['Vendas', 'Atendimento', 'Caixa', 'Gestão de loja', 'Estoque e logística', 'Visual merchandising', 'Prevenção de perdas', 'Recursos humanos', 'Administrativo', 'Marketing']

const STEPS = [
  { n: 1, title: 'Dados da vaga', hint: 'Cargo, local e salário', icon: FileText },
  { n: 2, title: 'Triagem', hint: 'Perguntas para os candidatos', icon: ClipboardList },
  { n: 3, title: 'Revisão', hint: 'Confira e publique', icon: Rocket },
]

let keySeq = 0
const newKey = () => `q${++keySeq}`
const blankQuestion = (type = 'YES_NO') => ({
  key: newKey(), question: '', type, required: true,
  options: type === 'YES_NO' ? [{ label: 'Sim', score: 10 }, { label: 'Não', score: 0 }]
    : type === 'TEXT' ? [] : [{ label: '', score: 0 }, { label: '', score: 0 }],
})

/** Converte uma vaga da API no estado do formulário. */
function jobToForm(job) {
  const s = (v) => (v == null ? '' : String(v))
  return {
    ...EMPTY,
    title: s(job.title), area: job.area === 'Geral' ? '' : s(job.area), experienceLevel: s(job.experienceLevel),
    openingReason: s(job.openingReason), locationType: job.locationType || 'ON_SITE', city: s(job.city),
    state: s(job.state), contractType: job.contractType || (job.isFreelance ? 'FREELANCE' : 'CLT'),
    freelanceDuration: s(job.freelanceDuration), freelancePaymentType: s(job.freelancePaymentType),
    freelanceHoursPerWeek: s(job.freelanceHoursPerWeek),
    salaryMin: job.salaryMin != null ? String(Math.round(job.salaryMin)) : '',
    salaryMax: job.salaryMax != null ? String(Math.round(job.salaryMax)) : '',
    hideSalary: !!job.hideSalary, description: s(job.description), responsibilities: s(job.responsibilities),
    requirements: s(job.requirements), isConfidential: !!job.isConfidential,
    expiresAt: job.expiresAt ? String(job.expiresAt).slice(0, 10) : '',
  }
}

function questionFromApi(q, keepId) {
  return {
    key: newKey(), id: keepId ? q.id : undefined, question: q.question, type: q.type, required: q.required !== false,
    options: (q.options || []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0)).map((o) => ({ label: o.label, score: o.score ?? 0 })),
  }
}

function validateDetails(f) {
  const e = {}
  if (f.title.trim().length < 3) e.title = 'Dê um título ao cargo (ex.: Vendedor(a) de loja).'
  if (!f.experienceLevel) e.experienceLevel = 'Escolha o nível de experiência.'
  if (f.locationType !== 'REMOTE' && !f.city.trim()) e.city = 'Informe a cidade da vaga.'
  if (f.locationType !== 'REMOTE' && !f.state) e.state = 'Escolha a UF.'
  if (f.salaryMin && f.salaryMax && Number(f.salaryMax) < Number(f.salaryMin)) e.salaryMax = 'O máximo precisa ser maior ou igual ao mínimo.'
  if (f.description.trim().length < 30) e.description = 'Descreva a vaga em pelo menos 30 caracteres.'
  if (!f.requirements.trim()) e.requirements = 'Liste ao menos um requisito.'
  return e
}

function validateQuestions(qs) {
  for (const [i, q] of qs.entries()) {
    if (!q.question.trim()) return `Escreva o texto da pergunta ${i + 1} (ou remova-a).`
    if (['SINGLE_CHOICE', 'MULTIPLE_CHOICE'].includes(q.type) && q.options.filter((o) => o.label.trim()).length < 2) {
      return `A pergunta ${i + 1} precisa de pelo menos 2 opções.`
    }
  }
  return ''
}

function buildPayload(f, companyId, editing) {
  const none = editing ? null : undefined // na edição, campo vazio apaga o valor salvo
  const num = (v) => (v === '' ? none : Number(v))
  const freelance = f.contractType === 'FREELANCE'
  return {
    title: f.title.trim(),
    companyId,
    area: f.area.trim() || 'Geral',
    experienceLevel: f.experienceLevel,
    openingReason: f.openingReason || none,
    locationType: f.locationType,
    city: f.city.trim() || none,
    state: f.state || none,
    contractType: f.contractType,
    isFreelance: freelance,
    freelanceDuration: freelance ? f.freelanceDuration.trim() || none : none,
    freelancePaymentType: freelance ? f.freelancePaymentType || none : none,
    freelanceHoursPerWeek: freelance ? num(f.freelanceHoursPerWeek) : none,
    salaryMin: num(f.salaryMin),
    salaryMax: num(f.salaryMax),
    hideSalary: f.hideSalary,
    description: f.description.trim(),
    responsibilities: f.responsibilities.trim() || none,
    requirements: f.requirements.trim(),
    isConfidential: f.isConfidential,
    expiresAt: f.expiresAt || none,
  }
}

const questionDto = (q, order) => ({
  question: q.question.trim(),
  type: q.type,
  required: q.required,
  order,
  options: q.type === 'TEXT' ? [] : q.options
    .filter((o) => o.label.trim())
    .map((o, i) => ({ label: o.label.trim(), score: Math.max(0, Math.round(Number(o.score) || 0)), order: i })),
})

export default function JobEditor({ editId, templateId, onNavigate }) {
  const { user, company, companyStatus, jobs, jobsStatus, loadJobs } = useRecruiter()
  const toast = useToast()
  const draftKey = `easy4rh_job_draft_${user?.id}`
  const sourceId = editId || templateId
  const sourceJob = sourceId ? jobs.find((j) => j.id === sourceId) : null
  const editing = !!editId
  const pendingApproval = user?.approved === false

  const [form, setForm] = useState(EMPTY)
  const [questions, setQuestions] = useState([])
  const [removedIds, setRemovedIds] = useState([])
  const [step, setStep] = useState(1)
  const [errors, setErrors] = useState({})
  const [questionError, setQuestionError] = useState('')
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')
  const [done, setDone] = useState(null) // { id, published, job }
  const [restored, setRestored] = useState(false)
  const [loadingSource, setLoadingSource] = useState(!!sourceId)
  const [poster, setPoster] = useState(false)
  const createdId = useRef(null) // vaga já criada numa tentativa anterior
  const savedQuestionIds = useRef({}) // key → id criado (evita duplicar em nova tentativa)
  const topRef = useRef(null)
  const initialized = useRef(false) // vaga/rascunho já aplicado ao formulário (não reaplica ao recarregar as vagas)

  const questionsLocked = editing && (sourceJob?._count?.applications ?? 0) > 0

  // Carrega a vaga (edição ou "usar como modelo") ou o rascunho local
  useEffect(() => {
    if (initialized.current) return
    if (sourceId) {
      if (!sourceJob) { if (jobsStatus === 'ready' || jobsStatus === 'error') setLoadingSource(false); return }
      initialized.current = true
      setForm(jobToForm(sourceJob))
      if (!editing) setForm((f) => ({ ...f, title: `${f.title} (cópia)` }))
      jobQuestionsApi.list(sourceJob.id)
        .then((qs) => setQuestions((Array.isArray(qs) ? qs : []).map((q) => questionFromApi(q, editing))))
        .catch(() => toast.error('Não conseguimos carregar as perguntas de triagem desta vaga.'))
        .finally(() => setLoadingSource(false))
      return
    }
    initialized.current = true
    try {
      const saved = JSON.parse(localStorage.getItem(draftKey) || 'null')
      if (saved?.form && (saved.form.title || saved.form.description)) {
        setForm({ ...EMPTY, ...saved.form })
        setQuestions((saved.questions || []).map((q) => ({ ...q, key: newKey(), id: undefined })))
        setRestored(true)
      }
    } catch { /* rascunho corrompido: ignora */ }
  }, [sourceId, sourceJob?.id, jobsStatus]) // eslint-disable-line react-hooks/exhaustive-deps

  // Rascunho automático (só para vaga nova)
  useEffect(() => {
    if (sourceId || done) return
    const t = setTimeout(() => {
      const empty = !form.title && !form.description && !questions.length
      if (empty) localStorage.removeItem(draftKey)
      else localStorage.setItem(draftKey, JSON.stringify({ form, questions }))
    }, 400)
    return () => clearTimeout(t)
  }, [form, questions, sourceId, done, draftKey])

  const set = (field) => (value) => {
    setForm((f) => ({ ...f, [field]: value }))
    if (errors[field]) setErrors((e) => ({ ...e, [field]: undefined }))
  }
  const bind = (field) => ({ value: form[field], onChange: (e) => set(field)(e.target.value) })

  const goTo = (n) => {
    setStep(n)
    setSaveError('')
    requestAnimationFrame(() => topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
  }

  const nextFromDetails = () => {
    const e = validateDetails(form)
    setErrors(e)
    if (Object.keys(e).length) {
      toast.error('Revise os campos destacados.')
      // Espera o React marcar os campos com aria-invalid antes de procurar o primeiro
      requestAnimationFrame(() => {
        const first = document.querySelector('[aria-invalid="true"]')
        first?.scrollIntoView({ behavior: 'smooth', block: 'center' })
        first?.focus?.({ preventScroll: true })
      })
      return
    }
    goTo(2)
  }

  const nextFromQuestions = () => {
    const msg = questionsLocked ? '' : validateQuestions(questions)
    setQuestionError(msg)
    if (!msg) goTo(3)
  }

  const resetAll = () => {
    localStorage.removeItem(draftKey)
    setForm(EMPTY); setQuestions([]); setErrors({}); setRestored(false); setStep(1)
    createdId.current = null; savedQuestionIds.current = {}
  }

  async function syncQuestions(jobId) {
    // Tira da fila cada exclusão concluída: numa nova tentativa não repete DELETE (404) do que já saiu
    for (const id of removedIds) {
      await jobQuestionsApi.remove(jobId, id)
      setRemovedIds((r) => r.filter((x) => x !== id))
    }
    for (const [i, q] of questions.entries()) {
      const dto = questionDto(q, i)
      const id = q.id || savedQuestionIds.current[q.key]
      if (id) await jobQuestionsApi.update(jobId, id, dto)
      else {
        const created = await jobQuestionsApi.create(jobId, dto)
        savedQuestionIds.current[q.key] = created.id
      }
    }
  }

  const submit = async (publish) => {
    if (!company) return
    const e = validateDetails(form)
    if (Object.keys(e).length) { setErrors(e); goTo(1); return }
    setSaving(true)
    setSaveError('')
    try {
      const payload = buildPayload(form, company.id, editing || !!createdId.current)
      let id = editId || createdId.current
      if (id) await jobsApi.update(id, payload)
      else {
        const created = await jobsApi.create(payload)
        id = created.id
        createdId.current = id
      }
      if (!questionsLocked) await syncQuestions(id)
      const alreadyPublished = editing && sourceJob?.status === 'PUBLISHED'
      if (publish && !alreadyPublished) await jobsApi.publish(id)
      if (!editing) localStorage.removeItem(draftKey)
      await loadJobs()
      setDone({ id, published: publish || alreadyPublished })
      topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    } catch (err) {
      setSaveError(err.message || 'Não foi possível salvar a vaga. Tente de novo.')
    } finally {
      setSaving(false)
    }
  }

  // ── Estados especiais ─────────────────────────────────────
  if (companyStatus === 'loading' || loadingSource) {
    return <div className="grid place-items-center py-32"><Loader2 className="size-8 animate-spin text-brand-500" aria-label="Carregando" /></div>
  }
  if (!company) {
    return (
      <Panel>
        <EmptyState
          icon={Building2}
          title="Cadastre sua empresa para publicar vagas"
          description="As vagas aparecem no site com o nome, o logo e a descrição da sua empresa. Leva uns 2 minutos."
          action={<Button onClick={() => onNavigate('empresa')}>Cadastrar empresa <ArrowRight className="size-4" aria-hidden /></Button>}
        />
      </Panel>
    )
  }
  if (sourceId && !sourceJob) {
    return (
      <Panel>
        <EmptyState icon={FileText} title="Vaga não encontrada" description="Ela pode ter sido excluída." action={<Button onClick={() => onNavigate('vagas')}>Ver minhas vagas</Button>} />
      </Panel>
    )
  }
  if (done) {
    const doneJob = jobs.find((j) => j.id === done.id)
    return (
      <div ref={topRef}>
        <SuccessScreen
          published={done.published}
          editing={editing}
          title={form.title}
          pendingApproval={pendingApproval}
          onView={() => window.open(PATHS.vaga(done.id), '_blank', 'noopener')}
          onPoster={doneJob ? () => setPoster(true) : null}
          onJobs={() => onNavigate('vagas')}
          onCandidates={() => onNavigate('candidatos', { vaga: done.id })}
          onAnother={() => { resetAll(); setDone(null); onNavigate('nova-vaga') }}
        />
        {poster && doneJob && <JobPosterModal job={doneJob} company={company} onClose={() => setPoster(false)} />}
      </div>
    )
  }

  const title = editing ? 'Editar vaga' : templateId ? 'Nova vaga a partir de modelo' : 'Publicar nova vaga'

  return (
    <div ref={topRef} className="scroll-mt-6">
      <PageHeader
        eyebrow={editing ? 'Vagas' : 'Nova vaga'}
        title={title}
        description={editing ? 'As alterações aparecem no site assim que você salvar.' : 'Preencha em 3 passos. Tudo fica salvo neste navegador até você publicar.'}
        actions={<Button variant="secondary" size="sm" onClick={() => onNavigate('vagas')}><ArrowLeft className="size-4" aria-hidden /> Minhas vagas</Button>}
      />

      <Stepper step={step} onStep={(n) => { if (n < step) goTo(n); else if (n === 2) nextFromDetails(); else if (n === 3 && step === 2) nextFromQuestions() }} />

      {restored && (
        <Notice tone="info" className="mb-6" onDismiss={() => setRestored(false)}
          action={<button type="button" onClick={resetAll} className="font-semibold underline underline-offset-2">Começar do zero</button>}>
          Recuperamos o rascunho que você estava preenchendo.
        </Notice>
      )}

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-6">
          {step === 1 && <DetailsStep form={form} set={set} bind={bind} errors={errors} company={company} />}
          {step === 2 && (
            <QuestionsStep
              questions={questions} setQuestions={setQuestions} locked={questionsLocked} error={questionError}
              onRemove={(q) => { if (q.id) setRemovedIds((r) => [...r, q.id]) }}
            />
          )}
          {step === 3 && <ReviewStep form={form} questions={questions} company={company} onEdit={goTo} />}

          {saveError && <Notice tone="error" title="Não foi possível salvar">{saveError}</Notice>}
          {step === 3 && pendingApproval && (
            <Notice tone="warning" title="Sua conta está em análise">
              Você já pode salvar a vaga como rascunho. A publicação é liberada assim que a equipe da Easy4RH aprovar sua conta.
            </Notice>
          )}

          {/* Barra de ações */}
          <div className="sticky bottom-0 z-20 -mx-4 border-t border-line bg-canvas/90 px-4 py-3 backdrop-blur sm:mx-0 sm:rounded-2xl sm:border sm:bg-white/90 sm:px-4 sm:shadow-card">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {step > 1 ? (
                <Button variant="secondary" onClick={() => goTo(step - 1)}><ArrowLeft className="size-4" aria-hidden /> Voltar</Button>
              ) : <span className="hidden text-sm text-muted sm:block">Campos com * são obrigatórios</span>}
              <div className="flex flex-wrap gap-2">
                {step === 1 && <Button onClick={nextFromDetails}>Continuar <ArrowRight className="size-4" aria-hidden /></Button>}
                {step === 2 && (
                  <Button onClick={nextFromQuestions}>
                    {questions.length || questionsLocked ? 'Revisar vaga' : 'Pular triagem'} <ArrowRight className="size-4" aria-hidden />
                  </Button>
                )}
                {step === 3 && <ReviewActions editing={editing} status={sourceJob?.status} saving={saving} canPublish={!pendingApproval} onSubmit={submit} />}
              </div>
            </div>
          </div>
        </div>

        <PreviewAside form={form} company={company} questions={questions} />
      </div>
    </div>
  )
}

function ReviewActions({ editing, status, saving, canPublish, onSubmit }) {
  const spin = saving && <Loader2 className="size-4 animate-spin" aria-hidden />
  if (editing && status === 'PUBLISHED') {
    return <Button onClick={() => onSubmit(false)} disabled={saving}>{spin || <Check className="size-4" aria-hidden />} Salvar alterações</Button>
  }
  // Conta em análise: a API recusa a publicação, então só oferece salvar como rascunho
  if (!canPublish) {
    return <Button onClick={() => onSubmit(false)} disabled={saving}>{spin || <Check className="size-4" aria-hidden />} {editing ? 'Salvar alterações' : 'Salvar rascunho'}</Button>
  }
  const reopen = status === 'PAUSED' || status === 'CLOSED'
  return (
    <>
      <Button variant="secondary" onClick={() => onSubmit(false)} disabled={saving}>{editing ? 'Só salvar' : 'Salvar rascunho'}</Button>
      <Button onClick={() => onSubmit(true)} disabled={saving}>
        {spin || <Rocket className="size-4" aria-hidden />} {!editing ? 'Publicar vaga' : reopen ? 'Salvar e reabrir' : 'Salvar e publicar'}
      </Button>
    </>
  )
}

// ── Etapas ───────────────────────────────────────────────────

function Stepper({ step, onStep }) {
  return (
    <ol className="mb-6 grid grid-cols-3 gap-2 sm:gap-3">
      {STEPS.map((s) => {
        const state = s.n < step ? 'done' : s.n === step ? 'current' : 'todo'
        const Icon = state === 'done' ? Check : s.icon
        return (
          <li key={s.n}>
            <button
              type="button"
              onClick={() => onStep(s.n)}
              aria-current={state === 'current' ? 'step' : undefined}
              className={cn(
                'flex w-full items-center gap-3 rounded-2xl p-3 text-left ring-1 transition sm:p-4',
                state === 'current' ? 'bg-white shadow-card ring-brand-200' : 'ring-transparent hover:bg-white/70',
              )}
            >
              <span className={cn(
                'grid size-10 shrink-0 place-items-center rounded-xl transition',
                state === 'done' && 'bg-emerald-500 text-white',
                state === 'current' && 'bg-brand-600 text-white shadow-sm shadow-brand-600/30',
                state === 'todo' && 'bg-white text-muted ring-1 ring-line',
              )}>
                <Icon className="size-[18px]" aria-hidden />
              </span>
              <span className="hidden min-w-0 sm:block">
                <span className="block text-xs font-semibold text-muted">Passo {s.n}</span>
                <span className={cn('block truncate text-sm font-bold', state === 'todo' ? 'text-muted' : 'text-navy')}>{s.title}</span>
              </span>
              <span className="min-w-0 sm:hidden">
                <span className={cn('block truncate text-[13px] font-bold', state === 'todo' ? 'text-muted' : 'text-navy')}>{s.title}</span>
              </span>
            </button>
          </li>
        )
      })}
    </ol>
  )
}

function DetailsStep({ form, set, bind, errors, company }) {
  const freelance = form.contractType === 'FREELANCE'
  return (
    <>
      <Panel title="O cargo" description="Como a vaga vai aparecer na busca." icon={FileText}>
        <div className="grid gap-5 sm:grid-cols-2">
          <FormField label="Título da vaga" required error={errors.title} className="sm:col-span-2"
            hint="Use o nome que o candidato pesquisaria. Ex.: Vendedor(a), Gerente de loja, Operador(a) de caixa.">
            {(a) => <input {...a} {...bind('title')} className={cn(inputCls, 'text-base font-semibold')} placeholder="Ex.: Gerente de loja" maxLength={120} autoFocus={!form.title} />}
          </FormField>
          <FormField label="Área" hint="Ajuda a sugerir vagas parecidas.">
            {(a) => (
              <>
                <input {...a} {...bind('area')} list="job-areas" className={inputCls} placeholder="Ex.: Vendas" />
                <datalist id="job-areas">{AREAS.map((x) => <option key={x} value={x} />)}</datalist>
              </>
            )}
          </FormField>
          <FormField label="Motivo da abertura" hint="Só você vê esta informação.">
            {(a) => (
              <select {...a} {...bind('openingReason')} className={selectCls} style={selectStyle}>
                <option value="">Não informar</option>
                {OPENING_REASONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            )}
          </FormField>
          <ChoiceGroup className="sm:col-span-2" label="Nível de experiência *" options={LEVELS} value={form.experienceLevel} onChange={set('experienceLevel')} error={errors.experienceLevel} />
        </div>
      </Panel>

      <Panel title="Local e contrato" icon={MapPin}>
        <div className="grid gap-5 sm:grid-cols-2">
          <ChoiceGroup className="sm:col-span-2" label="Modalidade" variant="cards" options={LOCATION_TYPES} value={form.locationType} onChange={set('locationType')} />
          <FormField label="Cidade" required={form.locationType !== 'REMOTE'} error={errors.city}>
            {(a) => <input {...a} {...bind('city')} className={inputCls} placeholder="Ex.: Campinas" autoComplete="address-level2" />}
          </FormField>
          <FormField label="Estado (UF)" required={form.locationType !== 'REMOTE'} error={errors.state}>
            {(a) => (
              <select {...a} {...bind('state')} className={selectCls} style={selectStyle}>
                <option value="">Selecione</option>
                {UFS.map((uf) => <option key={uf} value={uf}>{uf}</option>)}
              </select>
            )}
          </FormField>
          <ChoiceGroup className="sm:col-span-2" label="Tipo de contrato" options={CONTRACTS} value={form.contractType} onChange={set('contractType')} />
          {freelance && (
            <div className="grid animate-fade-up gap-5 rounded-2xl bg-violet-50/60 p-4 ring-1 ring-violet-100 sm:col-span-2 sm:grid-cols-3">
              <FormField label="Duração do projeto">
                {(a) => <input {...a} {...bind('freelanceDuration')} className={inputCls} placeholder="Ex.: 3 meses" />}
              </FormField>
              <FormField label="Pagamento">
                {(a) => (
                  <select {...a} {...bind('freelancePaymentType')} className={selectCls} style={selectStyle}>
                    <option value="">Selecione</option>
                    {FREELANCE_PAYMENTS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
                  </select>
                )}
              </FormField>
              <FormField label="Horas por semana">
                {(a) => <input {...a} type="number" min="1" max="80" {...bind('freelanceHoursPerWeek')} className={inputCls} placeholder="20" />}
              </FormField>
            </div>
          )}
        </div>
      </Panel>

      <Panel title="Remuneração" description="Vagas com faixa salarial recebem mais candidaturas." icon={Wallet}>
        <div className="grid gap-5 sm:grid-cols-2">
          <MoneyField label="Salário mínimo" value={form.salaryMin} onChange={set('salaryMin')} />
          <MoneyField label="Salário máximo" value={form.salaryMax} onChange={set('salaryMax')} error={errors.salaryMax} />
          <Toggle className="sm:col-span-2" checked={form.hideSalary} onChange={set('hideSalary')}
            label="Ocultar salário no anúncio" description="O candidato verá “A combinar”. Você ainda pode preencher a faixa para referência interna." />
        </div>
      </Panel>

      <Panel title="Descrição" description="Dica: uma informação por linha em responsabilidades e requisitos vira lista no site." icon={ClipboardList}>
        <div className="space-y-5">
          <FormField label="Sobre a vaga" required error={errors.description} counter={<CharCount value={form.description} min={300} />}
            hint="Conte o dia a dia, a equipe, a loja e os benefícios.">
            {(a) => <textarea {...a} {...bind('description')} rows={6} className={cn(inputCls, 'resize-y leading-relaxed')} placeholder="Ex.: Buscamos uma pessoa para liderar a equipe de vendas da loja do Shopping…" />}
          </FormField>
          <FormField label="Responsabilidades" hint="Uma por linha.">
            {(a) => <textarea {...a} {...bind('responsibilities')} rows={4} className={cn(inputCls, 'resize-y leading-relaxed')} placeholder={'Atender clientes com excelência\nOrganizar a vitrine e o estoque\nBater as metas de vendas'} />}
          </FormField>
          <FormField label="Requisitos" required error={errors.requirements} hint="Uma por linha.">
            {(a) => <textarea {...a} {...bind('requirements')} rows={4} className={cn(inputCls, 'resize-y leading-relaxed')} placeholder={'Ensino médio completo\nExperiência com vendas no varejo\nDisponibilidade de horário'} />}
          </FormField>
        </div>
      </Panel>

      <Panel title="Visibilidade" icon={Eye}>
        <div className="grid gap-5 sm:grid-cols-2">
          <Toggle className="sm:col-span-2" checked={form.isConfidential} onChange={set('isConfidential')}
            label="Vaga confidencial"
            description={`O nome e o logo de ${company?.name || 'sua empresa'} não aparecem para os candidatos. Útil para substituições sigilosas.`} />
          <FormField label="Encerrar inscrições em" hint="Opcional. Ajuda a controlar o prazo do processo.">
            {(a) => <input {...a} type="date" {...bind('expiresAt')} min={new Date().toISOString().slice(0, 10)} className={inputCls} />}
          </FormField>
        </div>
      </Panel>
    </>
  )
}

function MoneyField({ label, value, onChange, error }) {
  return (
    <FormField label={label} error={error}>
      {(a) => (
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-3.5 grid place-items-center text-sm font-semibold text-muted">R$</span>
          <input
            {...a}
            inputMode="numeric"
            value={formatThousands(value)}
            onChange={(e) => onChange(onlyDigits(e.target.value))}
            className={cn(inputCls, 'pl-11 tabular-nums')}
            placeholder="0"
          />
        </div>
      )}
    </FormField>
  )
}

function QuestionsStep({ questions, setQuestions, locked, error, onRemove }) {
  const update = (key, patch) => setQuestions((qs) => qs.map((q) => (q.key === key ? { ...q, ...patch } : q)))
  const move = (i, dir) => setQuestions((qs) => {
    const a = [...qs]; const j = i + dir
    if (j < 0 || j >= a.length) return qs
    ;[a[i], a[j]] = [a[j], a[i]]; return a
  })
  const remove = (q) => { onRemove(q); setQuestions((qs) => qs.filter((x) => x.key !== q.key)) }
  const add = (q) => setQuestions((qs) => [...qs, q])
  const usedTemplates = new Set(questions.map((q) => q.question))
  const maxScore = questions.reduce((sum, q) => {
    const scores = q.options.map((o) => Number(o.score) || 0)
    if (!scores.length) return sum
    return sum + (q.type === 'MULTIPLE_CHOICE' ? scores.reduce((a, b) => a + b, 0) : Math.max(...scores))
  }, 0)

  if (locked) {
    return (
      <Panel title="Perguntas de triagem" icon={Lock}>
        <Notice tone="info" title="Perguntas travadas">
          Esta vaga já recebeu candidaturas, então as perguntas não podem mudar (as respostas e o fit dos candidatos dependem delas).
        </Notice>
        <ol className="mt-5 space-y-3">
          {questions.map((q, i) => (
            <li key={q.key} className="rounded-2xl bg-canvas p-4">
              <p className="text-sm font-semibold text-ink">{i + 1}. {q.question}</p>
              <p className="mt-1 text-xs text-muted">{labelOf(QUESTION_TYPES, q.type)} · {q.options.map((o) => o.label).join(' · ') || 'Resposta livre'}</p>
            </li>
          ))}
          {!questions.length && <p className="text-sm text-muted">Nenhuma pergunta cadastrada.</p>}
        </ol>
      </Panel>
    )
  }

  return (
    <>
      <Panel
        title="Perguntas de triagem"
        description="Opcional. As respostas viram uma nota de fit para você priorizar quem mais combina com a vaga."
        icon={ClipboardList}
        actions={questions.length > 0 && <span className="rounded-full bg-brand-50 px-3 py-1 text-xs font-bold text-brand-700">Até {maxScore} pts</span>}
      >
        {questions.length === 0 ? (
          <EmptyState compact icon={Sparkles} title="Nenhuma pergunta ainda" description="Comece com uma sugestão abaixo ou crie a sua. Você também pode pular esta etapa." />
        ) : (
          <ol className="space-y-4">
            {questions.map((q, i) => (
              <QuestionCard key={q.key} q={q} index={i} total={questions.length}
                onChange={(patch) => update(q.key, patch)} onMove={(d) => move(i, d)} onRemove={() => remove(q)}
                onDuplicate={() => setQuestions((qs) => [...qs.slice(0, i + 1), { ...q, key: newKey(), id: undefined, options: q.options.map((o) => ({ ...o })) }, ...qs.slice(i + 1)])} />
            ))}
          </ol>
        )}
        {error && <Notice tone="error" className="mt-4">{error}</Notice>}

        <div className="mt-5 grid gap-2 sm:grid-cols-2 2xl:grid-cols-4">
          {QUESTION_TYPES.map((t) => (
            <button key={t.value} type="button" onClick={() => add(blankQuestion(t.value))}
              className="flex items-center gap-2 rounded-2xl border-2 border-dashed border-line px-3 py-3 text-sm font-semibold text-muted transition hover:border-brand-300 hover:bg-brand-50/50 hover:text-brand-700">
              <Plus className="size-4 shrink-0" aria-hidden /> <t.icon className="size-4 shrink-0" aria-hidden /> <span className="truncate">{t.label}</span>
            </button>
          ))}
        </div>
      </Panel>

      <Panel title="Sugestões para o varejo" description="Um clique adiciona; depois é só ajustar." icon={Sparkles}>
        <div className="flex flex-wrap gap-2">
          {QUESTION_TEMPLATES.map((t) => {
            const used = usedTemplates.has(t.question)
            return (
              <button key={t.question} type="button" disabled={used}
                onClick={() => add({ ...t, key: newKey(), options: t.options.map((o) => ({ ...o })) })}
                className={cn('inline-flex items-center gap-2 rounded-2xl px-3.5 py-2.5 text-left text-sm font-medium ring-1 transition',
                  used ? 'bg-emerald-50 text-emerald-700 ring-emerald-100' : 'bg-white text-ink ring-line hover:-translate-y-0.5 hover:shadow-card hover:ring-brand-300')}>
                {used ? <Check className="size-4 shrink-0" aria-hidden /> : <Plus className="size-4 shrink-0 text-brand-600" aria-hidden />}
                {t.question}
              </button>
            )
          })}
        </div>
      </Panel>
    </>
  )
}

function QuestionCard({ q, index, total, onChange, onMove, onRemove, onDuplicate }) {
  const choice = q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE'
  const setOption = (i, patch) => onChange({ options: q.options.map((o, j) => (j === i ? { ...o, ...patch } : o)) })
  const changeType = (type) => {
    if (type === q.type) return
    const options = type === 'YES_NO' ? [{ label: 'Sim', score: 10 }, { label: 'Não', score: 0 }]
      : type === 'TEXT' ? []
        : q.type === 'SINGLE_CHOICE' || q.type === 'MULTIPLE_CHOICE' ? q.options : [{ label: '', score: 0 }, { label: '', score: 0 }]
    onChange({ type, options })
  }
  const iconBtn = 'grid size-8 place-items-center rounded-lg text-muted transition hover:bg-canvas hover:text-ink disabled:opacity-30'

  return (
    <li className="animate-pop-in rounded-2xl bg-canvas/70 p-4 ring-1 ring-line/80 sm:p-5">
      <div className="flex items-start gap-3">
        <span className="mt-2 grid size-7 shrink-0 place-items-center rounded-lg bg-navy text-xs font-bold text-white">{index + 1}</span>
        <div className="min-w-0 flex-1 space-y-3">
          <input value={q.question} onChange={(e) => onChange({ question: e.target.value })} className={cn(inputCls, 'font-semibold')}
            placeholder="Escreva a pergunta" aria-label={`Texto da pergunta ${index + 1}`} />
          <div className="flex flex-wrap items-center gap-1.5">
            {QUESTION_TYPES.map((t) => (
              <button key={t.value} type="button" onClick={() => changeType(t.value)} aria-pressed={q.type === t.value}
                className={cn('inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 transition',
                  q.type === t.value ? 'bg-white text-brand-700 ring-brand-300 shadow-sm' : 'text-muted ring-transparent hover:bg-white')}>
                <t.icon className="size-3.5" aria-hidden /> {t.label}
              </button>
            ))}
          </div>

          {q.type !== 'TEXT' ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between px-1 text-[11px] font-bold uppercase tracking-wider text-muted">
                <span>Opções</span><span>Pontos</span>
              </div>
              {q.options.map((o, i) => (
                <div key={i} className="flex items-center gap-2">
                  <input value={o.label} onChange={(e) => setOption(i, { label: e.target.value })} disabled={q.type === 'YES_NO'}
                    className={cn(inputCls, 'py-2')} placeholder={`Opção ${i + 1}`} aria-label={`Opção ${i + 1}`} />
                  <input type="number" min="0" max="100" step="1" value={o.score} onChange={(e) => setOption(i, { score: e.target.value })}
                    className={cn(inputCls, 'w-20 py-2 text-center tabular-nums')} aria-label={`Pontos da opção ${i + 1}`} />
                  {choice && q.options.length > 2 ? (
                    <button type="button" onClick={() => onChange({ options: q.options.filter((_, j) => j !== i) })} className={iconBtn} aria-label={`Remover opção ${i + 1}`}>
                      <X className="size-4" aria-hidden />
                    </button>
                  ) : <span className="w-8" />}
                </div>
              ))}
              {choice && q.options.length < 10 && (
                <button type="button" onClick={() => onChange({ options: [...q.options, { label: '', score: 0 }] })}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-semibold text-brand-700 hover:bg-brand-50">
                  <Plus className="size-4" aria-hidden /> Adicionar opção
                </button>
              )}
            </div>
          ) : (
            <p className="rounded-xl bg-white px-3.5 py-3 text-sm text-muted ring-1 ring-line">O candidato escreve a resposta. Perguntas abertas não somam pontos.</p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-line/80 pt-3">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-ink">
              <input type="checkbox" checked={q.required} onChange={(e) => onChange({ required: e.target.checked })} className="size-4 accent-brand-600" />
              Resposta obrigatória
            </label>
            <div className="flex items-center gap-0.5">
              <button type="button" onClick={() => onMove(-1)} disabled={index === 0} className={iconBtn} aria-label="Mover para cima"><ArrowUp className="size-4" aria-hidden /></button>
              <button type="button" onClick={() => onMove(1)} disabled={index === total - 1} className={iconBtn} aria-label="Mover para baixo"><ArrowDown className="size-4" aria-hidden /></button>
              <button type="button" onClick={onDuplicate} className={iconBtn} aria-label="Duplicar pergunta"><Copy className="size-4" aria-hidden /></button>
              <button type="button" onClick={onRemove} className={cn(iconBtn, 'hover:bg-red-50 hover:text-red-600')} aria-label="Remover pergunta"><Trash2 className="size-4" aria-hidden /></button>
            </div>
          </div>
        </div>
      </div>
    </li>
  )
}

function ReviewStep({ form, questions, company, onEdit }) {
  const lines = (t) => t.split('\n').map((s) => s.replace(/^[-•*]\s*/, '').trim()).filter(Boolean)
  const facts = [
    ['Modalidade', labelOf(LOCATION_TYPES, form.locationType)],
    ['Local', [form.city, form.state].filter(Boolean).join(' – ') || 'Remoto'],
    ['Contrato', labelOf(CONTRACTS, form.contractType)],
    ['Nível', labelOf(LEVELS, form.experienceLevel)],
    ['Salário', salaryText(form)],
    ['Área', form.area || 'Geral'],
    ...(form.contractType === 'FREELANCE' ? [
      ['Duração', form.freelanceDuration || '—'],
      ['Pagamento', labelOf(FREELANCE_PAYMENTS, form.freelancePaymentType) || '—'],
    ] : []),
    ['Inscrições até', form.expiresAt ? new Date(`${form.expiresAt}T12:00`).toLocaleDateString('pt-BR') : 'Sem prazo'],
  ]
  const Block = ({ title, step, children }) => (
    <div className="border-t border-line/70 pt-5 first:border-0 first:pt-0">
      <div className="mb-2 flex items-center justify-between gap-3">
        <h3 className="text-sm font-bold uppercase tracking-wider text-muted">{title}</h3>
        <button type="button" onClick={() => onEdit(step)} className="text-sm font-semibold text-brand-700 hover:underline">Editar</button>
      </div>
      {children}
    </div>
  )
  return (
    <Panel title="Confira antes de publicar" icon={Eye}>
      <div className="space-y-5">
        <div className="flex items-center gap-4 rounded-2xl bg-gradient-to-br from-navy to-brand-800 p-5 text-white">
          <CompanyLogo src={form.isConfidential ? '' : company.logoUrl || undefined} name={company.name} size="md" />
          <div className="min-w-0">
            <p className="font-display text-xl font-bold leading-tight">{form.title}</p>
            <p className="mt-1 text-sm text-white/75">{form.isConfidential ? 'Empresa confidencial' : company.name}</p>
          </div>
        </div>
        <Block title="Resumo" step={1}>
          <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {facts.map(([k, v]) => (
              <div key={k} className="rounded-xl bg-canvas p-3">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="mt-0.5 text-sm font-semibold text-ink [overflow-wrap:anywhere]">{v}</dd>
              </div>
            ))}
          </dl>
        </Block>
        <Block title="Sobre a vaga" step={1}>
          <p className="whitespace-pre-line text-[15px] leading-relaxed text-ink">{form.description}</p>
        </Block>
        {form.responsibilities.trim() && (
          <Block title="Responsabilidades" step={1}>
            <ul className="space-y-1.5">{lines(form.responsibilities).map((l, i) => <li key={i} className="flex gap-2 text-[15px] text-ink"><Check className="mt-1 size-4 shrink-0 text-emerald-600" aria-hidden />{l}</li>)}</ul>
          </Block>
        )}
        <Block title="Requisitos" step={1}>
          <ul className="space-y-1.5">{lines(form.requirements).map((l, i) => <li key={i} className="flex gap-2 text-[15px] text-ink"><Check className="mt-1 size-4 shrink-0 text-brand-600" aria-hidden />{l}</li>)}</ul>
        </Block>
        <Block title={`Triagem · ${questions.length} ${questions.length === 1 ? 'pergunta' : 'perguntas'}`} step={2}>
          {questions.length ? (
            <ol className="space-y-1.5 text-[15px] text-ink">{questions.map((q, i) => <li key={q.key}>{i + 1}. {q.question} <span className="text-xs text-muted">({labelOf(QUESTION_TYPES, q.type)}{q.required ? ', obrigatória' : ''})</span></li>)}</ol>
          ) : <p className="text-sm text-muted">Sem perguntas: todos os candidatos entram sem nota de fit.</p>}
        </Block>
      </div>
    </Panel>
  )
}

// ── Lateral: prévia + qualidade ─────────────────────────────

function PreviewAside({ form, company, questions }) {
  const checks = useMemo(() => [
    { ok: form.title.trim().split(/\s+/).length >= 2, label: 'Título claro, com o nome do cargo' },
    { ok: form.description.trim().length >= 300, label: 'Descrição com 300+ caracteres' },
    { ok: form.requirements.split('\n').filter((l) => l.trim()).length >= 3, label: 'Pelo menos 3 requisitos' },
    { ok: !!(form.salaryMin || form.salaryMax) && !form.hideSalary, label: 'Faixa salarial visível' },
    { ok: questions.length > 0, label: 'Perguntas de triagem' },
  ], [form, questions])
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100)
  const level = score >= 80 ? ['Excelente', 'text-emerald-600'] : score >= 60 ? ['Bom', 'text-brand-600'] : ['Pode melhorar', 'text-amber-600']
  const chips = [labelOf(LOCATION_TYPES, form.locationType), labelOf(CONTRACTS, form.contractType), labelOf(LEVELS, form.experienceLevel)].filter(Boolean)

  return (
    <aside className="space-y-4 xl:sticky xl:top-6 xl:self-start">
      <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-line/70">
        <p className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted">
          {form.isConfidential ? <EyeOff className="size-3.5" aria-hidden /> : <Eye className="size-3.5" aria-hidden />} Prévia no site
        </p>
        <div className="relative overflow-hidden rounded-2xl p-4 ring-1 ring-line">
          <span className="absolute inset-y-0 left-0 w-1 bg-brand-500" aria-hidden />
          <div className="flex items-start gap-3">
            <CompanyLogo src={form.isConfidential ? '' : company?.logoUrl || undefined} name={company?.name} size="sm" />
            <div className="min-w-0">
              <p className="line-clamp-2 font-display text-[17px] font-bold leading-snug text-navy">{form.title || 'Título da vaga'}</p>
              <p className="truncate text-sm text-muted">{form.isConfidential ? 'Empresa confidencial' : company?.name}</p>
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {chips.map((c) => <span key={c} className="rounded-full bg-canvas px-2.5 py-1 text-xs font-semibold text-muted ring-1 ring-line">{c}</span>)}
          </div>
          <div className="mt-3 flex items-center justify-between gap-2 border-t border-line/70 pt-3 text-sm">
            <span className="flex min-w-0 items-center gap-1 text-muted"><MapPin className="size-3.5 shrink-0" aria-hidden /><span className="truncate">{[form.city, form.state].filter(Boolean).join(', ') || (form.locationType === 'REMOTE' ? 'Remoto' : 'Cidade')}</span></span>
            <span className="shrink-0 font-bold text-emerald-700">{salaryText(form)}</span>
          </div>
        </div>
      </div>

      <div className="rounded-3xl bg-white p-5 shadow-card ring-1 ring-line/70">
        <div className="flex items-baseline justify-between">
          <p className="text-xs font-bold uppercase tracking-wider text-muted">Qualidade do anúncio</p>
          <p className={cn('text-sm font-bold', level[1])}>{level[0]}</p>
        </div>
        <ProgressBar value={score} className="mt-3" label="Qualidade do anúncio" />
        <ul className="mt-4 space-y-2.5">
          {checks.map((c) => (
            <li key={c.label} className="flex items-center gap-2.5 text-sm">
              <span className={cn('grid size-5 shrink-0 place-items-center rounded-full transition', c.ok ? 'bg-emerald-500 text-white' : 'bg-canvas ring-1 ring-line')}>
                {c.ok && <Check className="size-3" strokeWidth={3} aria-hidden />}
              </span>
              <span className={c.ok ? 'text-ink' : 'text-muted'}>{c.label}</span>
            </li>
          ))}
        </ul>
      </div>
    </aside>
  )
}

function SuccessScreen({ published, editing, title, pendingApproval, onView, onPoster, onJobs, onCandidates, onAnother }) {
  const heading = editing ? 'Alterações salvas' : published ? 'Vaga publicada!' : 'Rascunho salvo'
  const text = published
    ? `“${title}” já está no ar e aparece na busca de vagas da Easy4RH.`
    : `“${title}” foi salva como rascunho. Publique quando quiser em Minhas vagas.${pendingApproval ? ' A publicação é liberada após a aprovação da sua conta.' : ''}`
  return (
    <div className="relative overflow-hidden rounded-[2rem] bg-white px-6 py-14 text-center shadow-card ring-1 ring-line/70 sm:px-12">
      <Confetti />
      <span className="relative mx-auto grid size-20 animate-pop-in place-items-center rounded-full bg-gradient-to-br from-emerald-400 to-emerald-600 text-white shadow-lg shadow-emerald-500/30">
        <CheckCircle2 className="size-10" aria-hidden />
      </span>
      <h1 className="relative mt-6 font-display text-3xl font-bold text-navy">{heading}</h1>
      <p className="relative mx-auto mt-2 max-w-lg text-muted">{text}</p>
      <div className="relative mt-8 flex flex-wrap justify-center gap-2">
        {published && <Button onClick={onView}><Eye className="size-4" aria-hidden /> Ver no site</Button>}
        {published && onPoster && <Button variant="secondary" onClick={onPoster}><ImageDown className="size-4" aria-hidden /> Gerar cartaz</Button>}
        {editing && published && <Button variant="secondary" onClick={onCandidates}>Ver candidatos</Button>}
        <Button variant="secondary" onClick={onJobs}>Minhas vagas</Button>
        {!editing && <Button variant="ghost" onClick={onAnother}><Plus className="size-4" aria-hidden /> Publicar outra</Button>}
      </div>
    </div>
  )
}

/** Confete leve em CSS (respeita “reduzir movimento” pelo CSS global). */
function Confetti() {
  const colors = ['#2f6fed', '#0fa3a3', '#e27a0e', '#1e9a64', '#8b5cf6', '#f59e0b']
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden>
      {Array.from({ length: 28 }, (_, i) => (
        <span key={i} className="absolute top-0 block h-3 w-1.5 rounded-sm"
          style={{
            left: `${(i * 37) % 100}%`, background: colors[i % colors.length],
            animation: `confetti ${1.6 + (i % 5) * 0.25}s ${(i % 7) * 0.08}s cubic-bezier(.2,.6,.4,1) both`,
            transform: `rotate(${i * 29}deg)`,
          }} />
      ))}
    </div>
  )
}
