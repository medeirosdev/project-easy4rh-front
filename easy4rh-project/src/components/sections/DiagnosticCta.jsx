import { ArrowRight, Check, ClipboardCheck } from 'lucide-react'
import { PATHS } from '../../routes/paths'
import { PILARES } from '../../content/pilares'
import { Button, Container } from '../ui'
import PeopleScene from './PeopleScene'
import gestor from '../../assets/people/gestor-tablet.webp'

const ORBS = [
  { label: 'Pessoas', className: 'left-[4%] top-[10%]', delay: '0s' },
  { label: 'Processos', className: 'right-[2%] top-[4%]', delay: '1.4s' },
  { label: 'Performance', className: 'left-0 top-[58%]', delay: '0.7s' },
  { label: 'Prevenção', className: 'right-0 top-[52%]', delay: '2s' },
]

/** Chamada para o Diagnóstico rápido dos 4 Ps, no azul claro do site original. */
export default function DiagnosticCta({ className = '' }) {
  return (
    <section className={`py-16 sm:py-20 ${className}`}>
      <Container>
        <div className="relative overflow-hidden rounded-[2rem] bg-sky-hero px-6 pt-12 shadow-card ring-1 ring-white sm:px-12 sm:pt-14">
          <div className="relative grid items-end gap-6 lg:grid-cols-[1.3fr_1fr]">
            <div className="pb-12 sm:pb-14">
              <p className="inline-flex items-center gap-2 rounded-full bg-white/70 px-3 py-1 text-xs font-bold uppercase tracking-widest text-brand-700">
                <ClipboardCheck className="size-4" aria-hidden /> Diagnóstico rápido
              </p>
              <h2 className="mt-4 font-display text-3xl font-bold leading-tight text-navy sm:text-4xl">
                Descubra onde a sua empresa está nos <span className="text-brand-500">4 Ps</span>
              </h2>
              <p className="mt-4 max-w-xl text-lg text-ink/75">
                24 perguntas sobre Pessoas, Processos, Performance e Prevenção. No final, você recebe a nota de cada pilar, pontos fortes e próximos passos.
              </p>
              <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-sm font-medium text-ink/80">
                {PILARES.map(({ key, name }) => (
                  <li key={key} className="inline-flex items-center gap-1.5"><Check className="size-4 text-brand-600" aria-hidden />{name}: 6 perguntas</li>
                ))}
              </ul>
              <Button to={PATHS.diagnostico} size="lg" className="mt-8">
                Começar diagnóstico <ArrowRight className="size-4" aria-hidden />
              </Button>
            </div>
            <PeopleScene image={gestor} orbs={ORBS} className="mx-auto hidden w-full max-w-[340px] sm:block" circleClassName="top-[8%] w-[96%]" />
          </div>
        </div>
      </Container>
    </section>
  )
}
