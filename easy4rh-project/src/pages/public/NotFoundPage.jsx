import { Compass } from 'lucide-react'
import { useDocumentTitle } from '../../hooks/useDocumentTitle'
import { PATHS } from '../../routes/paths'
import { Button, Container } from '../../components/ui'

export default function NotFoundPage() {
  useDocumentTitle('Página não encontrada')
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <Compass className="size-12 text-brand-500" aria-hidden />
      <h1 className="mt-6 font-display text-4xl font-bold text-navy">Página não encontrada</h1>
      <p className="mt-3 max-w-md text-muted">O endereço pode ter mudado ou não existir mais.</p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Button to={PATHS.home}>Ir para o início</Button>
        <Button to={PATHS.faq} variant="secondary">Ver perguntas frequentes</Button>
      </div>
    </Container>
  )
}
