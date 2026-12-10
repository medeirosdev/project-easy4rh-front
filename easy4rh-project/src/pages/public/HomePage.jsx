import { Link } from 'react-router-dom'
import { ArrowRight, Check, ClipboardCheck, BarChart3, GraduationCap, UserSearch, Layers } from 'lucide-react'
import { useJobs } from '../../context/JobsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { PILARES } from '../../content/pilares'
import { SITE } from '../../content/site'
import { TRILHAS } from '../../content/trilhas'
import { EASY_PLUS_FRENTES } from '../../content/easyPlus'
import { Badge, Button, Container, Section, SectionHeading } from '../../components/ui'
import RadarChart from '../../components/sections/RadarChart'
import DiagnosticCta from '../../components/sections/DiagnosticCta'
import ContactSection from '../../components/sections/ContactSection'
import JobTeaser from '../../components/cards/JobTeaser'

const EXAMPLE_SCORES = [3.8, 3.2, 2.6, 4.1]

function Hero() {
  return (
    <section className="relative overflow-hidden bg-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_60%_at_85%_10%,var(--color-brand-100),transparent_70%)]" />
      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(to_right,var(--color-line)_1px,transparent_1px),linear-gradient(to_bottom,var(--color-line)_1px,transparent_1px)] bg-[size:56px_56px] opacity-40 [mask-image:radial-gradient(70%_60%_at_70%_20%,black,transparent)]" />
      <Container wide className="relative grid items-center gap-14 py-16 sm:py-20 lg:grid-cols-[1.15fr_1fr] lg:py-24">
        <div className="animate-fade-up">
          <Badge>Consultoria de RH para o varejo</Badge>
          <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl lg:text-6xl">
            Gestão de pessoas que faz o varejo <span className="text-brand-600">crescer</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted">
            Estruturamos o RH em 4 Ps estratégicos, porque resultado sustentável só acontece quando
            Pessoas, Processos, Performance e Prevenção caminham juntos.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to={PATHS.diagnostico} size="lg">
              <ClipboardCheck className="size-5" aria-hidden /> Fazer o diagnóstico
            </Button>
            <Button to={PATHS.easyPlus} variant="secondary" size="lg">Conhecer o Easy+</Button>
          </div>
          <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
            {['Foco em lojas, franquias e redes', 'Treinamentos com certificado', 'Do diagnóstico ao acompanhamento'].map((t) => (
              <li key={t} className="inline-flex items-center gap-2"><Check className="size-4 text-emerald-600" aria-hidden />{t}</li>
            ))}
          </ul>
        </div>

        {/* Ilustração: exemplo de devolutiva do diagnóstico */}
        <div className="relative mx-auto w-full max-w-md animate-fade-up [animation-delay:120ms]">
          <div className="absolute -inset-6 -z-10 rounded-[2.5rem] bg-gradient-to-br from-brand-100 via-white to-soft" />
          <div className="rounded-3xl bg-white p-6 shadow-lift ring-1 ring-line">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold uppercase tracking-widest text-muted">Exemplo de devolutiva</p>
              <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-semibold text-brand-700">4 Ps</span>
            </div>
            <div className="mt-4 flex items-center gap-4 rounded-2xl bg-navy p-4 text-white">
              <span className="font-display text-5xl font-bold leading-none">3,4<small className="text-lg text-white/60">/5</small></span>
              <span className="text-sm text-white/80"><b className="block text-white">Índice geral</b>Prática parcialmente estruturada</span>
            </div>
            <RadarChart
              className="mx-auto mt-2 w-full max-w-[300px]"
              values={EXAMPLE_SCORES}
              labels={PILARES.map((p) => p.name)}
              colors={PILARES.map((p) => p.color)}
              title="Exemplo de radar com as notas dos 4 Ps"
            />
          </div>
        </div>
      </Container>
    </section>
  )
}

function ClientsStrip() {
  return (
    <div className="border-y border-line bg-canvas">
      <Container wide className="flex flex-col items-center gap-4 py-7 sm:flex-row sm:justify-between">
        <p className="text-sm font-medium text-muted">Na estruturação de redes como</p>
        <ul className="flex flex-wrap items-center justify-center gap-x-10 gap-y-3">
          {SITE.clients.map((c) => (
            <li key={c} className="font-display text-xl font-bold tracking-tight text-navy/45">{c}</li>
          ))}
        </ul>
      </Container>
    </div>
  )
}

function PilaresSection() {
  return (
    <Section id="pilares">
      <SectionHeading
        eyebrow="Nossa metodologia"
        title="Por que trabalhamos com os 4 Ps?"
        lead="A gestão de pessoas só funciona quando é completa, integrada e preventiva. Atuar apenas em um ponto gera soluções rasas e resultados temporários."
      />
      <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {PILARES.map(({ key, name, icon: Icon, color, tagline, outcome }) => (
          <Link
            key={key}
            to={PATHS.pilar(key)}
            className="group relative flex flex-col overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-line transition-all hover:-translate-y-1 hover:shadow-lift"
          >
            <span className="absolute inset-x-0 top-0 h-1" style={{ background: color }} />
            <span className="grid size-12 place-items-center rounded-2xl" style={{ color, background: `color-mix(in srgb, ${color} 12%, white)` }}>
              <Icon className="size-6" aria-hidden />
            </span>
            <h3 className="mt-5 font-display text-2xl font-bold text-navy">{name}</h3>
            <p className="mt-1 text-sm font-medium" style={{ color }}>{tagline}</p>
            <p className="mt-3 flex-1 text-[15px] leading-relaxed text-muted">{outcome}</p>
            <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink group-hover:gap-2.5 transition-all">
              Ver o que fazemos <ArrowRight className="size-4" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  )
}

function ServicosSection() {
  const servicos = [
    { icon: Layers, title: 'Consultoria de RH nos 4 Ps', text: 'Estruturamos a gestão de pessoas de ponta a ponta, conectando pessoas, processos e resultados.', to: '/#pilares', cta: 'Ver os 4 Ps', big: true },
    { icon: GraduationCap, title: 'Treinamentos e trilhas', text: 'Trilhas gravadas de liderança no varejo e NR-01, materiais práticos e certificado.', to: PATHS.trilhas, cta: 'Ver trilhas' },
    { icon: UserSearch, title: 'Recrutamento e seleção', text: 'Processos estruturados e ágeis, alinhados à cultura e aos objetivos do negócio.', to: PATHS.vagas, cta: 'Ver vagas abertas' },
    { icon: BarChart3, title: 'Easy4RH Intelligence', text: 'Visualização estratégica de pesquisas de clima, avaliações de desempenho e Matriz 9 Box para decisões mais assertivas.', to: PATHS.contato, cta: 'Quero conhecer', big: true },
  ]
  return (
    <Section id="servicos" tone="canvas">
      <SectionHeading eyebrow="Soluções" title="Tudo o que o RH do varejo precisa, em um só parceiro" />
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {servicos.map(({ icon: Icon, title, text, to, cta, big }) => (
          <Link key={title} to={to}
            className={`group flex flex-col rounded-3xl bg-white p-7 ring-1 ring-line transition-shadow hover:shadow-lift ${big ? 'lg:col-span-2' : ''}`}>
            <Icon className="size-8 text-brand-600" aria-hidden />
            <h3 className="mt-5 font-display text-2xl font-bold text-navy">{title}</h3>
            <p className="mt-2 max-w-lg flex-1 text-[15px] leading-relaxed text-muted">{text}</p>
            <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-700">
              {cta} <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" aria-hidden />
            </span>
          </Link>
        ))}
      </div>
    </Section>
  )
}

function EasyPlusHighlight() {
  return (
    <section className="relative overflow-hidden bg-navy py-20 text-white sm:py-24">
      <div className="pointer-events-none absolute -left-32 top-10 size-96 rounded-full bg-brand-600/30 blur-3xl" />
      <Container wide className="relative grid items-center gap-12 lg:grid-cols-2">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-300">Solução de entrada</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight sm:text-5xl">Easy+ <span className="text-brand-300">(PLUS)</span></h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/75">
            Treinamentos reunidos em pacotes prontos e estruturados. A empresa escolhe uma solução já organizada,
            sem precisar contratar cada treinamento separado.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button to={PATHS.easyPlus} variant="light" size="lg">Conhecer o Easy+ <ArrowRight className="size-4" aria-hidden /></Button>
          </div>
        </div>
        <ul className="grid gap-3">
          {EASY_PLUS_FRENTES.map(({ n, name, icon: Icon }) => (
            <li key={n} className="flex items-center gap-4 rounded-2xl bg-white/[0.05] px-5 py-4 ring-1 ring-white/10">
              <span className="font-display text-sm font-bold text-brand-300 tabular-nums">{n}</span>
              <Icon className="size-5 text-white/80" aria-hidden />
              <span className="font-medium">{name}</span>
            </li>
          ))}
        </ul>
      </Container>
    </section>
  )
}

function TrilhasTeaser() {
  const featured = TRILHAS.slice(0, 3)
  return (
    <Section>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading eyebrow="Trilhas corporativas" title="Formação de líderes para a realidade da loja" />
        <Button to={PATHS.trilhas} variant="secondary">Ver todas as trilhas <ArrowRight className="size-4" aria-hidden /></Button>
      </div>
      <div className="mt-12 grid gap-5 md:grid-cols-3">
        {featured.map((t) => (
          <Link key={t.slug} to={`${PATHS.trilhas}#${t.slug}`} className="group flex flex-col rounded-3xl bg-white p-6 ring-1 ring-line transition-all hover:-translate-y-1 hover:shadow-lift">
            <span className="grid size-12 place-items-center rounded-2xl" style={{ color: t.accent, background: `color-mix(in srgb, ${t.accent} 12%, white)` }}>
              <t.icon className="size-6" aria-hidden />
            </span>
            <h3 className="mt-5 text-lg font-semibold text-navy group-hover:text-brand-700">{t.name}</h3>
            <p className="mt-2 line-clamp-3 flex-1 text-[15px] leading-relaxed text-muted">{t.description}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              {t.facts.slice(0, 2).map((f) => (
                <span key={f.label} className="rounded-full bg-canvas px-3 py-1 text-xs font-semibold text-ink">{f.value} {f.label}</span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </Section>
  )
}

function VagasDestaque() {
  const { jobs, loading } = useJobs()
  if (!loading && jobs.length === 0) return null
  return (
    <Section tone="canvas">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <SectionHeading eyebrow="Recrutamento" title="Vagas em destaque" lead="As oportunidades mais recentes do varejo." />
        <Button to={PATHS.vagas} variant="secondary">Ver todas as vagas <ArrowRight className="size-4" aria-hidden /></Button>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
        {loading
          ? [0, 1, 2].map((i) => <div key={i} className="h-36 animate-pulse rounded-2xl bg-white ring-1 ring-line" />)
          : jobs.slice(0, 3).map((job) => <JobTeaser key={job.id} job={job} />)}
      </div>
    </Section>
  )
}

export default function HomePage() {
  useDocumentTitle('')
  return (
    <>
      <Hero />
      <ClientsStrip />
      <PilaresSection />
      <ServicosSection />
      <EasyPlusHighlight />
      <TrilhasTeaser />
      <VagasDestaque />
      <DiagnosticCta />
      <ContactSection />
    </>
  )
}
