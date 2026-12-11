import { Link, useParams } from 'react-router-dom'
import { ArrowRight, CheckCircle2, ChevronRight, ClipboardCheck } from 'lucide-react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { PILARES, getPilar } from '../../content/pilares'
import { PILAR_DETALHES } from '../../content/pilarDetalhes'
import { Button, Container, Section, SectionHeading } from '../../components/ui'
import ContactSection from '../../components/sections/ContactSection'
import NotFoundPage from './NotFoundPage'
import PeopleScene from '../../components/sections/PeopleScene'
import consultoraTablet from '../../assets/people/consultora-tablet.webp'
import gestorTablet from '../../assets/people/gestor-tablet.webp'
import consultora from '../../assets/people/consultora.webp'
import equipe from '../../assets/people/equipe-hero.webp'

/** Uma pessoa diferente no topo de cada pilar. */
const PHOTOS = { pessoas: consultoraTablet, processos: gestorTablet, performance: consultora, prevencao: equipe }

const tint = (color, pct) => `color-mix(in srgb, ${color} ${pct}%, white)`

export default function PilarPage() {
  const { pilar: key } = useParams()
  const pilar = getPilar(key)
  useDocumentTitle(pilar ? pilar.name : 'Página não encontrada')
  if (!pilar) return <NotFoundPage />

  const { services, w2h } = PILAR_DETALHES[pilar.key]
  const { name, icon: Icon, color, tagline, headline, summary, outcome } = pilar
  const others = PILARES.filter((p) => p.key !== pilar.key)

  return (
    <>
      <section className="relative overflow-hidden bg-sky-hero">
        <Container wide className="relative grid gap-8 pt-12 sm:pt-16 lg:grid-cols-[1.25fr_0.75fr] lg:items-end">
          <div className="animate-fade-up pb-14 sm:pb-20">
            <nav aria-label="Trilha de navegação" className="flex items-center gap-1.5 text-sm text-ink/70">
              <Link to={PATHS.home} className="hover:text-ink">Início</Link>
              <ChevronRight className="size-4" aria-hidden />
              <Link to="/#pilares" className="hover:text-ink">Serviços</Link>
              <ChevronRight className="size-4" aria-hidden />
              <span className="font-semibold text-ink" aria-current="page">{name}</span>
            </nav>
            <span className="mt-8 inline-flex items-center gap-3">
              <span className="orb grid size-14 place-items-center rounded-full text-white">
                <Icon className="size-7 drop-shadow" aria-hidden />
              </span>
              <span className="text-sm font-bold uppercase tracking-[0.18em]" style={{ color }}>{tagline}</span>
            </span>
            <h1 className="mt-6 font-display text-5xl font-extrabold tracking-tight text-navy sm:text-6xl">{name}</h1>
            <p className="mt-5 max-w-2xl font-display text-2xl font-semibold leading-snug text-ink">{headline}</p>
            <p className="mt-5 max-w-2xl text-[16px] leading-relaxed text-ink/75">{summary}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button to="#contato" size="lg">Falar com um especialista <ArrowRight className="size-4" aria-hidden /></Button>
              <Button to={PATHS.diagnostico} variant="secondary" size="lg" className="bg-white/80"><ClipboardCheck className="size-5" aria-hidden /> Fazer o diagnóstico</Button>
            </div>
          </div>
          <PeopleScene
            key={pilar.key}
            image={PHOTOS[pilar.key]}
            priority
            className="mx-auto hidden w-full max-w-[400px] lg:block"
            orbs={[{ label: name, className: 'right-[4%] top-[12%]', delay: '0s' }, { label: '4 Ps', className: 'left-[2%] top-[46%]', delay: '1.3s' }]}
          />
        </Container>
      </section>

      <Section>
        <SectionHeading eyebrow="O que entregamos" title={`Soluções de ${name}`} />
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {services.map((s) => (
            <li key={s.title} className="flex gap-4 rounded-2xl bg-white p-5 ring-1 ring-line">
              <CheckCircle2 className="mt-0.5 size-5 shrink-0" style={{ color }} aria-hidden />
              <div>
                <h3 className="font-semibold text-ink">{s.title}</h3>
                <p className="mt-1 text-[15px] leading-relaxed text-muted">{s.desc}</p>
              </div>
            </li>
          ))}
        </ul>
      </Section>

      <Section tone="canvas">
        <SectionHeading eyebrow="Antes de contratar" title="Tudo o que você precisa saber" align="center" />
        <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {w2h.map((item) => (
            <div key={item.tag} className="rounded-3xl bg-white p-7 ring-1 ring-line">
              <span className="inline-block rounded-full px-3 py-1 text-xs font-bold tracking-widest" style={{ color, background: tint(color, 12) }}>
                {item.tag}
              </span>
              <h3 className="mt-4 text-lg font-semibold text-navy">{item.title}</h3>
              <p className="mt-2 text-[15px] leading-relaxed text-muted">{item.desc}</p>
            </div>
          ))}
        </div>
        <figure className="mx-auto mt-14 max-w-3xl text-center">
          <blockquote className="font-display text-2xl font-semibold leading-snug text-navy sm:text-3xl">“{outcome}”</blockquote>
        </figure>
      </Section>

      <Section>
        <SectionHeading eyebrow="Os 4 Ps caminham juntos" title="Conheça os outros pilares" />
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {others.map((p) => (
            <Link key={p.key} to={PATHS.pilar(p.key)} className="group flex items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-line transition-shadow hover:shadow-card">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl" style={{ color: p.color, background: tint(p.color, 12) }}>
                <p.icon className="size-6" aria-hidden />
              </span>
              <span className="flex-1">
                <span className="block font-display text-lg font-bold text-navy">{p.name}</span>
                <span className="block text-sm text-muted">{p.tagline}</span>
              </span>
              <ArrowRight className="size-5 text-muted transition-transform group-hover:translate-x-1" aria-hidden />
            </Link>
          ))}
        </div>
      </Section>

      <ContactSection />
    </>
  )
}
