import { useState } from 'react'
import { MessageCircle } from 'lucide-react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { FAQ_SECTIONS } from '../../content/faq'
import { whatsappLink } from '../../content/site'
import { Accordion, Badge, Button, Container, Section, cn } from '../../components/ui'

export default function FAQPage() {
  useDocumentTitle('Perguntas frequentes')
  const [active, setActive] = useState(FAQ_SECTIONS[0].id)
  const section = FAQ_SECTIONS.find((s) => s.id === active)

  return (
    <>
      <section className="bg-sky-hero">
        <Container className="py-16 text-center sm:py-20">
          <Badge>Central de ajuda</Badge>
          <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-navy sm:text-5xl">Perguntas frequentes</h1>
          <p className="mx-auto mt-4 max-w-xl text-lg text-muted">Respostas rápidas sobre os 4 Ps, o diagnóstico, os cursos e a plataforma.</p>
        </Container>
      </section>

      <Section tone="canvas" className="!pt-10">
        <div className="mx-auto max-w-3xl">
          <div className="flex flex-wrap justify-center gap-2" role="tablist" aria-label="Temas">
            {FAQ_SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active === s.id}
                onClick={() => setActive(s.id)}
                className={cn('rounded-full px-4 py-2 text-sm font-semibold ring-1 transition-colors',
                  active === s.id ? 'bg-navy text-white ring-navy' : 'bg-white text-ink ring-line hover:ring-brand-300')}
              >
                {s.title}
              </button>
            ))}
          </div>
          <div role="tabpanel" className="mt-8">
            <Accordion key={section.id} items={section.items} defaultOpenFirst />
          </div>

          <div className="mt-12 flex flex-col items-center gap-4 rounded-3xl bg-white p-8 text-center ring-1 ring-line">
            <MessageCircle className="size-8 text-brand-600" aria-hidden />
            <p className="font-display text-xl font-bold text-navy">Não encontrou a sua resposta?</p>
            <div className="flex flex-wrap justify-center gap-3">
              <Button href={whatsappLink('Olá! Tenho uma dúvida sobre a Easy4RH.')} target="_blank" rel="noopener noreferrer">Chamar no WhatsApp</Button>
              <Button to={PATHS.contato} variant="secondary">Enviar mensagem</Button>
            </div>
          </div>
        </div>
      </Section>
    </>
  )
}
