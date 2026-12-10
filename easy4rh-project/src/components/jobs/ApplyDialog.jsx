import { useEffect, useState } from 'react'
import {
  ArrowLeft, ArrowRight, Check, FileText, Upload, Loader2, AlertCircle, Pencil, Send, X,
} from 'lucide-react'
import { useJobs } from '../../context/JobsContext'
import { jobQuestionsApi, profileApi } from '../../services/api'
import { Button, Dialog, cn } from '../ui'
import { companyName } from './jobMeta'

const API = import.meta.env.VITE_API_URL || 'http://localhost:3000'
const MAX_PDF = 5 * 1024 * 1024
const listOf = (data) => (Array.isArray(data) ? data : data?.data || data?.questions || [])

/** Envia o PDF do currículo com barra de progresso (fetch não informa progresso de upload). */
function uploadResume(file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    const fd = new FormData()
    fd.append('file', file)
    xhr.upload.onprogress = (e) => { if (e.lengthComputable) onProgress(Math.round((e.loaded / e.total) * 100)) }
    xhr.onload = () => {
      let body = {}
      try { body = JSON.parse(xhr.responseText || '{}') } catch { /* resposta vazia */ }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body)
      else reject(new Error(body.message || `Erro ${xhr.status} ao enviar o currículo`))
    }
    xhr.onerror = () => reject(new Error('Falha de conexão ao enviar o currículo'))
    xhr.open('POST', `${API}/candidate-profiles/me/resume`)
    xhr.setRequestHeader('Authorization', `Bearer ${localStorage.getItem('access_token')}`)
    xhr.send(fd)
  })
}

const isAnswered = (q, a) => {
  if (!a) return false
  if (q.type === 'TEXT') return !!a.textAnswer?.trim()
  if (q.type === 'MULTIPLE_CHOICE') return (a.optionIds || []).length > 0
  return !!a.optionId
}

function answerText(q, a) {
  if (!isAnswered(q, a)) return 'Não respondida'
  if (q.type === 'TEXT') return a.textAnswer.trim()
  if (q.type === 'MULTIPLE_CHOICE') return a.optionIds.map((id) => q.options?.find((o) => o.id === id)?.label).filter(Boolean).join(', ')
  return q.options?.find((o) => o.id === a.optionId)?.label || 'Selecionada'
}

/**
 * Candidatura em etapas: carta → currículo → perguntas da empresa (se houver) → revisão.
 * Chama `onDone({ duplicate })` quando a candidatura é registrada.
 */
export default function ApplyDialog({ job, open, onClose, onDone }) {
  const { applyToJob } = useJobs()
  const [step, setStep] = useState(0)
  const [coverLetter, setCoverLetter] = useState('')
  const [questions, setQuestions] = useState(null) // null = carregando
  const [answers, setAnswers] = useState({})
  const [resume, setResume] = useState(null) // null = carregando; { fileName }
  const [replacing, setReplacing] = useState(false)
  const [file, setFile] = useState(null)
  const [progress, setProgress] = useState(0)
  const [uploading, setUploading] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  // Reinicia e carrega perguntas + currículo salvo a cada abertura
  useEffect(() => {
    if (!open) return
    let alive = true
    setStep(0); setCoverLetter(''); setAnswers({}); setError('')
    setReplacing(false); setFile(null); setProgress(0)
    setQuestions(null); setResume(null)
    jobQuestionsApi.list(job.id)
      .then((d) => alive && setQuestions(listOf(d)))
      .catch(() => alive && setQuestions([]))
    profileApi.get()
      .then((p) => alive && setResume({ fileName: p?.resumeFileName || null }))
      .catch(() => alive && setResume({ fileName: null }))
    return () => { alive = false }
  }, [open, job.id])

  const hasQuestions = (questions?.length || 0) > 0
  const steps = ['Apresentação', 'Currículo', ...(hasQuestions ? ['Perguntas'] : []), 'Revisão']
  const last = steps.length - 1
  const current = steps[step]
  const requiredOk = (questions || []).filter((q) => q.required !== false).every((q) => isAnswered(q, answers[q.id]))
  const go = (n) => { setError(''); setStep(n) }

  const pickFile = (f) => {
    setError('')
    if (!f) return
    if (f.type !== 'application/pdf' && !f.name.toLowerCase().endsWith('.pdf')) return setError('Envie o currículo em PDF.')
    if (f.size > MAX_PDF) return setError('O arquivo passa de 5 MB. Tente um PDF menor.')
    setFile(f)
  }

  const continueFromResume = async () => {
    if (file) {
      setUploading(true); setProgress(0); setError('')
      try {
        const res = await uploadResume(file, setProgress)
        setResume({ fileName: res.fileName || file.name })
        setFile(null); setReplacing(false)
      } catch (err) {
        setError(err.message)
        return
      } finally {
        setUploading(false)
      }
    }
    go(step + 1)
  }

  const submit = async () => {
    setSubmitting(true); setError('')
    const payload = {}
    if (coverLetter.trim()) payload.coverLetter = coverLetter.trim()
    if (hasQuestions) {
      payload.answers = questions.flatMap((q) => {
        const a = answers[q.id]
        if (!isAnswered(q, a)) return []
        if (q.type === 'TEXT') return [{ questionId: q.id, textAnswer: a.textAnswer.trim() }]
        if (q.type === 'MULTIPLE_CHOICE') return a.optionIds.map((optionId) => ({ questionId: q.id, optionId }))
        return [{ questionId: q.id, optionId: a.optionId }]
      })
    }
    try {
      const r = await applyToJob(job.id, payload)
      if (r.success || r.isDuplicate) onDone({ duplicate: !r.success })
      else setError(r.message || 'Não foi possível enviar a candidatura.')
    } catch (err) {
      setError(err.message || 'Não foi possível enviar a candidatura.')
    } finally {
      setSubmitting(false)
    }
  }

  const busy = uploading || submitting
  const showUpload = resume && (!resume.fileName || replacing)

  const footer = (
    <div className="flex items-center justify-between gap-3">
      {step === 0 ? (
        <Button variant="secondary" onClick={onClose}>Cancelar</Button>
      ) : (
        <Button variant="secondary" onClick={() => go(step - 1)} disabled={busy}><ArrowLeft className="size-4" aria-hidden /> Voltar</Button>
      )}

      {current === 'Apresentação' && (
        <Button onClick={() => go(1)}>Continuar <ArrowRight className="size-4" aria-hidden /></Button>
      )}
      {current === 'Currículo' && (
        <Button onClick={continueFromResume} disabled={busy || resume === null || questions === null || (replacing && !file)}>
          {(uploading || questions === null) && <Loader2 className="size-4 animate-spin" aria-hidden />}
          {uploading ? `Enviando ${progress}%` : file ? 'Enviar e continuar' : 'Continuar'}
          {!uploading && questions !== null && <ArrowRight className="size-4" aria-hidden />}
        </Button>
      )}
      {current === 'Perguntas' && (
        <Button onClick={() => go(step + 1)} disabled={!requiredOk}>Revisar <ArrowRight className="size-4" aria-hidden /></Button>
      )}
      {current === 'Revisão' && (
        <Button onClick={submit} disabled={submitting}>
          {submitting ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
          {submitting ? 'Enviando…' : 'Enviar candidatura'}
        </Button>
      )}
    </div>
  )

  return (
    <Dialog
      open={open}
      onClose={busy ? undefined : onClose}
      dismissible={!busy}
      title="Candidatar-se"
      description={`${job.title} · ${companyName(job)}`}
      size="lg"
      footer={footer}
    >
      {/* Progresso */}
      <ol className="mb-7 mt-3 flex items-center gap-2" aria-label="Etapas da candidatura">
        {steps.map((label, i) => {
          const done = i < step
          const active = i === step
          return (
            <li key={label} className="flex min-w-0 flex-1 items-center gap-2" aria-current={active ? 'step' : undefined}>
              <span className={cn(
                'grid size-7 shrink-0 place-items-center rounded-full text-xs font-bold transition-all duration-300',
                done && 'bg-emerald-500 text-white',
                active && 'bg-brand-600 text-white ring-4 ring-brand-100',
                !done && !active && 'bg-soft text-muted',
              )}>
                {done ? <Check className="size-3.5" aria-hidden /> : i + 1}
              </span>
              <span className={cn('hidden truncate text-sm font-medium sm:block', active ? 'text-ink' : 'text-muted')}>{label}</span>
              {i < last && <span className={cn('h-0.5 flex-1 rounded-full transition-colors duration-500', done ? 'bg-emerald-400' : 'bg-line')} aria-hidden />}
            </li>
          )
        })}
      </ol>

      {error && (
        <div role="alert" className="mb-5 flex animate-pop-in items-start gap-2.5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700 ring-1 ring-inset ring-red-100">
          <AlertCircle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
        </div>
      )}

      <div key={current} className="animate-fade-up">
        {current === 'Apresentação' && (
          <div>
            <h3 className="font-display text-lg font-bold text-navy">Por que você combina com esta vaga?</h3>
            <p className="mt-1 text-sm text-muted">Opcional, mas ajuda a empresa a conhecer você. Fale da sua experiência e do que te atrai na vaga.</p>
            <textarea
              data-autofocus
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
              rows={7}
              maxLength={3000}
              placeholder="Ex.: Trabalho há 3 anos com atendimento em loja de moda e gosto de bater metas em equipe…"
              className="mt-4 block w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-[15px] text-ink placeholder:text-muted/60 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
            <p className="mt-1.5 text-right text-xs text-muted tabular-nums">{coverLetter.length}/3000</p>
          </div>
        )}

        {current === 'Currículo' && (
          <div>
            <h3 className="font-display text-lg font-bold text-navy">Seu currículo</h3>
            <p className="mt-1 text-sm text-muted">Opcional. Em PDF, até 5 MB. Fica salvo no seu perfil para as próximas candidaturas.</p>

            {resume === null && <div className="skeleton mt-5 h-20 rounded-2xl" />}

            {resume?.fileName && !replacing && (
              <div className="mt-5 flex items-center gap-4 rounded-2xl bg-emerald-50 p-4 ring-1 ring-inset ring-emerald-100">
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-emerald-600 shadow-sm"><FileText className="size-6" aria-hidden /></span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-emerald-800">Currículo salvo no perfil</p>
                  <p className="truncate text-sm text-emerald-700/80">{resume.fileName}</p>
                </div>
                <Button size="sm" variant="secondary" onClick={() => setReplacing(true)}>Trocar</Button>
              </div>
            )}

            {showUpload && (
              <div className="mt-5">
                {file ? (
                  <div className="flex items-center gap-4 rounded-2xl bg-brand-50 p-4 ring-1 ring-inset ring-brand-100">
                    <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-white text-brand-600 shadow-sm"><FileText className="size-6" aria-hidden /></span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold text-brand-800">{file.name}</p>
                      <p className="text-xs text-brand-700/80">{(file.size / 1024 / 1024).toFixed(1).replace('.', ',')} MB</p>
                      {uploading && (
                        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white">
                          <div className="h-full rounded-full bg-brand-600 transition-all" style={{ width: `${progress}%` }} />
                        </div>
                      )}
                    </div>
                    {!uploading && (
                      <button type="button" onClick={() => setFile(null)} className="grid size-9 place-items-center rounded-full text-brand-700 hover:bg-white" aria-label="Remover arquivo">
                        <X className="size-4" aria-hidden />
                      </button>
                    )}
                  </div>
                ) : (
                  <label
                    className="group flex cursor-pointer flex-col items-center rounded-2xl border-2 border-dashed border-line bg-canvas px-6 py-9 text-center transition-colors hover:border-brand-300 hover:bg-brand-50/50"
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => { e.preventDefault(); pickFile(e.dataTransfer.files?.[0]) }}
                  >
                    <span className="grid size-12 place-items-center rounded-full bg-white text-brand-600 shadow-sm transition-transform group-hover:-translate-y-0.5">
                      <Upload className="size-5" aria-hidden />
                    </span>
                    <span className="mt-3 font-semibold text-ink">Clique ou arraste o PDF aqui</span>
                    <span className="text-sm text-muted">Somente PDF · até 5 MB</span>
                    <input type="file" accept="application/pdf,.pdf" className="sr-only" onChange={(e) => { pickFile(e.target.files?.[0]); e.target.value = '' }} />
                  </label>
                )}
                {replacing && !uploading && (
                  <button type="button" onClick={() => { setReplacing(false); setFile(null); setError('') }} className="mt-3 text-sm font-semibold text-muted hover:text-ink">
                    Manter o currículo atual
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {current === 'Perguntas' && (
          <div>
            <h3 className="font-display text-lg font-bold text-navy">Perguntas da empresa</h3>
            <p className="mt-1 text-sm text-muted">Itens com * são obrigatórios.</p>
            <div className="mt-5 space-y-4">
              {questions.map((q, i) => (
                <Question key={q.id} index={i} q={q} value={answers[q.id]} onChange={(v) => setAnswers((p) => ({ ...p, [q.id]: v }))} />
              ))}
            </div>
          </div>
        )}

        {current === 'Revisão' && (
          <div className="space-y-3">
            <h3 className="font-display text-lg font-bold text-navy">Confira antes de enviar</h3>
            <ReviewBlock title="Apresentação" onEdit={() => go(0)}>
              {coverLetter.trim() ? <p className="whitespace-pre-wrap">{coverLetter.trim()}</p> : <p className="text-muted">Sem carta de apresentação.</p>}
            </ReviewBlock>
            <ReviewBlock title="Currículo" onEdit={() => go(1)}>
              {resume?.fileName
                ? <p className="flex items-center gap-2 font-medium text-emerald-700"><FileText className="size-4" aria-hidden />{resume.fileName}</p>
                : <p className="text-muted">Nenhum currículo anexado.</p>}
            </ReviewBlock>
            {hasQuestions && (
              <ReviewBlock title="Respostas" onEdit={() => go(2)}>
                <dl className="space-y-3">
                  {questions.map((q, i) => (
                    <div key={q.id}>
                      <dt className="font-medium text-ink">{i + 1}. {q.question}</dt>
                      <dd className={cn('mt-0.5', isAnswered(q, answers[q.id]) ? 'text-muted' : 'text-muted/60 italic')}>{answerText(q, answers[q.id])}</dd>
                    </div>
                  ))}
                </dl>
              </ReviewBlock>
            )}
          </div>
        )}
      </div>
    </Dialog>
  )
}

function ReviewBlock({ title, onEdit, children }) {
  return (
    <section className="rounded-2xl bg-canvas p-4 text-sm ring-1 ring-inset ring-line/70">
      <div className="mb-2 flex items-center justify-between">
        <h4 className="text-xs font-bold uppercase tracking-[0.14em] text-muted">{title}</h4>
        <button type="button" onClick={onEdit} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-700 hover:underline">
          <Pencil className="size-3" aria-hidden /> Editar
        </button>
      </div>
      <div className="text-ink">{children}</div>
    </section>
  )
}

function OptionCard({ type, checked, onChange, name, children }) {
  return (
    <label className={cn(
      'flex cursor-pointer items-center gap-3 rounded-xl px-4 py-3 text-sm ring-1 ring-inset transition-all',
      checked ? 'bg-brand-50 font-semibold text-brand-800 ring-2 ring-brand-500' : 'bg-white text-ink ring-line hover:ring-brand-200',
    )}>
      <input type={type} name={name} checked={checked} onChange={onChange} className="size-4 shrink-0 accent-brand-600" />
      {children}
    </label>
  )
}

function Question({ q, index, value, onChange }) {
  const required = q.required !== false
  return (
    <fieldset className="rounded-2xl bg-canvas p-4 ring-1 ring-inset ring-line/70 sm:p-5">
      <legend className="sr-only">Pergunta {index + 1}</legend>
      <p className="font-semibold text-ink">
        <span className="mr-1.5 text-muted tabular-nums">{index + 1}.</span>{q.question}
        {required && <span className="ml-1 text-red-500" aria-label="obrigatória">*</span>}
      </p>
      <div className="mt-3">
        {q.type === 'TEXT' && (
          <textarea
            rows={3}
            value={value?.textAnswer || ''}
            onChange={(e) => onChange({ textAnswer: e.target.value })}
            placeholder="Sua resposta"
            className="block w-full resize-y rounded-xl border border-line bg-white px-4 py-2.5 text-[15px] focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
          />
        )}
        {q.type === 'YES_NO' && (
          <div className="grid grid-cols-2 gap-2">
            {(q.options || []).map((o) => (
              <button
                key={o.id}
                type="button"
                aria-pressed={value?.optionId === o.id}
                onClick={() => onChange({ optionId: o.id })}
                className={cn(
                  'rounded-xl py-3 text-sm font-semibold ring-1 ring-inset transition-all',
                  value?.optionId === o.id ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink ring-line hover:ring-brand-300',
                )}
              >
                {o.label}
              </button>
            ))}
          </div>
        )}
        {q.type === 'SINGLE_CHOICE' && (
          <div className="grid gap-2">
            {(q.options || []).map((o) => (
              <OptionCard key={o.id} type="radio" name={`q-${q.id}`} checked={value?.optionId === o.id} onChange={() => onChange({ optionId: o.id })}>
                {o.label}
              </OptionCard>
            ))}
          </div>
        )}
        {q.type === 'MULTIPLE_CHOICE' && (
          <div className="grid gap-2">
            {(q.options || []).map((o) => {
              const sel = value?.optionIds || []
              const on = sel.includes(o.id)
              return (
                <OptionCard key={o.id} type="checkbox" checked={on} onChange={() => onChange({ optionIds: on ? sel.filter((x) => x !== o.id) : [...sel, o.id] })}>
                  {o.label}
                </OptionCard>
              )
            })}
            <p className="text-xs text-muted">Pode marcar mais de uma.</p>
          </div>
        )}
      </div>
    </fieldset>
  )
}
