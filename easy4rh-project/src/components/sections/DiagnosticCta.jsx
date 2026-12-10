import { ArrowRight, ClipboardCheck } from 'lucide-react'
import { PATHS } from '../../routes/paths'
import { PILARES } from '../../content/pilares'
import { Button, Container } from '../ui'

/** Faixa de chamada para o Diagnóstico rápido dos 4 Ps. */
export default function DiagnosticCta({ className = '' }) {
  return (
    <section className={`py-16 sm:py-20 ${className}`}>
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-navy px-6 py-12 text-white sm:px-12 sm:py-14">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-brand-500/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-processos/20 blur-3xl" />
          <div className="relative grid items-center gap-10 lg:grid-cols-[1.4fr_1fr]">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-200">
                <ClipboardCheck className="size-4" aria-hidden /> Diagnóstico rápido
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight sm:text-4xl">
                Descubra onde a sua empresa está nos 4 Ps
              </h2>
              <p className="mt-4 max-w-xl text-lg text-white/75">
                24 perguntas sobre Pessoas, Processos, Performance e Prevenção. No final, você recebe a nota de cada pilar, pontos fortes e próximos passos.
              </p>
              <Button to={PATHS.diagnostico} variant="light" size="lg" className="mt-8">
                Começar diagnóstico <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
            <ul className="grid grid-cols-2 gap-3">
              {PILARES.map(({ key, name, icon: Icon, color }) => (
                <li key={key} className="rounded-2xl bg-white/[0.06] p-4 ring-1 ring-white/10">
                  <Icon className="size-6" style={{ color }} aria-hidden />
                  <p className="mt-3 font-semibold">{name}</p>
                  <p className="text-sm text-white/60">6 perguntas</p>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  )
}
