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
import DiagnosticCta from '../../components/sections/DiagnosticCta'
import ContactSection from '../../components/sections/ContactSection'
import JobTeaser from '../../components/cards/JobTeaser'
import PeopleScene from '../../components/sections/PeopleScene'
import PuzzleFourPs from '../../components/sections/PuzzleFourPs'
import LeadershipBand from '../../components/sections/LeadershipBand'
import equipeHero from '../../assets/people/equipe-hero.webp'
import consultora from '../../assets/people/consultora.webp'

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(100deg,#e6f0f9_0%,#cfe2f3_45%,#a7c8e5_100%)]">
      {/* Brilho e círculo grande à direita, como no topo do site original */}
      <div className="pointer-events-none absolute -left-32 -top-40 size-[34rem] rounded-full bg-white/50 blur-3xl" aria-hidden />
      <div className="pointer-events-none absolute -right-40 top-10 hidden aspect-square w-[46rem] rounded-full bg-[radial-gradient(circle_at_35%_30%,rgba(255,255,255,0.55),rgba(143,183,219,0.45)_60%,rgba(96,146,196,0.35))] ring-1 ring-white/40 lg:block" aria-hidden />

      <Container wide className="relative grid items-end gap-6 pt-12 sm:pt-16 lg:grid-cols-[1fr_1.1fr]">
        <div className="animate-fade-up self-center pb-8 lg:pb-28">
          <p className="text-sm font-bold uppercase tracking-[0.2em] text-navy">Consultoria em RH</p>
          <h1 className="mt-5 font-display text-[2.6rem] font-extrabold leading-[1.04] tracking-tight text-navy sm:text-6xl lg:text-[4.1rem]">
            O RH que transforma o <span className="text-brand-500">varejo</span> de forma <span className="text-brand-600">simples e prática</span>.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink/80">
            Do diagnóstico à prática: estruturamos processos e desenvolvemos pessoas com inteligência em RH.
          </p>
          <div className="mt-8 grid max-w-md grid-cols-2 gap-3">
            <Button href="#servicos" size="lg" className="shadow-lg shadow-brand-600/25">Nossos serviços</Button>
            <Button to={PATHS.trilhas} variant="secondary" size="lg" className="bg-white/70 ring-2 ring-navy/80 backdrop-blur"><span className="sm:hidden">Liderança</span><span className="hidden sm:inline">Formação de liderança</span></Button>
            <Button to={PATHS.vagas} variant="secondary" size="lg" className="bg-white/70 ring-2 ring-navy/80 backdrop-blur">Buscar vagas</Button>
            <Button to={PATHS.cadastro} variant="secondary" size="lg" className="bg-white/70 ring-2 ring-navy/80 backdrop-blur">Anuncie vagas</Button>
          </div>
          <Link to={PATHS.diagnostico} className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-700 underline-offset-4 hover:underline">
            <ClipboardCheck className="size-4" aria-hidden /> Faça o diagnóstico gratuito dos 4 Ps <ArrowRight className="size-4" aria-hidden />
          </Link>
        </div>

        <PeopleScene
          image={equipeHero}
          alt="Três profissionais do varejo caminhando e sorrindo"
          priority
          className="mx-auto w-full max-w-[680px] self-end animate-fade-up [animation-delay:120ms] lg:-mr-6"
          circleClassName="lg:opacity-0"
          orbs={[
            { label: 'Pessoas', className: 'left-[44%] top-[0%]', delay: '0s' },
            { label: 'Processos', className: 'left-[10%] top-[30%]', delay: '1.2s' },
            { label: 'Performance', className: 'left-[42%] top-[50%]', delay: '2.1s' },
            { label: 'Prevenção', className: 'right-[4%] top-[34%]', delay: '0.6s' },
          ]}
        />
      </Container>
      <PillarsBar />
    </section>
  )
}

/** Barra de vidro com os 4 Ps sobre a borda do topo (como no site original). */
function PillarsBar() {
  return (
    <Container wide className="relative -mt-16 pb-10 sm:-mt-24">
      <ul className="grid grid-cols-2 gap-1 rounded-3xl bg-white/80 p-2 shadow-lift ring-1 ring-white backdrop-blur-md lg:grid-cols-4">
        {PILARES.map(({ key, name, icon: Icon, tagline, color }) => (
          <li key={key}>
            <Link to={PATHS.pilar(key)} className="group flex h-full items-center gap-3 rounded-2xl p-3 transition hover:bg-white">
              <span className="orb grid size-11 shrink-0 place-items-center rounded-full text-white">
                <Icon className="size-5 drop-shadow" aria-hidden />
              </span>
              <span className="min-w-0">
                <span className="flex items-center gap-1 font-bold text-navy">{name}<ArrowRight className="size-3.5 opacity-0 transition group-hover:translate-x-0.5 group-hover:opacity-100" style={{ color }} aria-hidden /></span>
                <span className="block text-xs leading-snug text-muted">{tagline}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Container>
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
      <div className="grid items-center gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
        <div className="mx-auto w-full max-w-md">
          <PuzzleFourPs />
          <p className="mt-6 text-center text-sm text-muted">Clique em uma peça para ver o que fazemos em cada pilar.</p>
        </div>
        <div>
          <SectionHeading
            eyebrow="Nossa metodologia"
            title={<>Os 4 pilares juntos <span className="text-brand-500">fazem a diferença</span>.</>}
            lead="Atuar em pontos isolados gera resultados superficiais. Como peças de um quebra-cabeça, quando os 4 Ps se encaixam o RH deixa de ser operacional e passa a ser estratégico, humano e orientado a resultado."
          />
          <ul className="mt-8 grid gap-3 sm:grid-cols-2">
            {PILARES.map(({ key, name, icon: Icon, color, outcome }) => (
              <li key={key}>
                <Link to={PATHS.pilar(key)} className="group flex h-full gap-3 rounded-2xl bg-canvas p-4 ring-1 ring-line/60 transition hover:-translate-y-0.5 hover:bg-white hover:shadow-card">
                  <span className="grid size-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: color }}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span>
                    <span className="flex items-center gap-1.5 font-bold text-navy">{name}<ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" aria-hidden /></span>
                    <span className="mt-0.5 line-clamp-3 block text-sm leading-relaxed text-muted">{outcome}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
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
      <SectionHeading eyebrow="Nossos serviços" title={<>Tudo o que o RH do varejo precisa, <span className="text-brand-500">em um só parceiro</span></>} />
      <div className="mt-12 grid gap-5 lg:grid-cols-3">
        {servicos.map(({ icon: Icon, title, text, to, cta, big }) => (
          <Link key={title} to={to}
            className={`group relative flex flex-col overflow-hidden rounded-3xl bg-blue-card p-7 text-white shadow-card transition hover:-translate-y-1 hover:shadow-lift ${big ? 'lg:col-span-2' : ''}`}>
            <span className="pointer-events-none absolute -right-10 -top-10 size-40 rounded-full bg-white/10 transition-transform duration-500 group-hover:scale-125" aria-hidden />
            <span className="pointer-events-none absolute -bottom-12 -left-8 size-32 rounded-full bg-white/[0.07]" aria-hidden />
            <span className="relative grid size-14 place-items-center rounded-full bg-white/15 ring-1 ring-white/40">
              <Icon className="size-7" aria-hidden />
            </span>
            <h3 className="relative mt-5 font-display text-2xl font-bold">{title}</h3>
            <p className="relative mt-2 max-w-lg flex-1 text-[15px] leading-relaxed text-white/85">{text}</p>
            <span className="relative mt-6 inline-flex w-fit items-center gap-1.5 rounded-full bg-navy/80 px-5 py-2.5 text-sm font-semibold shadow-sm transition group-hover:bg-navy">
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
    <section className="relative overflow-hidden bg-steel-band text-white">
      <div className="pointer-events-none absolute -left-24 -top-24 size-96 rounded-full bg-white/10 blur-2xl" aria-hidden />
      <Container wide className="relative grid items-end gap-10 pt-16 lg:grid-cols-[1.1fr_0.8fr_1fr] lg:pt-20">
        <div className="pb-14 lg:pb-20">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-white/80">Solução de entrada</p>
          <h2 className="mt-3 font-display text-4xl font-extrabold tracking-tight [text-shadow:0_2px_12px_rgba(27,53,99,.25)] sm:text-5xl">Easy+ <span className="font-bold text-white/85">(PLUS)</span></h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/90">
            Treinamentos reunidos em pacotes prontos e estruturados. A empresa escolhe uma solução já organizada,
            sem precisar contratar cada treinamento separado.
          </p>
          <Button to={PATHS.easyPlus} variant="light" size="lg" className="mt-8">Conhecer o Easy+ <ArrowRight className="size-4" aria-hidden /></Button>
        </div>
        <div className="relative mx-auto hidden w-full max-w-[300px] self-end lg:block">
          <div className="absolute inset-x-2 bottom-0 top-[12%] rounded-t-[2.5rem] bg-white/20 ring-1 ring-white/30" aria-hidden />
          <img src={consultora} alt="" className="relative block w-full drop-shadow-[0_20px_30px_rgba(27,53,99,0.3)]" loading="lazy" />
        </div>
        <ul className="grid gap-3 pb-14 lg:pb-20">
          {EASY_PLUS_FRENTES.map(({ n, name, icon: Icon }) => (
            <li key={n} className="flex items-center gap-4 rounded-2xl bg-white/15 px-5 py-4 ring-1 ring-white/25 backdrop-blur-sm transition hover:bg-white/20">
              <span className="font-display text-sm font-bold tabular-nums text-white/70">{n}</span>
              <Icon className="size-5" aria-hidden />
              <span className="font-semibold">{name}</span>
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
      <LeadershipBand />
      <TrilhasTeaser />
      <VagasDestaque />
      <DiagnosticCta />
      <ContactSection />
    </>
  )
}
