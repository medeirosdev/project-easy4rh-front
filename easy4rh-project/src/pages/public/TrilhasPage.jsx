import { useId, useState } from 'react'
import { ArrowRight, Check, ChevronDown, Film, FileText, MessagesSquare } from 'lucide-react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { TRILHAS, TRILHA_FAQ, TRILHA_FORMATS, TRILHA_STEPS } from '../../content/trilhas'
import { Accordion, Badge, Button, Container, Section, SectionHeading, cn } from '../../components/ui'
import LeadForm from '../../components/forms/LeadForm'
import Steps from '../../components/sections/Steps'

const FORMAT_ICONS = [Film, FileText, MessagesSquare]
const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, white)`

function ModuleList({ modules, accent }) {
  const [open, setOpen] = useState(false)
  const id = useId()
  if (!modules.length) return null
  return (
    <div className="mt-6 border-t border-line pt-4">
      <button type="button" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-2 text-sm font-semibold text-brand-700 hover:text-brand-800">
        {open ? 'Esconder conteúdo' : `Ver conteúdo da formação (${modules.length} ${modules.length > 12 ? 'capítulos' : 'módulos'})`}
        <ChevronDown className={cn('size-4 transition-transform', open && 'rotate-180')} aria-hidden />
      </button>
      <ol id={id} hidden={!open} className="mt-4 grid gap-2 md:grid-cols-2">
        {modules.map(([title, text], i) => (
          <li key={title} className="flex gap-3 rounded-xl bg-canvas p-3">
            <span className="font-display text-sm font-bold tabular-nums" style={{ color: accent }}>{String(i + 1).padStart(2, '0')}</span>
            <span>
              <span className="block text-sm font-semibold text-ink">{title}</span>
              <span className="block text-[13px] text-muted">{text}</span>
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}

function TrilhaCard({ trilha, reverse }) {
  const { slug, name, kicker, icon: Icon, accent, cover, description, facts, format, skills, modules } = trilha
  return (
    <article id={slug} className="scroll-mt-28 overflow-hidden rounded-[2rem] bg-white ring-1 ring-line">
      <div className={cn('grid lg:grid-cols-[0.8fr_1.4fr]', reverse && 'lg:grid-cols-[1.4fr_0.8fr]')}>
        <div className={cn('relative flex min-h-64 items-center justify-center p-8', reverse && 'lg:order-2')} style={{ background: tint(accent, 10) }}>
          {cover ? (
            <img src={cover} alt={`Capa: ${name}`} className="w-full max-w-[220px] rotate-[-3deg] rounded-xl shadow-lift" loading="lazy" />
          ) : (
            <div className="w-full max-w-[260px]">
              <span className="grid size-16 place-items-center rounded-2xl bg-white shadow-card" style={{ color: accent }}>
                <Icon className="size-8" aria-hidden />
              </span>
              <ul className="mt-6 space-y-2">
                {facts.map((f) => (
                  <li key={f.label} className="rounded-xl bg-white/80 px-4 py-3">
                    <span className="font-display text-2xl font-bold text-navy">{f.value}</span>
                    <span className="ml-2 text-sm text-muted">{f.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
        <div className="p-7 sm:p-10">
          <p className="text-xs font-bold uppercase tracking-[0.16em]" style={{ color: accent }}>{kicker}</p>
          <h3 className="mt-2 font-display text-2xl font-bold text-navy sm:text-3xl">{name}</h3>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">{description}</p>
          {cover && (
            <div className="mt-5 flex flex-wrap gap-2">
              {facts.map((f) => (
                <span key={f.label} className="rounded-full bg-canvas px-3 py-1.5 text-sm"><b className="text-navy">{f.value}</b> <span className="text-muted">{f.label}</span></span>
              ))}
            </div>
          )}
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2">
            {format.map((f) => (
              <li key={f} className="inline-flex items-center gap-1.5 text-sm font-medium text-ink">
                <Check className="size-4" style={{ color: accent }} aria-hidden />{f}
              </li>
            ))}
          </ul>
          <p className="mt-5 text-sm text-ink"><b>Competências desenvolvidas:</b> <span className="text-muted">{skills}</span></p>
          <ModuleList modules={modules} accent={accent} />
        </div>
      </div>
    </article>
  )
}

export default function TrilhasPage() {
  useDocumentTitle('Trilhas corporativas')
  return (
    <>
      <section className="relative overflow-hidden bg-white">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(50%_60%_at_0%_0%,var(--color-brand-100),transparent_70%)]" />
        <Container wide className="relative grid gap-12 py-16 sm:py-20 lg:grid-cols-[1fr_1.05fr] lg:items-start lg:py-24">
          <div className="animate-fade-up lg:sticky lg:top-28">
            <Badge>Trilhas corporativas</Badge>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl">
              Trilhas que formam líderes para a realidade do varejo.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
              Desenvolvimento comportamental, gestão e prática na rotina da loja, com conteúdo gravado,
              materiais de apoio, avaliação e certificado.
            </p>
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4">
              {[['48', 'vídeos de liderança no varejo'], ['24', 'vídeos sobre NR-01'], ['21', 'capítulos do guia de operação']].map(([v, l]) => (
                <div key={l}>
                  <dt className="sr-only">{l}</dt>
                  <dd className="font-display text-4xl font-bold text-brand-600">{v}</dd>
                  <dd className="mt-1 text-sm leading-snug text-muted">{l}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div id="proposta" className="scroll-mt-24">
            <p className="mb-4 font-display text-2xl font-bold text-navy">Leve as trilhas para a sua empresa</p>
            <LeadForm
              source="TRACKS"
              fields={['phone', 'company', 'employeeCount', 'message']}
              requiredFields={['company']}
              interestOptions={TRILHAS.map((t) => t.name)}
              interestLabel="Quais trilhas interessam?"
              messageLabel="Fale um pouco sobre as suas necessidades"
              messagePlaceholder="Ex.: temos 12 lojas e queremos preparar os novos gerentes."
              submitLabel="Quero conversar com a Easy4RH"
              successText="Recebemos o seu interesse. A nossa equipe entra em contato em até 2 dias úteis para entender o seu cenário."
            />
          </div>
        </Container>
      </section>

      <Section tone="canvas">
        <SectionHeading eyebrow="Conheça as trilhas" title="Programas prontos para aplicar na operação" />
        <div className="mt-12 space-y-8">
          {TRILHAS.map((t, i) => <TrilhaCard key={t.slug} trilha={t} reverse={i % 2 === 1} />)}
        </div>
      </Section>

      <section className="py-16 sm:py-20">
        <Container>
          <div className="flex flex-col items-start gap-6 rounded-[2rem] bg-navy px-8 py-12 text-white sm:px-12 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="font-display text-3xl font-bold">Precisa de uma trilha sob medida?</h2>
              <p className="mt-2 text-lg text-white/75">Nós cocriamos com você, a partir dos desafios reais da sua operação.</p>
            </div>
            <Button href="#proposta" variant="light" size="lg">Falar com um especialista <ArrowRight className="size-4" aria-hidden /></Button>
          </div>
        </Container>
      </section>

      <Section>
        <SectionHeading eyebrow="Como funciona" title="Da primeira conversa ao acompanhamento" />
        <Steps steps={TRILHA_STEPS} className="mt-12" />
      </Section>

      <Section tone="canvas">
        <SectionHeading eyebrow="Formatos" title="Escolha o formato ideal para o seu time" align="center" />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {TRILHA_FORMATS.map((f, i) => {
            const Icon = FORMAT_ICONS[i]
            return (
              <div key={f.title} className="rounded-3xl bg-white p-7 ring-1 ring-line">
                <Icon className="size-8 text-brand-600" aria-hidden />
                <h3 className="mt-5 text-lg font-semibold text-navy">{f.title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{f.text}</p>
              </div>
            )
          })}
        </div>
      </Section>

      <Section>
        <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <SectionHeading eyebrow="Dúvidas" title="Tem alguma dúvida? Estamos aqui para ajudar." />
          <Accordion items={TRILHA_FAQ} numbered defaultOpenFirst />
        </div>
      </Section>
    </>
  )
}
