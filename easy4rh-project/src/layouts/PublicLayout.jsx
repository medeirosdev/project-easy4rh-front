import { Outlet, useLocation } from 'react-router-dom'
import ErrorBoundary from '../components/layout/ErrorBoundary'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'

/** Páginas do site público: navegação, conteúdo e rodapé. */
export default function PublicLayout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#conteudo" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-white focus:px-4 focus:py-2 focus:shadow-lift">
        Pular para o conteúdo
      </a>
      <Navbar />
      <main id="conteudo" className="flex-1">
        <ErrorBoundary key={pathname}>
          <Outlet />
        </ErrorBoundary>
      </main>
      <Footer />
    </div>
  )
}
