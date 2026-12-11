import { useState } from 'react'
import { Briefcase, Check, Copy, FileText, Loader2, Mail, MapPin, MessageCircle, Phone, RotateCcw, Send, UserX } from 'lucide-react'
import Button from '../../../components/ui/Button'
import { cn } from '../../../components/ui/cn'
import Drawer from '../../../components/dashboard/Drawer'
import { LinkedInIcon } from '../../../components/layout/SocialIcons'
import { Avatar, Notice, StatusPill } from '../../../components/dashboard/kit'
import { useToast } from '../../../components/dashboard/feedback'
import { PIPELINE_STAGES, getStageColor, getStageLabel } from '../../../utils/applicationStages'
import { openResume, useRecruiter } from './RecruiterData'
import { normalizeUrl, relativeDays } from './meta'

/** Anel com a % de aderência às perguntas de triagem. */
export function FitRing({ value, size = 56 }) {
  if (value == null) return null
  const r = 22
  const c = 2 * Math.PI * r
  const color = value >= 70 ? '#16a34a' : value >= 40 ? '#d97706' : '#dc2626'
  return (
    <span className="relative inline-grid shrink-0 place-items-center" style={{ width: size, height: size }} title={`Fit ${value}%`}>
      <svg viewBox="0 0 52 52" className="absolute inset-0 -rotate-90" aria-hidden>
        <circle cx="26" cy="26" r={r} fill="none" stroke="#eaf0fb" strokeWidth="5" />
        <circle cx="26" cy="26" r={r} fill="none" stroke={color} strokeWidth="5" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c * (1 - value / 100)} className="transition-[stroke-dashoffset] duration-700" />
      </svg>
      <span className="text-[13px] font-bold tabular-nums" style={{ color }}>{value}%</span>
    </span>
  )
}

const waLink = (phone) => {
  const d = String(phone || '').replace(/\D/g, '')
  if (d.length < 10) return null
  return `https://wa.me/${d.length <= 11 ? `55${d}` : d}`
}

export default function CandidateDrawer({ app, onClose, onSendDocument }) {
  const { applications, moveApplication } = useRecruiter()
  const toast = useToast()
  const [moving, setMoving] = useState(null)
  const [resumeLoading, setResumeLoading] = useState(false)
  // Lê do estado global para refletir a etapa atualizada
  const current = app ? applications.find((a) => a.id === app.id) || app : null
  if (!current) return null

  const others = applications.filter((a) => a.candidateId && a.candidateId === current.candidateId && a.id !== current.id)
  const rejected = current.stage === 'REJECTED'
  const whatsapp = waLink(current.whatsapp || current.phone)

  const move = async (stage) => {
    setMoving(stage)
    try {
      await moveApplication(current.id, stage)
      toast.success(stage === 'REJECTED' ? `${current.name} foi reprovado(a).` : `${current.name} → ${getStageLabel(stage)}`)
    } catch (err) {
      toast.error(err.message || 'Não foi possível mover o candidato.')
    } finally {
      setMoving(null)
    }
  }

  const copy = async (text) => {
    try { await navigator.clipboard.writeText(text); toast.success('Copiado!') } catch { /* sem permissão */ }
  }

  const resume = async () => {
    setResumeLoading(true)
    try { await openResume(current.profileId) } catch (err) { toast.error(err.message) } finally { setResumeLoading(false) }
  }

  return (
    <Drawer
      open
      onClose={onClose}
      header={
        <div className="flex items-center gap-4">
          <Avatar name={current.name} size="lg" />
          <div className="min-w-0">
            <h2 className="truncate font-display text-xl font-bold text-navy">{current.name}</h2>
            {current.headline && <p className="truncate text-sm text-muted">{current.headline}</p>}
            <div className="mt-1.5 flex flex-wrap items-center gap-2">
              <StatusPill color={getStageColor(current.stage)}>{getStageLabel(current.stage)}</StatusPill>
              <span className="text-xs text-muted">Inscrito(a) {relativeDays(current.createdAt)}</span>
            </div>
          </div>
        </div>
      }
      footer={
        <div className="flex flex-wrap gap-2">
          {current.profileId && current.resumeFileName && (
            <Button onClick={resume} disabled={resumeLoading}>
              {resumeLoading ? <Loader2 className="size-4 animate-spin" aria-hidden /> : <FileText className="size-4" aria-hidden />} Ver currículo
            </Button>
          )}
          {onSendDocument && current.candidateId && (
            <Button variant="secondary" onClick={() => onSendDocument(current)}><Send className="size-4" aria-hidden /> Enviar documento</Button>
          )}
          {rejected ? (
            <Button variant="secondary" onClick={() => move('APPLIED')} disabled={!!moving}><RotateCcw className="size-4" aria-hidden /> Reativar</Button>
          ) : (
            <Button variant="secondary" className="text-red-600 hover:text-red-700 hover:ring-red-200 sm:ml-auto" onClick={() => move('REJECTED')} disabled={!!moving}>
              <UserX className="size-4" aria-hidden /> Reprovar
            </Button>
          )}
        </div>
      }
    >
      <div className="space-y-6">
        <section>
          <p className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-muted"><Briefcase className="size-3.5" aria-hidden /> {current.jobTitle}</p>
          <div className="grid grid-cols-5 gap-1.5" role="group" aria-label="Mover para a etapa">
            {PIPELINE_STAGES.map((s, i) => {
              const idx = PIPELINE_STAGES.findIndex((x) => x.key === current.stage)
              const on = s.key === current.stage
              const passed = !rejected && idx > i
              return (
                <button key={s.key} type="button" onClick={() => !on && move(s.key)} disabled={!!moving} aria-pressed={on}
                  className={cn('group flex flex-col items-center gap-1.5 rounded-xl px-1 py-2.5 text-center transition', on ? 'bg-white shadow-card ring-2' : 'hover:bg-canvas')}
                  style={on ? { '--tw-ring-color': s.color } : undefined}>
                  <span className="grid size-7 place-items-center rounded-full text-white transition"
                    style={{ background: on || passed ? s.color : '#dfe5f0' }}>
                    {moving === s.key ? <Loader2 className="size-3.5 animate-spin" aria-hidden /> : passed ? <Check className="size-3.5" aria-hidden /> : <span className="text-[11px] font-bold">{i + 1}</span>}
                  </span>
                  <span className={cn('text-[11px] font-semibold leading-tight', on ? 'text-ink' : 'text-muted')}>{s.label}</span>
                </button>
              )
            })}
          </div>
          {rejected && <Notice tone="error" className="mt-3">Candidato(a) reprovado(a) nesta vaga. Use “Reativar” para trazer de volta.</Notice>}
        </section>

        {current.fit != null && (
          <section className="flex items-center gap-4 rounded-2xl bg-canvas p-4">
            <FitRing value={current.fit} size={64} />
            <div>
              <p className="font-semibold text-ink">Fit com a vaga</p>
              <p className="text-sm text-muted">
                {current.score != null && current.maxScore ? `${current.score} de ${current.maxScore} pontos nas perguntas de triagem.` : 'Calculado pelas respostas da triagem.'}
              </p>
            </div>
          </section>
        )}

        <section>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Contato</h3>
          <ul className="divide-y divide-line/70 rounded-2xl ring-1 ring-line">
            {current.email && (
              <ContactRow icon={Mail} label={current.email} href={`mailto:${current.email}`} onCopy={() => copy(current.email)} />
            )}
            {current.phone && <ContactRow icon={Phone} label={current.phone} href={`tel:${current.phone.replace(/[^\d+]/g, '')}`} onCopy={() => copy(current.phone)} />}
            {whatsapp && <ContactRow icon={MessageCircle} label="Conversar no WhatsApp" href={whatsapp} external />}
            {current.linkedin && <ContactRow icon={LinkedInIcon} label="Perfil no LinkedIn" href={normalizeUrl(current.linkedin)} external />}
            {current.location && <ContactRow icon={MapPin} label={current.location} />}
            {!current.email && !current.phone && !current.location && <li className="p-4 text-sm text-muted">Sem dados de contato no perfil.</li>}
          </ul>
        </section>

        <section>
          <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Respostas da triagem</h3>
          {current.answers.length ? (
            <ol className="space-y-2.5">
              {current.answers.map((ans, i) => (
                <li key={ans.id || i} className="rounded-2xl bg-canvas p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-ink">{ans.question}</p>
                    {ans.hasScore && <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-[11px] font-bold text-brand-700">+{ans.score} pts</span>}
                  </div>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {ans.values.length ? ans.values.map((v, j) => (
                      ans.type === 'TEXT'
                        ? <p key={j} className="whitespace-pre-line text-sm text-muted">{v}</p>
                        : <span key={j} className="rounded-full bg-white px-2.5 py-1 text-xs font-semibold text-ink ring-1 ring-line">{v}</span>
                    )) : <span className="text-sm text-muted">Sem resposta</span>}
                  </div>
                </li>
              ))}
            </ol>
          ) : <p className="text-sm text-muted">Esta vaga não tinha perguntas de triagem.</p>}
        </section>

        {others.length > 0 && (
          <section>
            <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted">Também se candidatou a</h3>
            <ul className="space-y-2">
              {others.map((o) => (
                <li key={o.id} className="flex items-center justify-between gap-3 rounded-xl px-3 py-2.5 ring-1 ring-line">
                  <span className="truncate text-sm font-medium text-ink">{o.jobTitle}</span>
                  <StatusPill color={getStageColor(o.stage)}>{getStageLabel(o.stage)}</StatusPill>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </Drawer>
  )
}

function ContactRow({ icon: Icon, label, href, external, onCopy }) {
  const content = (
    <>
      <Icon className="size-4 shrink-0 text-muted" aria-hidden />
      <span className="min-w-0 flex-1 truncate">{label}</span>
    </>
  )
  return (
    <li className="flex items-center gap-1 pr-2">
      {href ? (
        <a href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}
          className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-sm font-medium text-brand-700 hover:underline">
          {content}
        </a>
      ) : <span className="flex min-w-0 flex-1 items-center gap-3 px-4 py-3 text-sm text-ink">{content}</span>}
      {onCopy && (
        <button type="button" onClick={onCopy} className="grid size-8 shrink-0 place-items-center rounded-lg text-muted hover:bg-canvas hover:text-ink" aria-label={`Copiar ${label}`}>
          <Copy className="size-4" aria-hidden />
        </button>
      )}
    </li>
  )
}
