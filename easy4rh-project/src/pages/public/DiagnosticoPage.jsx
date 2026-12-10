import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, ArrowRight, Loader2, Printer, RotateCcw, Save } from 'lucide-react'
import { leadsApi } from '../../services/api'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import {
  DIAG_PILLARS, SCALE_LABELS, TOTAL_QUESTIONS, bandFor, formatScore, pillarScore, tierFor,
} from '../../content/diagnostico'
import { EMPLOYEE_RANGES } from '../../content/site'
import { Button, Checkbox, Container, SelectField, TextField, TextareaField, cn } from '../../components/ui'
import RadarChart from '../../components/sections/RadarChart'

// ── Estado (salvo no navegador para continuar depois) ─────────────

const STORAGE_KEY = 'easy4rh_diagnostico_v1'
const RESULT_STEP = DIAG_PILLARS.length + 2 // 0 boas-vindas, 1 cadastro, 2..5 pilares, 6 resultado
const emptyAnswers = () => DIAG_PILLARS.map((p) => Array(p.questions.length).fill(null))
const initialState = () => ({
  step: 0,
  consent: false,
  profile: { company: '', segment: '', employeeCount: '', name: '', role: '', email: '', challenge: '' },
  answers: emptyAnswers(),
  lead: null, // { id, token, fingerprint } depois de enviado
  wantsContact: false,
})

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (!saved || !Array.isArray(saved.answers) || saved.answers.length !== DIAG_PILLARS.length) return initialState()
    return { ...initialState(), ...saved }
  } catch {
    return initialState()
  }
}

const isAnswered = (a) => a !== null && a !== undefined
const fingerprintOf = (s) => JSON.stringify([s.profile, s.answers])

// ── Partes da tela ───────────────────────────────────────────────

function ProgressBar({ step }) {
  return (
    <div className="flex gap-1.5" aria-hidden>
      {Array.from({ length: RESULT_STEP + 1 }, (_, i) => {
        const pillar = i >= 2 && i <= 5 ? DIAG_PILLARS[i - 2] : null
        return (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full bg-line transition-colors"
            style={i <= step ? { background: pillar?.color || 'var(--color-brand-500)' } : undefined}
          />
        )
      })}
    </div>
  )
}

function Card({ className, children, style }) {
  return <div className={cn('rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8', className)} style={style}>{children}</div>
}

function Welcome({ consent, onConsent, onStart }) {
  return (
    <Card>
      <h1 className="font-display text-3xl font-bold leading-tight text-navy sm:text-4xl">Descubra onde a sua empresa está nos 4 Ps</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">
        {TOTAL_QUESTIONS} perguntas sobre Pessoas, Processos, Performance e Prevenção. No final, você recebe uma leitura
        inicial com pontos fortes e próximos passos.
      </p>
      <ul className="mt-6 flex flex-wrap gap-2 text-sm">
        {['Quem responde: RH, diretoria ou gestor', `${TOTAL_QUESTIONS} perguntas`, 'Dá para salvar e continuar depois'].map((t) => (
          <li key={t} className="rounded-xl bg-soft px-3 py-1.5 text-ink">{t}</li>
        ))}
      </ul>
      <p className="mt-6 rounded-2xl bg-canvas p-4 text-sm text-muted">
        Este diagnóstico é um levantamento inicial. Não é laudo, auditoria nem certificação.
      </p>
      <Checkbox
        className="mt-6"
        checked={consent}
        onChange={(e) => onConsent(e.target.checked)}
        label="Concordo em informar meus dados para receber a devolutiva. A Easy4RH usará essas informações apenas para este diagnóstico. Só entraremos em contato se você marcar essa opção no final."
      />
      <div className="mt-8 flex justify-end">
        <Button size="lg" disabled={!consent} onClick={onStart}>Começar diagnóstico <ArrowRight className="size-4" aria-hidden /></Button>
      </div>
    </Card>
  )
}

function ProfileStep({ profile, onChange, onBack, onNext, honeypot, onHoneypot }) {
  const [error, setError] = useState('')
  const set = (key) => (e) => onChange({ ...profile, [key]: e.target.value })
  const next = (e) => {
    e.preventDefault()
    const p = Object.fromEntries(Object.entries(profile).map(([k, v]) => [k, v.trim()]))
    if (!p.company || !p.name || !/^\S+@\S+\.\S+$/.test(p.email)) {
      setError('Preencha o nome da empresa, o seu nome e um e-mail válido para continuar.')
      return
    }
    onChange(p)
    onNext()
  }
  return (
    <Card>
      <form onSubmit={next} noValidate>
        <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">Sobre a empresa</h2>
        <p className="mt-2 text-muted">Só o essencial. Usamos para contextualizar a devolutiva.</p>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <TextField className="sm:col-span-2" label="Nome da empresa" required autoComplete="organization" value={profile.company} onChange={set('company')} maxLength={160} />
          <TextField label="Segmento de atuação" value={profile.segment} onChange={set('segment')} maxLength={120} />
          <SelectField label="Quantidade aproximada de colaboradores" options={EMPLOYEE_RANGES} value={profile.employeeCount} onChange={set('employeeCount')} />
          <TextField label="Seu nome" required autoComplete="name" value={profile.name} onChange={set('name')} maxLength={120} />
          <TextField label="Seu cargo ou função" autoComplete="organization-title" value={profile.role} onChange={set('role')} maxLength={120} />
          <TextField className="sm:col-span-2" label="E-mail corporativo" type="email" required autoComplete="email" value={profile.email} onChange={set('email')} maxLength={160} />
          <TextareaField className="sm:col-span-2" label="Principal desafio da empresa neste momento" rows={3} value={profile.challenge} onChange={set('challenge')} maxLength={2000} />
        </div>
        <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
          <label>Site <input tabIndex={-1} autoComplete="off" value={honeypot} onChange={(e) => onHoneypot(e.target.value)} /></label>
        </div>
        {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}
        <div className="mt-8 flex flex-wrap justify-between gap-3">
          <Button variant="secondary" onClick={onBack}><ArrowLeft className="size-4" aria-hidden /> Voltar</Button>
          <Button type="submit">Continuar <ArrowRight className="size-4" aria-hidden /></Button>
        </div>
      </form>
    </Card>
  )
}

function ScaleQuestion({ index, question, value, color, onAnswer }) {
  return (
    <fieldset className="border-t border-line py-6 first:border-t-0 first:pt-2">
      <legend className="sr-only">Pergunta {index + 1}</legend>
      <p className="font-medium text-ink"><span className="mr-2 text-sm font-bold text-muted tabular-nums">{index + 1}.</span>{question}</p>
      <div className="mt-4 grid grid-cols-5 gap-1.5 sm:gap-2">
        {SCALE_LABELS.map((label, i) => {
          const n = i + 1
          const on = value === n
          return (
            <button
              key={n}
              type="button"
              aria-pressed={on}
              aria-label={`${n}: ${label}`}
              onClick={() => onAnswer(n)}
              className={cn(
                'flex flex-col items-center rounded-xl px-1 pb-2 pt-2.5 ring-1 transition-colors',
                on ? 'text-white ring-transparent' : 'bg-canvas text-ink ring-line hover:ring-[color:var(--c)]',
              )}
              style={{ '--c': color, ...(on ? { background: color } : {}) }}
            >
              <span className="text-lg font-bold leading-none">{n}</span>
              <span className={cn('mt-1.5 text-[10px] leading-tight sm:text-[11px]', on ? 'text-white/90' : 'text-muted')}>{label}</span>
            </button>
          )
        })}
      </div>
      <div className="mt-2.5 flex gap-2">
        {[['na', 'Não se aplica'], ['nsi', 'Não sei informar']].map(([v, label]) => (
          <button
            key={v}
            type="button"
            aria-pressed={value === v}
            onClick={() => onAnswer(v)}
            className={cn(
              'rounded-lg border px-3 py-1.5 text-[13px] font-medium transition-colors',
              value === v ? 'border-solid border-muted bg-soft text-ink' : 'border-dashed border-line text-muted hover:text-ink',
            )}
          >
            {label}
          </button>
        ))}
      </div>
    </fieldset>
  )
}

function PillarStep({ pillarIndex, answers, onAnswer, onBack, onNext, submitting }) {
  const pillar = DIAG_PILLARS[pillarIndex]
  const answered = answers.filter(isAnswered).length
  const done = answered === pillar.questions.length
  const isLast = pillarIndex === DIAG_PILLARS.length - 1
  return (
    <Card style={{ '--c': pillar.color }}>
      <p className="text-xs font-bold uppercase tracking-[0.16em] text-muted">Pilar {pillarIndex + 1} de {DIAG_PILLARS.length}</p>
      <h2 className="mt-1 font-display text-3xl font-bold" style={{ color: pillar.color }}>{pillar.name}</h2>
      <p className="mt-1 text-muted">{pillar.sub}. Como essa prática funciona hoje na empresa?</p>
      <p className="mt-3 text-sm font-semibold tabular-nums" style={{ color: pillar.color }} aria-live="polite">
        {answered} de {pillar.questions.length} respondidas
      </p>
      <div className="mt-4">
        {pillar.questions.map((q, j) => (
          <ScaleQuestion key={q} index={j} question={q} value={answers[j]} color={pillar.color} onAnswer={(v) => onAnswer(j, v)} />
        ))}
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
        <Button variant="secondary" onClick={onBack}><ArrowLeft className="size-4" aria-hidden /> Voltar</Button>
        <div className="flex items-center gap-3">
          {!done && <span className="text-sm text-muted">Responda todas para continuar</span>}
          <Button disabled={!done || submitting} onClick={onNext} style={{ background: pillar.color }}>
            {submitting && <Loader2 className="size-4 animate-spin" aria-hidden />}
            {isLast ? 'Ver minha devolutiva' : 'Próximo pilar'}
            {!submitting && <ArrowRight className="size-4" aria-hidden />}
          </Button>
        </div>
      </div>
    </Card>
  )
}

function ScoreBar({ score, color }) {
  const [width, setWidth] = useState(0)
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setWidth(score ? ((score - 1) / 4) * 100 : 0)))
    return () => cancelAnimationFrame(id)
  }, [score])
  return (
    <div className="relative h-5 overflow-hidden rounded-md bg-[linear-gradient(90deg,#f7d4d4_0_25%,#fbe2c4_25%_50%,#f8edb8_50%_75%,#d9efcb_75%_90%,#bfe6d0_90%)]">
      <i className="absolute inset-y-0 left-0 rounded-r-md transition-[width] duration-1000 ease-out" style={{ width: `${width}%`, background: color }} />
    </div>
  )
}

function Result({ state, saveStatus, saveError, onRetrySave, onContact, contactStatus, onReview, onRestart }) {
  const results = useMemo(
    () => DIAG_PILLARS.map((p, i) => ({ pillar: p, score: pillarScore(state.answers[i]) })),
    [state.answers],
  )
  const scored = results.filter((r) => r.score)
  const overall = scored.length ? scored.reduce((s, r) => s + r.score.mean, 0) / scored.length : null
  const top = [...scored].sort((a, b) => b.score.mean - a.score.mean)[0]
  const low = [...scored].sort((a, b) => a.score.mean - b.score.mean)[0]
  const notSure = state.answers.flat().filter((a) => a === 'nsi').length
  const prev = state.answers[3]
  const num = (v) => (typeof v === 'number' ? v : Infinity)
  const suggestCheckup = num(prev[3]) <= 2 || (num(prev[0]) <= 2 && num(prev[3]) <= 3)

  return (
    <Card>
      <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">
        Devolutiva inicial{state.profile.company ? ` de ${state.profile.company}` : ''}
      </h2>

      {!state.lead && saveStatus !== 'saving' && (
        <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-amber-50 p-4 text-sm text-amber-900 ring-1 ring-amber-200 print:hidden" role="alert">
          <span>
            Não conseguimos enviar as suas respostas para a Easy4RH. A devolutiva abaixo continua válida.
            {saveError && <> Motivo: {saveError}</>}
          </span>
          <Button size="sm" variant="secondary" onClick={onRetrySave}>Tentar enviar de novo</Button>
        </div>
      )}

      <div className="mt-6 flex items-center gap-5 rounded-2xl bg-navy p-5 text-white">
        <span className="font-display text-6xl font-bold leading-none">
          {overall ? formatScore(overall) : '–'}<small className="ml-1 text-xl text-white/60">/5</small>
        </span>
        <span>
          <b className="block font-display text-lg">Índice geral dos 4 Ps</b>
          <span className="text-white/80">{overall ? bandFor(overall) : 'Sem respostas em escala'}</span>
        </span>
      </div>

      <RadarChart
        className="mx-auto my-4 w-full max-w-sm"
        values={results.map((r) => r.score?.mean ?? null)}
        labels={DIAG_PILLARS.map((p) => p.name)}
        colors={DIAG_PILLARS.map((p) => p.color)}
        title="Radar com a nota de cada um dos 4 Ps"
      />

      <p className="text-lg text-ink">
        {scored.length
          ? <>O seu ponto mais forte hoje é <b>{top.pillar.name}</b>. A maior oportunidade está em <b>{low.pillar.name}</b>.</>
          : 'Responda ao menos uma pergunta em escala para ver a leitura.'}
      </p>

      <div className="mt-6 space-y-3">
        {results.map(({ pillar, score }) => (
          <div key={pillar.key} className="grid grid-cols-[88px_1fr_40px] items-center gap-3 sm:grid-cols-[110px_1fr_44px]">
            <b className="font-display text-[15px] text-navy">{pillar.name}</b>
            <ScoreBar score={score?.mean} color={pillar.color} />
            <em className="text-right font-display font-bold not-italic">{score ? formatScore(score.mean) : '–'}</em>
          </div>
        ))}
        <div className="grid grid-cols-[88px_1fr_40px] gap-3 text-[11px] text-muted sm:grid-cols-[110px_1fr_44px]">
          <span /><div className="flex justify-between">{[1, 2, 3, 4, 5].map((n) => <span key={n}>{n}</span>)}</div><span />
        </div>
      </div>

      <div className="mt-8 space-y-6">
        {results.filter((r) => r.score).map(({ pillar, score }) => {
          const tier = tierFor(score.mean)
          return (
            <section key={pillar.key} className="border-l-4 pl-5" style={{ borderColor: pillar.color }}>
              <h3 className="font-display text-xl font-bold text-navy">{pillar.name}: {formatScore(score.mean)}</h3>
              <p className="text-sm text-muted">{bandFor(score.mean)} · {score.count} de {pillar.questions.length} respostas consideradas</p>
              <p className="mt-2 text-ink">{pillar.tips[tier]}</p>
              <div className="mt-3 rounded-2xl bg-soft p-4">
                <h4 className="font-display text-[15px] font-bold" style={{ color: pillar.color }}>A Easy4RH pode ajudar com:</h4>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[15px] text-ink">
                  {pillar.help[tier].map((h) => <li key={h}>{h}</li>)}
                </ul>
              </div>
            </section>
          )
        })}
      </div>

      <div className="mt-8 space-y-3 text-sm">
        {notSure > 0 && (
          <p className="rounded-2xl bg-canvas p-4 text-ink">
            Você marcou “Não sei informar” em {notSure} {notSure > 1 ? 'perguntas' : 'pergunta'}. Essas respostas ficam fora da nota,
            e a falta da informação já é um ponto a investigar.
          </p>
        )}
        {suggestCheckup && (
          <p className="rounded-2xl bg-canvas p-4 text-ink">
            <b>Próximo passo sugerido:</b> o Check-up de Prevenção e NR-01 aprofunda os riscos psicossociais e indica quando buscar apoio técnico especializado.
          </p>
        )}
        <p className="rounded-2xl bg-canvas p-4 text-muted">
          A nota é um sinalizador para orientar conversas e prioridades, não uma medida absoluta de qualidade. Este diagnóstico é um
          levantamento inicial e não substitui laudo, auditoria ou avaliação técnica.
        </p>
      </div>

      <div className="mt-8 rounded-2xl p-5 ring-1 ring-brand-200 print:hidden">
        <Checkbox
          checked={state.wantsContact}
          disabled={!state.lead || contactStatus === 'saving'}
          onChange={(e) => onContact(e.target.checked)}
          label="Quero conversar com a Easy4RH sobre este resultado. Podem entrar em contato pelo e-mail informado."
        />
        <p className="mt-2 pl-8 text-xs text-muted" aria-live="polite">
          {contactStatus === 'saving' && 'Salvando…'}
          {contactStatus === 'saved' && (state.wantsContact ? 'Pronto! Vamos entrar em contato em até 2 dias úteis.' : 'Pedido de contato cancelado.')}
          {contactStatus === 'error' && 'Não foi possível salvar agora. Tente de novo em instantes.'}
          {!state.lead && 'Disponível depois que as respostas forem enviadas.'}
        </p>
      </div>

      <div className="mt-8 flex flex-wrap gap-3 print:hidden">
        <Button variant="secondary" onClick={onReview}><ArrowLeft className="size-4" aria-hidden /> Revisar respostas</Button>
        <Button variant="secondary" onClick={() => window.print()}><Printer className="size-4" aria-hidden /> Imprimir ou salvar PDF</Button>
        <Button variant="ghost" onClick={onRestart}><RotateCcw className="size-4" aria-hidden /> Começar de novo</Button>
      </div>
    </Card>
  )
}

// ── Página ───────────────────────────────────────────────────────

export default function DiagnosticoPage() {
  useDocumentTitle('Diagnóstico rápido dos 4 Ps')
  const [state, setState] = useState(loadState)
  const [honeypot, setHoneypot] = useState('')
  const [saveStatus, setSaveStatus] = useState('idle') // idle | saving | saved | error
  const [saveError, setSaveError] = useState('')
  const [contactStatus, setContactStatus] = useState('idle')
  const topRef = useRef(null)

  useEffect(() => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* navegador sem storage */ }
  }, [state])

  const update = (patch) => setState((s) => ({ ...s, ...patch }))
  const goTo = (step) => {
    update({ step })
    topRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  const submit = async () => {
    // Já enviado com estas mesmas respostas: não duplica
    const fingerprint = fingerprintOf(state)
    if (state.lead?.fingerprint === fingerprint) return true
    // Respostas mudaram depois de um envio: o lead antigo não vale mais para esta devolutiva
    // (sem isso, uma falha aqui ficaria escondida e o pedido de contato iria para o lead antigo)
    if (state.lead) update({ lead: null, wantsContact: false })
    setSaveStatus('saving')
    setSaveError('')
    try {
      const p = state.profile
      const payload = {
        company: p.company, name: p.name, email: p.email, consent: true, answers: state.answers,
        ...(p.segment && { segment: p.segment }),
        ...(p.employeeCount && { employeeCount: p.employeeCount }),
        ...(p.role && { role: p.role }),
        ...(p.challenge && { challenge: p.challenge }),
        ...(honeypot && { website: honeypot }),
      }
      const res = await leadsApi.createDiagnostic(payload)
      update({ lead: { id: res.id, token: res.token, fingerprint }, wantsContact: false })
      setSaveStatus('saved')
      return true
    } catch (err) {
      setSaveError(err?.message || '')
      setSaveStatus('error')
      return false
    }
  }

  const finish = async () => {
    await submit() // mesmo se falhar, mostra a devolutiva (com aviso)
    goTo(RESULT_STEP)
  }

  const setContact = async (wants) => {
    if (!state.lead) return
    update({ wantsContact: wants })
    setContactStatus('saving')
    try {
      await leadsApi.requestContact(state.lead.id, state.lead.token, wants)
      setContactStatus('saved')
    } catch {
      update({ wantsContact: !wants })
      setContactStatus('error')
    }
  }

  const restart = () => {
    if (!window.confirm('Apagar as respostas deste navegador e começar de novo?')) return
    try { localStorage.removeItem(STORAGE_KEY) } catch { /* ignore */ }
    setState(initialState())
    setSaveStatus('idle')
    setContactStatus('idle')
    topRef.current?.scrollIntoView({ block: 'start' })
  }

  const { step } = state
  return (
    <div className="bg-canvas">
      <Container className="max-w-3xl py-10 sm:py-14">
        <div ref={topRef} className="scroll-mt-24">
          <div className="mb-3 flex items-center justify-between text-sm print:hidden">
            <p className="font-semibold text-navy">Diagnóstico rápido dos 4 Ps</p>
            {step > 0 && step < RESULT_STEP && (
              <p className="inline-flex items-center gap-1.5 text-muted"><Save className="size-4" aria-hidden /> Progresso salvo neste navegador</p>
            )}
          </div>
          <div className="mb-6 print:hidden"><ProgressBar step={step} /></div>
        </div>

        <div key={step} className="animate-fade-up">
          {step === 0 && (
            <Welcome consent={state.consent} onConsent={(consent) => update({ consent })} onStart={() => goTo(1)} />
          )}
          {step === 1 && (
            <ProfileStep
              profile={state.profile}
              onChange={(profile) => update({ profile })}
              onBack={() => goTo(0)}
              onNext={() => goTo(2)}
              honeypot={honeypot}
              onHoneypot={setHoneypot}
            />
          )}
          {step >= 2 && step < RESULT_STEP && (
            <PillarStep
              pillarIndex={step - 2}
              answers={state.answers[step - 2]}
              submitting={saveStatus === 'saving'}
              onAnswer={(j, v) => setState((s) => {
                const answers = s.answers.map((row) => [...row])
                answers[step - 2][j] = v
                return { ...s, answers }
              })}
              onBack={() => goTo(step - 1)}
              onNext={() => (step - 2 === DIAG_PILLARS.length - 1 ? finish() : goTo(step + 1))}
            />
          )}
          {step === RESULT_STEP && (
            <Result
              state={state}
              saveStatus={saveStatus}
              saveError={saveError}
              onRetrySave={submit}
              onContact={setContact}
              contactStatus={contactStatus}
              onReview={() => goTo(2)}
              onRestart={restart}
            />
          )}
        </div>
      </Container>
    </div>
  )
}
