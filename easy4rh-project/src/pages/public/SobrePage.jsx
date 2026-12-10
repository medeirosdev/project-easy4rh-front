import { Link } from 'react-router-dom'
import { ArrowRight, Target, Eye } from 'lucide-react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { PILARES } from '../../content/pilares'
import { SITE } from '../../content/site'
import { Badge, Button, Container, Section, SectionHeading } from '../../components/ui'
import DiagnosticCta from '../../components/sections/DiagnosticCta'
import thiagoImg from '../../assets/content/thiago.webp'
import vanessaImg from '../../assets/content/vanessa.webp'

const FOUNDERS = [
  { name: 'Thiago Viana', role: 'Diretor / Presidente', photo: thiagoImg },
  { name: 'Vanessa Restum', role: 'Diretora / Presidente', photo: vanessaImg },
]

const VALUES = [
  { word: 'Clareza', desc: 'Comunicação simples, direta e visual.' },
  { word: 'Praticidade', desc: 'Processos enxutos e objetivos.' },
  { word: 'Humanização', desc: 'Foco real em pessoas.' },
  { word: 'Resultado', desc: 'Tudo conectado ao impacto no negócio.' },
]

export default function SobrePage() {
  useDocumentTitle('Sobre nós')
  return (
    <>
      <section className="bg-white">
        <Container wide className="grid gap-12 py-16 sm:py-20 lg:grid-cols-[1.1fr_1fr] lg:items-center lg:py-24">
          <div className="animate-fade-up">
            <Badge>Como tudo começou</Badge>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-tight tracking-tight text-navy sm:text-5xl">
              A gestão de pessoas como pilar estratégico do varejo.
            </h1>
            <div className="mt-6 space-y-4 text-lg leading-relaxed text-muted">
              <p>
                Fundada em {SITE.foundedYear}, a Easy4RH nasceu com uma visão clara: transformar a Gestão de Pessoas em um
                pilar estratégico para o crescimento e a performance das empresas do varejo.
              </p>
              <p>
                Mais do que facilitar processos, atuamos na construção de estruturas sólidas de gestão, desenvolvendo
                soluções que conectam pessoas, processos e resultados.
              </p>
            </div>
          </div>
          <div className="rounded-3xl bg-navy p-8 text-white sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-300">Presença no mercado</p>
            <p className="mt-4 text-lg leading-relaxed text-white/80">
              Integramos o crescimento e a estruturação de grandes marcas, com atuação em operações de franquias e redes como:
            </p>
            <ul className="mt-6 grid grid-cols-2 gap-3">
              {SITE.clients.map((c) => (
                <li key={c} className="rounded-2xl bg-white/[0.06] px-4 py-4 text-center font-display text-lg font-bold ring-1 ring-white/10">{c}</li>
              ))}
            </ul>
            <p className="mt-6 text-[15px] leading-relaxed text-white/70">
              Nossa atuação é pautada por estratégia, inovação e proximidade com o negócio, porque resultados extraordinários
              começam com uma gestão de pessoas inteligente, estruturada e orientada à performance.
            </p>
          </div>
        </Container>
      </section>

      <Section tone="canvas">
        <SectionHeading eyebrow="Quem lidera" title="Nossos fundadores" align="center" />
        <div className="mx-auto mt-12 grid max-w-3xl gap-6 sm:grid-cols-2">
          {FOUNDERS.map((f) => (
            <figure key={f.name} className="overflow-hidden rounded-3xl bg-white ring-1 ring-line">
              <img src={f.photo} alt={f.name} className="aspect-square w-full object-cover object-top" loading="lazy" width="512" height="512" />
              <figcaption className="p-6">
                <p className="font-display text-xl font-bold text-navy">{f.name}</p>
                <p className="text-sm font-medium text-brand-700">{f.role}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </Section>

      <Section>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-3xl bg-soft p-8 sm:p-10">
            <Target className="size-9 text-brand-600" aria-hidden />
            <h2 className="mt-5 font-display text-3xl font-bold text-navy">Nossa missão</h2>
            <p className="mt-4 text-lg leading-relaxed text-muted">
              Simplificar a gestão de pessoas para pequenos e médios varejistas, entregando processos claros, práticas
              modernas e resultados consistentes, conectados diretamente ao negócio.
            </p>
          </div>
          <div className="rounded-3xl bg-white p-8 ring-1 ring-line sm:p-10">
            <Eye className="size-9 text-brand-600" aria-hidden />
            <h2 className="mt-5 font-display text-3xl font-bold text-navy">Nossa visão</h2>
            <dl className="mt-5 grid gap-4 sm:grid-cols-2">
              {VALUES.map((v) => (
                <div key={v.word}>
                  <dt className="font-semibold text-ink">{v.word}</dt>
                  <dd className="text-[15px] text-muted">{v.desc}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </Section>

      <Section tone="canvas">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Como trabalhamos" title="Resultado sustentável com os 4 Ps"
            lead="Pessoas, Processos, Performance e Prevenção caminhando juntos." />
          <Button to={PATHS.contato} variant="secondary">Fale com a gente <ArrowRight className="size-4" aria-hidden /></Button>
        </div>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PILARES.map(({ key, name, icon: Icon, color, headline }) => (
            <Link key={key} to={PATHS.pilar(key)} className="group rounded-2xl bg-white p-6 ring-1 ring-line transition-shadow hover:shadow-card">
              <Icon className="size-7" style={{ color }} aria-hidden />
              <p className="mt-4 font-display text-xl font-bold text-navy">{name}</p>
              <p className="mt-2 text-[15px] text-muted">{headline}</p>
            </Link>
          ))}
        </div>
      </Section>

      <DiagnosticCta />
    </>
  )
}
