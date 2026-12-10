import { lazy, Suspense, useEffect } from 'react'
import { Outlet, Route, Routes, useLocation } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import { JobsProvider } from './context/JobsContext'
import { useLegacyNavigate } from './hooks/useLegacyNavigate'
import ScrollManager from './components/layout/ScrollManager'
import ErrorBoundary from './components/layout/ErrorBoundary'
import PublicLayout from './layouts/PublicLayout'
import { CursoRoute, HomeRoute, Legacy, RequireAuth } from './routes/legacyRoutes'

// Site público (novo)
import SobrePage from './pages/public/SobrePage'
import PilarPage from './pages/public/PilarPage'
import TreinamentosPage from './pages/public/TreinamentosPage'
import TrilhasPage from './pages/public/TrilhasPage'
import EasyPlusPage from './pages/public/EasyPlusPage'
import DiagnosticoPage from './pages/public/DiagnosticoPage'
import FAQPage from './pages/public/FAQPage'
import VagasPage from './pages/public/VagasPage'
import VagaPage from './pages/public/VagaPage'
import EmpresaPage from './pages/public/EmpresaPage'
import NotFoundPage from './pages/public/NotFoundPage'

// Telas ainda no formato antigo (migração na próxima etapa)
import ConsultoriaLoginPage from './pages/ConsultoriaLoginPage'
import RegisterPage from './pages/RegisterPage'

// Telas pesadas carregadas sob demanda (não entram no carregamento do site público)
const PlataformaPage = lazy(() => import('./pages/PlataformaPage'))
const CandidatoDashboard = lazy(() => import('./pages/CandidatoDashboard'))
const RecrutadorDashboard = lazy(() => import('./pages/RecrutadorDashboard'))
const AdminAuditPage = lazy(() => import('./pages/AdminAuditPage'))
const AdminDashboardPage = lazy(() => import('./pages/AdminDashboardPage'))

const PageSpinner = () => (
  <div className="mx-auto my-24 size-10 animate-spin rounded-full border-4 border-brand-100 border-t-brand-600" role="status" aria-label="Carregando" />
)

/** Permite ao AuthContext mandar para o login quando a sessão expira. */
function AuthNavigationBridge() {
  const { setNavigate } = useAuth()
  const navigate = useLegacyNavigate()
  useEffect(() => { setNavigate(navigate) }, [navigate, setNavigate])
  return null
}

/** Telas sem navbar/rodapé do site (painéis e admin). */
function BareLayout() {
  const { pathname } = useLocation()
  return <ErrorBoundary key={pathname}><Outlet /></ErrorBoundary>
}

export default function App() {
  return (
    <AuthProvider>
      <JobsProvider>
        <AuthNavigationBridge />
        <ScrollManager />
        <Suspense fallback={<PageSpinner />}>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomeRoute />} />
            <Route path="sobre" element={<SobrePage />} />
            <Route path="servicos/:pilar" element={<PilarPage />} />
            <Route path="treinamentos" element={<TreinamentosPage />} />
            <Route path="trilhas" element={<TrilhasPage />} />
            <Route path="easy-plus" element={<EasyPlusPage />} />
            <Route path="diagnostico" element={<DiagnosticoPage />} />
            <Route path="faq" element={<FAQPage />} />
            <Route path="vagas" element={<VagasPage />} />
            <Route path="vagas/:id" element={<VagaPage />} />
            <Route path="cursos/:id" element={<CursoRoute />} />
            <Route path="empresas/:id" element={<EmpresaPage />} />
            <Route path="entrar" element={<Legacy title="Entrar" render={(nav) => <ConsultoriaLoginPage navigate={nav} />} />} />
            <Route path="cadastro" element={<Legacy title="Criar conta" render={(nav) => <RegisterPage navigate={nav} />} />} />
            <Route path="plataforma" element={<Legacy title="Meus cursos" render={(nav) => <PlataformaPage navigate={nav} />} />} />
            <Route path="*" element={<NotFoundPage />} />
          </Route>

          <Route element={<BareLayout />}>
            <Route path="painel/candidato" element={
              <RequireAuth><Legacy title="Meu painel" render={(nav) => <CandidatoDashboard navigate={nav} />} /></RequireAuth>
            } />
            <Route path="painel/recrutador" element={
              <RequireAuth><Legacy title="Painel da empresa" render={(nav) => <RecrutadorDashboard navigate={nav} />} /></RequireAuth>
            } />
            <Route path="admin" element={<Legacy title="Auditoria" render={(nav) => <AdminAuditPage navigate={nav} />} />} />
            <Route path="admin-dashboard" element={<Legacy title="Admin" render={(nav) => <AdminDashboardPage navigate={nav} />} />} />
          </Route>
        </Routes>
        </Suspense>
      </JobsProvider>
    </AuthProvider>
  )
}
