// Adaptadores entre o React Router e as telas antigas, que recebem
// dados por props (job, courseId, company...) e navegam por nome de página.
import { Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { PATHS, legacyTarget } from './paths'
import LegacyPage from '../layouts/LegacyPage'
import HomePage from '../pages/public/HomePage'
import CursoDetailPage from '../pages/CursoDetailPage'

/** Exige login; sem sessão, manda para /entrar. */
export function RequireAuth({ children }) {
  const { user } = useAuth()
  const location = useLocation()
  if (!user) return <Navigate to={PATHS.login} replace state={{ from: location.pathname }} />
  return children
}

/** Página simples com título, para telas antigas que não definem o próprio. */
export function Legacy({ title, render }) {
  useDocumentTitle(title)
  return <LegacyPage render={render} />
}

/** Mantém funcionando os links antigos do site: /?job=<id> e /?page=<nome>. */
export function HomeRoute() {
  const [params] = useSearchParams()
  const job = params.get('job')
  if (job) return <Navigate to={PATHS.vaga(job)} replace />
  const page = params.get('page')
  if (page && page !== 'home') return <Navigate to={legacyTarget(page).to} replace />
  return <HomePage />
}

export function CursoRoute() {
  const { id } = useParams()
  useDocumentTitle('Curso')
  return <LegacyPage render={(navigate) => <CursoDetailPage key={id} courseId={id} navigate={navigate} />} />
}
