import { ArrowRight } from 'lucide-react'
import { PATHS } from '../../routes/paths'
import { Button, Container } from '../ui'
import grupo from '../../assets/people/grupo-lideranca.webp'

/** Faixa azul "Formação de Liderança" com o grupo de pessoas (do site original). */
export default function LeadershipBand({ title = 'Formação de', highlight = 'Liderança', cta = 'Quero me desenvolver', to = PATHS.trilhas }) {
  return (
    <section className="relative overflow-hidden bg-[linear-gradient(120deg,#4f86c6_0%,#5f95d3_45%,#79a9dc_100%)] text-white">
      <div className="pointer-events-none absolute -right-20 top-0 size-[26rem] rounded-full bg-white/10 blur-2xl" aria-hidden />
      <Container wide className="relative grid items-end gap-8 pt-14 lg:grid-cols-2 lg:pt-16">
        <img
          src={grupo}
          alt="Equipe de profissionais do varejo sorrindo"
          className="order-2 mx-auto block w-full max-w-[560px] drop-shadow-[0_20px_30px_rgba(27,53,99,0.3)] lg:order-1"
          loading="lazy"
        />
        <div className="order-1 pb-4 lg:order-2 lg:pb-20">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/80">Desenvolvimento pessoal</p>
          <h2 className="mt-3 font-display text-4xl font-light leading-tight sm:text-5xl">
            {title} <span className="block font-extrabold">{highlight}</span>
          </h2>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-white/90">
            Desenvolvimento que começa na pessoa e se reflete nos resultados. Aqui, o foco é você como líder: seu
            comportamento, suas decisões e a forma como você impacta pessoas e resultados.
          </p>
          <Button to={to} variant="dark" size="lg" className="mt-8 shadow-lg">
            {cta} <ArrowRight className="size-4" aria-hidden />
          </Button>
        </div>
      </Container>
    </section>
  )
}
