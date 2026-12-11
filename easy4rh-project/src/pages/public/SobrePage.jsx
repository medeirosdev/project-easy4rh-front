import { Link } from 'react-router-dom'
import { ArrowRight, Target, Eye } from 'lucide-react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { PILARES } from '../../content/pilares'
import { SITE } from '../../content/site'
import { Badge, Button, Container, Section, SectionHeading } from '../../components/ui'
import DiagnosticCta from '../../components/sections/DiagnosticCta'
import PeopleScene from '../../components/sections/PeopleScene'
import consultoraTablet from '../../assets/people/consultora-tablet.webp'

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
      <section className="relative overflow-hidden bg-sky-hero">
        <Container wide className="grid gap-10 pt-16 sm:pt-20 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
          <div className="animate-fade-up pb-16 sm:pb-20">
            <Badge className="bg-white/70">Como tudo começou</Badge>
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
          <PeopleScene
            image={consultoraTablet}
            priority
            className="mx-auto hidden w-full max-w-[420px] lg:block"
            orbs={[
              { label: 'Pessoas', className: 'right-0 top-[6%]', delay: '0s' },
              { label: 'Processos', className: 'left-0 top-[16%]', delay: '1.1s' },
              { label: 'Performance', className: '-left-4 top-[52%]', delay: '2s' },
              { label: 'Prevenção', className: '-right-2 top-[40%]', delay: '0.6s' },
            ]}
          />
        </Container>
      </section>

      <Section tone="canvas" className="!py-14">
        <div className="grid gap-8 rounded-3xl bg-ocean p-8 text-white shadow-lift sm:p-10 lg:grid-cols-[1fr_1.1fr] lg:items-center lg:gap-12">
          <div>
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-200">Presença no mercado</p>
            <p className="mt-4 text-lg leading-relaxed text-white/90">
              Integramos o crescimento e a estruturação de grandes marcas, com atuação em operações de franquias e redes.
            </p>
            <p className="mt-4 text-[15px] leading-relaxed text-white/75">
              Nossa atuação é pautada por estratégia, inovação e proximidade com o negócio, porque resultados extraordinários
              começam com uma gestão de pessoas inteligente, estruturada e orientada à performance.
            </p>
          </div>
          <ul className="grid grid-cols-2 gap-3">
            {SITE.clients.map((c) => (
              <li key={c} className="rounded-2xl bg-white/15 px-4 py-5 text-center font-display text-lg font-bold ring-1 ring-white/25 backdrop-blur-sm">{c}</li>
            ))}
          </ul>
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
