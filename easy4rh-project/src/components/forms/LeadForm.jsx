import { useState } from 'react'
import { CheckCircle2, Loader2, Send } from 'lucide-react'
import { leadsApi } from '../../services/api'
import { EMPLOYEE_RANGES } from '../../content/site'
import { Button, Checkbox, SelectField, TextField, TextareaField, cn } from '../ui'

const EMPTY = { name: '', email: '', phone: '', company: '', role: '', employeeCount: '', message: '', website: '' }

/**
 * Formulário de contato que vira um Lead no backend.
 *
 * @param source          'CONTACT' | 'EASY_PLUS' | 'TRACKS'
 * @param fields          campos extras: 'phone' | 'company' | 'role' | 'employeeCount' | 'message'
 * @param requiredFields  quais desses extras são obrigatórios
 * @param interestOptions chips de interesse (multi-seleção), enviados em `interest`
 */
export default function LeadForm({
  source,
  fields = ['phone', 'company', 'message'],
  requiredFields = [],
  interestOptions,
  interestLabel = 'Tenho interesse em',
  messageLabel = 'Como podemos ajudar?',
  messagePlaceholder = 'Conte um pouco sobre o seu momento e o que você precisa.',
  submitLabel = 'Enviar mensagem',
  successTitle = 'Mensagem enviada!',
  successText = 'Recebemos o seu contato. A nossa equipe responde em até 2 dias úteis.',
  className,
}) {
  const [form, setForm] = useState(EMPTY)
  const [interests, setInterests] = useState([])
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState('idle') // idle | sending | sent
  const [error, setError] = useState('')

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }))
  const has = (f) => fields.includes(f)
  const req = (f) => requiredFields.includes(f)
  const toggleInterest = (opt) =>
    setInterests((list) => (list.includes(opt) ? list.filter((o) => o !== opt) : [...list, opt]))

  const submit = async (e) => {
    e.preventDefault()
    setError('')
    if (!consent) {
      setError('Para enviar, marque que concorda com o uso dos seus dados.')
      return
    }
    setStatus('sending')
    try {
      const payload = { source, name: form.name, email: form.email, consent: true }
      for (const f of ['phone', 'company', 'role', 'employeeCount', 'message']) {
        if (has(f) && form[f].trim()) payload[f] = form[f].trim()
      }
      if (interests.length) payload.interest = interests.join(', ')
      if (form.website) payload.website = form.website
      await leadsApi.create(payload)
      setStatus('sent')
    } catch (err) {
      setError(err.message || 'Não foi possível enviar agora. Tente de novo ou fale pelo WhatsApp.')
      setStatus('idle')
    }
  }

  if (status === 'sent') {
    return (
      <div className={cn('flex flex-col items-center rounded-3xl bg-white p-10 text-center shadow-card ring-1 ring-line', className)} role="status">
        <CheckCircle2 className="size-12 text-emerald-500" aria-hidden />
        <h3 className="mt-4 font-display text-2xl font-bold text-navy">{successTitle}</h3>
        <p className="mt-2 max-w-sm text-muted">{successText}</p>
        <Button variant="secondary" className="mt-6" onClick={() => { setForm(EMPTY); setInterests([]); setConsent(false); setStatus('idle') }}>
          Enviar outra mensagem
        </Button>
      </div>
    )
  }

  return (
    <form onSubmit={submit} noValidate={false} className={cn('rounded-3xl bg-white p-6 shadow-card ring-1 ring-line sm:p-8', className)}>
      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Nome" required autoComplete="name" value={form.name} onChange={set('name')} maxLength={120} />
        <TextField label="E-mail" type="email" required autoComplete="email" value={form.email} onChange={set('email')} maxLength={160} />
        {has('phone') && (
          <TextField label="Telefone / WhatsApp" type="tel" required={req('phone')} autoComplete="tel" value={form.phone} onChange={set('phone')} maxLength={40} />
        )}
        {has('company') && (
          <TextField label="Empresa" required={req('company')} autoComplete="organization" value={form.company} onChange={set('company')} maxLength={160} />
        )}
        {has('role') && (
          <TextField label="Cargo" required={req('role')} autoComplete="organization-title" value={form.role} onChange={set('role')} maxLength={120} />
        )}
        {has('employeeCount') && (
          <SelectField label="Nº de colaboradores" required={req('employeeCount')} options={EMPLOYEE_RANGES} value={form.employeeCount} onChange={set('employeeCount')} />
        )}
      </div>

      {interestOptions?.length > 0 && (
        <fieldset className="mt-6">
          <legend className="text-sm font-semibold text-ink">{interestLabel} <span className="font-normal text-muted">(opcional)</span></legend>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {interestOptions.map((opt) => {
              const on = interests.includes(opt)
              return (
                <button key={opt} type="button" aria-pressed={on} onClick={() => toggleInterest(opt)}
                  className={cn(
                    'rounded-full px-3.5 py-2 text-sm font-medium ring-1 transition-colors',
                    on ? 'bg-brand-600 text-white ring-brand-600' : 'bg-white text-ink ring-line hover:ring-brand-300',
                  )}>
                  {opt}
                </button>
              )
            })}
          </div>
        </fieldset>
      )}

      {has('message') && (
        <TextareaField className="mt-6" label={messageLabel} required={req('message')} placeholder={messagePlaceholder} value={form.message} onChange={set('message')} maxLength={4000} />
      )}

      {/* Campo-isca para bots: invisível para pessoas */}
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>Site <input tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} /></label>
      </div>

      <Checkbox
        className="mt-6"
        checked={consent}
        onChange={(e) => setConsent(e.target.checked)}
        label="Concordo que a Easy4RH use estes dados apenas para responder a este contato."
      />

      {error && <p className="mt-4 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">{error}</p>}

      <Button type="submit" size="lg" className="mt-6 w-full sm:w-auto" disabled={status === 'sending'}>
        {status === 'sending' ? <Loader2 className="size-5 animate-spin" aria-hidden /> : <Send className="size-4" aria-hidden />}
        {status === 'sending' ? 'Enviando…' : submitLabel}
      </Button>
    </form>
  )
}
