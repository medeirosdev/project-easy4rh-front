import { ArrowRight, ClipboardCheck } from 'lucide-react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import {
  EASY_PLUS_EFICIENCIA, EASY_PLUS_FRENTES, EASY_PLUS_INTRO, EASY_PLUS_PILARES, EASY_PLUS_STEPS,
} from '../../content/easyPlus'
import { Button, Container, Section, SectionHeading } from '../../components/ui'
import LeadForm from '../../components/forms/LeadForm'
import Steps from '../../components/sections/Steps'

/** Linha azul decorativa do hero. */
function Squiggle({ className }) {
  return (
    <svg viewBox="0 0 600 400" fill="none" aria-hidden className={className}>
      <path
        d="M-20 330C60 360 150 300 120 220C90 140 10 170 40 240C70 310 230 300 280 200C330 100 260 30 340 20C420 10 470 90 430 140C390 190 330 120 400 70C470 20 560 60 620 30"
        stroke="url(#sq)" strokeWidth="14" strokeLinecap="round"
      />
      <defs>
        <linearGradient id="sq" x1="0" y1="0" x2="600" y2="400" gradientUnits="userSpaceOnUse">
          <stop stopColor="#2f6fed" />
          <stop offset="1" stopColor="#5a8af2" />
        </linearGradient>
      </defs>
    </svg>
  )
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-ocean text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_80%_at_80%_0%,rgb(47_111_237/0.35),transparent_70%)]" />
      <Squiggle className="pointer-events-none absolute -left-24 top-0 hidden w-[42rem] opacity-90 lg:block" />
      <Container wide className="relative grid gap-10 pb-36 pt-20 lg:grid-cols-2 lg:items-center lg:pb-44 lg:pt-28">
        <h1 className="animate-fade-up font-display text-6xl font-extrabold leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
          Easy+<br /><span className="text-brand-300">(PLUS)</span>
        </h1>
        <div className="animate-fade-up space-y-5 text-lg leading-relaxed text-white/80 [animation-delay:100ms]">
          <p>
            <b className="text-white">Treinamentos em pacotes prontos e estruturados</b>, pensados como a solução de entrada da Easy4RH
            para tornar o desenvolvimento <b className="text-white">mais acessível</b> às empresas do varejo.
          </p>
          <p>
            É <b className="text-white">menos complexidade na contratação</b> com mais impacto direto na rotina das lojas.
          </p>
          <div className="flex flex-wrap gap-3 pt-2">
            <Button href="#proposta" variant="light" size="lg">Fale com um especialista</Button>
            <Button to={PATHS.diagnostico} variant="outlineLight" size="lg"><ClipboardCheck className="size-5" aria-hidden /> Fazer o diagnóstico</Button>
          </div>
        </div>
      </Container>
      <svg viewBox="0 0 1440 120" preserveAspectRatio="none" aria-hidden className="absolute inset-x-0 bottom-0 h-20 w-full text-white sm:h-28">
        <path d="M0 120V70C240 10 480 0 720 40C960 80 1200 100 1440 50V120Z" fill="currentColor" />
      </svg>
    </section>
  )
}

export default function EasyPlusPage() {
  useDocumentTitle('Easy+ (PLUS)')
  const frenteNames = EASY_PLUS_FRENTES.map((f) => f.name)
  return (
    <>
      <Hero />

      <Section className="!pt-8">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.2fr]">
          <SectionHeading eyebrow="O que é o Easy+" title="Uma solução já organizada, em vez de vários contratos" />
          <div className="space-y-4 text-lg leading-relaxed text-muted">
            {EASY_PLUS_INTRO.map((p) => <p key={p}>{p}</p>)}
          </div>
        </div>
      </Section>

      <Section tone="canvas">
        <SectionHeading eyebrow="Frentes" title="O que pode entrar no seu pacote" lead="Combine as frentes que fazem sentido para o momento da sua empresa." />
        <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {EASY_PLUS_FRENTES.map(({ n, name, icon: Icon, text }) => (
            <div key={n} className="group relative overflow-hidden rounded-3xl bg-white p-7 ring-1 ring-line transition-shadow hover:shadow-lift">
              <span className="absolute -right-2 -top-4 font-display text-8xl font-extrabold text-brand-50 transition-colors group-hover:text-brand-100" aria-hidden>{n}</span>
              <span className="relative grid size-12 place-items-center rounded-2xl bg-brand-600 text-white"><Icon className="size-6" aria-hidden /></span>
              <h3 className="relative mt-5 text-lg font-semibold text-navy">{name}</h3>
              <p className="relative mt-2 text-[15px] leading-relaxed text-muted">{text}</p>
            </div>
          ))}
          <a href="#proposta" className="flex flex-col justify-center rounded-3xl bg-brand-600 p-7 text-white transition-colors hover:bg-brand-700">
            <p className="font-display text-2xl font-bold">Monte o seu pacote</p>
            <p className="mt-2 text-white/80">Escolha as frentes e a nossa equipe prepara a proposta.</p>
            <span className="mt-5 inline-flex items-center gap-2 font-semibold">Começar <ArrowRight className="size-4" aria-hidden /></span>
          </a>
        </div>
      </Section>

      <section className="relative overflow-hidden bg-ocean py-20 text-white sm:py-24">
        <div className="pointer-events-none absolute -right-40 top-0 size-[30rem] rounded-full bg-brand-600/25 blur-3xl" />
        <Container wide className="relative">
          <SectionHeading dark eyebrow="Por que o Easy+" title="Pilares de excelência Easy+" />
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {EASY_PLUS_PILARES.map(({ icon: Icon, title, text }) => (
              <div key={title} className="rounded-2xl bg-white/[0.05] p-6 ring-1 ring-white/10 backdrop-blur">
                <Icon className="size-8 text-brand-300" strokeWidth={1.5} aria-hidden />
                <p className="mt-4 font-semibold">{title}</p>
                <p className="mt-1 text-sm leading-relaxed text-white/65">{text}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      <Section>
        <div className="grid gap-12 lg:grid-cols-2 lg:items-center">
          <SectionHeading
            eyebrow="Eficiência real"
            title="Eficiência no desenvolvimento da sua equipe"
            lead="Uma abordagem que combina soluções prontas, aplicação ágil e acompanhamento de quem conhece a operação."
          />
          <div>
            <div className="grid gap-4 sm:grid-cols-3">
              {EASY_PLUS_EFICIENCIA.map(({ icon: Icon, title }) => (
                <div key={title} className="flex flex-col items-center rounded-2xl bg-brand-50 p-6 text-center">
                  <Icon className="size-9 text-brand-700" strokeWidth={1.5} aria-hidden />
                  <p className="mt-4 text-sm font-semibold text-navy">{title}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-2xl bg-canvas p-6 ring-1 ring-line">
              <p className="font-display text-lg font-bold text-navy">Qual o impacto dessa combinação na prática?</p>
              <p className="mt-2 text-muted">
                <b className="text-ink">Menos complexidade</b> para contratar o desenvolvimento da equipe e
                <b className="text-ink"> mais aproveitamento</b> do investimento em treinamento.
              </p>
            </div>
          </div>
        </div>
      </Section>

      <Section tone="canvas">
        <SectionHeading eyebrow="Como funciona" title="Do diagnóstico ao acompanhamento" />
        <Steps steps={EASY_PLUS_STEPS} className="mt-12" />
      </Section>

      <Section id="proposta">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <p className="font-display text-5xl font-extrabold tracking-tight text-navy">Easy+</p>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink">Fácil para você. Estratégico para o seu negócio.</h2>
            <p className="mt-4 text-lg text-muted">
              Conte quais frentes interessam e o tamanho da sua equipe. Preparamos uma proposta com o pacote que faz sentido agora.
            </p>
          </div>
          <LeadForm
            source="EASY_PLUS"
            fields={['phone', 'company', 'role', 'employeeCount', 'message']}
            requiredFields={['company']}
            interestOptions={frenteNames}
            interestLabel="Frentes de interesse"
            messageLabel="Mensagem"
            submitLabel="Fale com um especialista"
            successText="Recebemos o seu interesse no Easy+. A nossa equipe entra em contato em até 2 dias úteis com uma proposta."
          />
        </div>
      </Section>
    </>
  )
}
