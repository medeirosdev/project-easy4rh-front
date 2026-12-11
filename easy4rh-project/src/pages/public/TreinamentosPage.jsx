import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight, Award, Laptop, PlayCircle, Search, Store, X } from 'lucide-react'
import { coursesApi } from '../../services/api'
import { normalizeCourse } from '../../context/JobsContext'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { TRILHAS } from '../../content/trilhas'
import { FAQ_SECTIONS } from '../../content/faq'
import { Accordion, Badge, Button, Container, Section, SectionHeading, cn } from '../../components/ui'
import CourseCard from '../../components/cards/CourseCard'
import PeopleScene from '../../components/sections/PeopleScene'
import grupo from '../../assets/people/grupo-lideranca.webp'

const BENEFITS = [
  { icon: Laptop, title: 'Estude no seu ritmo', text: 'Cursos 100% online, de onde você estiver.' },
  { icon: Store, title: 'Feito para o varejo', text: 'Conteúdo aplicado à rotina real da loja.' },
  { icon: Award, title: 'Certificado', text: 'Ao concluir, emita o seu certificado na plataforma.' },
]

function useCourses() {
  const [state, setState] = useState({ courses: [], loading: true, error: '' })
  useEffect(() => {
    let alive = true
    coursesApi.list({ limit: 100 })
      .then((data) => {
        const list = Array.isArray(data) ? data : (data?.data || [])
        if (alive) setState({ courses: list.map(normalizeCourse), loading: false, error: '' })
      })
      .catch(() => alive && setState({ courses: [], loading: false, error: 'Não foi possível carregar os cursos agora.' }))
    return () => { alive = false }
  }, [])
  return state
}

function Catalog({ courses, loading, error }) {
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')

  const categories = useMemo(() => [...new Set(courses.map((c) => c.category).filter(Boolean))].sort(), [courses])
  const levels = useMemo(() => [...new Set(courses.map((c) => c.level).filter(Boolean))], [courses])
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return courses.filter((c) =>
      (!q || c.title?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q)) &&
      (!category || c.category === category) &&
      (!level || c.level === level))
  }, [courses, search, category, level])
  const hasFilters = search || category || level

  return (
    <Section id="cursos" tone="canvas">
      <SectionHeading eyebrow="Catálogo" title="Todos os cursos" />

      <div className="mt-8 flex flex-col gap-4 lg:flex-row lg:items-center">
        <label className="relative flex-1">
          <span className="sr-only">Buscar curso</span>
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted" aria-hidden />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por tema, ex.: liderança, NR-01, feedback"
            className="h-12 w-full rounded-full border border-line bg-white pl-12 pr-4 text-[15px] focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
          />
        </label>
        {levels.length > 1 && (
          <select value={level} onChange={(e) => setLevel(e.target.value)} aria-label="Nível"
            className="h-12 rounded-full border border-line bg-white px-5 text-[15px] focus:border-brand-500 focus:outline-none">
            <option value="">Todos os níveis</option>
            {levels.map((l) => <option key={l}>{l}</option>)}
          </select>
        )}
      </div>

      {categories.length > 1 && (
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Categorias">
          {['', ...categories].map((c) => (
            <button key={c || 'todas'} type="button" aria-pressed={category === c} onClick={() => setCategory(c)}
              className={cn('rounded-full px-4 py-2 text-sm font-medium ring-1 transition-colors',
                category === c ? 'bg-navy text-white ring-navy' : 'bg-white text-ink ring-line hover:ring-brand-300')}>
              {c || 'Todas'}
            </button>
          ))}
        </div>
      )}

      <div className="mt-8">
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((i) => <div key={i} className="h-80 animate-pulse rounded-3xl bg-white ring-1 ring-line" />)}
          </div>
        ) : error ? (
          <p className="rounded-2xl bg-white p-8 text-center text-muted ring-1 ring-line">{error}</p>
        ) : filtered.length === 0 ? (
          <div className="rounded-3xl bg-white p-10 text-center ring-1 ring-line">
            <p className="font-semibold text-ink">{courses.length ? 'Nenhum curso encontrado com esses filtros.' : 'Novos cursos chegam em breve.'}</p>
            {hasFilters ? (
              <Button variant="ghost" className="mt-3" onClick={() => { setSearch(''); setCategory(''); setLevel('') }}>
                <X className="size-4" aria-hidden /> Limpar filtros
              </Button>
            ) : (
              <p className="mt-2 text-muted">Enquanto isso, conheça as trilhas corporativas para equipes.</p>
            )}
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-muted">{filtered.length} {filtered.length === 1 ? 'curso' : 'cursos'}</p>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((c, i) => <CourseCard key={c.id} course={c} index={i} />)}
            </div>
          </>
        )}
      </div>
    </Section>
  )
}

export default function TreinamentosPage() {
  useDocumentTitle('Treinamentos e cursos')
  const { courses, loading, error } = useCourses()
  const emAlta = useMemo(() => [...courses].sort((a, b) => b.students - a.students).slice(0, 8), [courses])
  const faq = FAQ_SECTIONS.find((s) => s.id === 'cursos').items

  return (
    <>
      <section className="relative overflow-hidden bg-sky-hero">
        <Container wide className="relative py-16 sm:py-20 lg:py-24">
          <div className="grid items-center gap-10 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="max-w-3xl animate-fade-up">
            <Badge className="bg-white/70">Plataforma de cursos Easy4RH</Badge>
            <h1 className="mt-6 font-display text-4xl font-extrabold leading-[1.05] tracking-tight text-navy sm:text-5xl lg:text-6xl">
              Educação que transforma a rotina da loja.
            </h1>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              Cursos online para líderes, equipes e profissionais de RH do varejo, com conteúdo prático e certificado de conclusão.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href="#cursos" size="lg">Ver cursos</Button>
              <Button to={PATHS.trilhas} variant="secondary" size="lg" className="bg-white/80">Treinamentos para empresas</Button>
            </div>
          </div>
          <PeopleScene
            image={grupo}
            priority
            className="mx-auto hidden w-full max-w-[460px] lg:block"
            circleClassName="top-0"
            orbs={[{ label: 'Certificado', className: 'left-0 top-[8%]', delay: '0s', content: <Award className="size-5" /> }, { label: 'Vídeo-aulas', className: 'right-0 top-[20%]', delay: '1.2s', content: <PlayCircle className="size-5" /> }]}
          />
          </div>
          <ul className="mt-14 grid gap-4 sm:grid-cols-3">
            {BENEFITS.map(({ icon: Icon, title, text }) => (
              <li key={title} className="flex gap-4 rounded-2xl bg-white/80 p-5 ring-1 ring-line backdrop-blur">
                <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600"><Icon className="size-5" aria-hidden /></span>
                <span>
                  <span className="block font-semibold text-ink">{title}</span>
                  <span className="block text-sm text-muted">{text}</span>
                </span>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {emAlta.length > 2 && (
        <section className="bg-white py-16 sm:py-20">
          <Container wide>
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-2xl font-bold text-navy sm:text-3xl">Cursos em alta</h2>
              <a href="#cursos" className="text-sm font-semibold text-brand-700 hover:underline">Ver todos</a>
            </div>
          </Container>
          <div className="mx-auto mt-6 max-w-7xl">
            <div className="flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4 sm:px-6 lg:px-8 [scrollbar-width:thin]">
              {emAlta.map((c, i) => (
                <CourseCard key={c.id} course={c} index={i} className="w-72 shrink-0 snap-start" />
              ))}
            </div>
          </div>
        </section>
      )}

      <Catalog courses={courses} loading={loading} error={error} />

      <Section>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SectionHeading eyebrow="Para empresas" title="Trilhas corporativas"
            lead="Programas completos para formar lideranças e equipes, com avaliação e certificado." />
          <Button to={PATHS.easyPlus} variant="secondary">Ver pacotes Easy+ <ArrowRight className="size-4" aria-hidden /></Button>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {TRILHAS.map((t) => (
            <Link key={t.slug} to={`${PATHS.trilhas}#${t.slug}`} className="group flex flex-col rounded-3xl bg-canvas p-6 ring-1 ring-line transition-all hover:bg-white hover:shadow-lift">
              <t.icon className="size-7" style={{ color: t.accent }} aria-hidden />
              <h3 className="mt-4 font-semibold text-navy group-hover:text-brand-700">{t.name}</h3>
              <p className="mt-1 text-sm text-muted">{t.kicker}</p>
              <p className="mt-auto pt-4 text-sm font-semibold text-ink">{t.facts[0].value} {t.facts[0].label} · {t.facts[1].value} {t.facts[1].label}</p>
            </Link>
          ))}
        </div>
      </Section>

      <Section tone="canvas">
        <div className="grid gap-10 lg:grid-cols-[1fr_1.5fr]">
          <SectionHeading eyebrow="Dúvidas" title="Perguntas frequentes sobre os cursos">
            <Button to={PATHS.faq} variant="ghost" className="mt-6 -ml-4">Ver todas as perguntas <ArrowRight className="size-4" aria-hidden /></Button>
          </SectionHeading>
          <Accordion items={faq} />
        </div>
      </Section>
    </>
  )
}
