// ============================================================
// Painel da empresa (recrutador / instrutor).
// A seção ativa fica na URL (?secao=candidatos&vaga=…), então dá para
// recarregar, voltar no navegador e compartilhar o link de uma tela.
// ============================================================

import { useCallback } from 'react'
import { Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { Briefcase, Building2, FileText, GraduationCap, LayoutDashboard, PlusCircle, Sparkles, Users } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext'
import { useDocumentTitle } from '../../../hooks/useDocumentTitle'
import { PATHS, dashboardPathFor } from '../../../routes/paths'
import DashboardShell from '../../../components/dashboard/DashboardShell'
import { FeedbackProvider } from '../../../components/dashboard/feedback'
import { Notice } from '../../../components/dashboard/kit'
import { RecruiterProvider, useRecruiter } from './RecruiterData'
import OverviewSection from './OverviewSection'
import JobEditor from './JobEditor'
import JobsSection from './JobsSection'
import PipelineSection from './PipelineSection'
import TalentsSection from './TalentsSection'
import CompanySection from './CompanySection'
import DocumentsSection from './DocumentsSection'
import CoursesSection from './CoursesSection'

const ALLOWED = ['RECRUITER', 'INSTRUCTOR', 'RECRUITER_INSTRUCTOR', 'ADMIN']
const TEACHERS = ['INSTRUCTOR', 'RECRUITER_INSTRUCTOR', 'ADMIN']
const ROLE_LABEL = { RECRUITER: 'Recrutador(a)', INSTRUCTOR: 'Instrutor(a)', RECRUITER_INSTRUCTOR: 'Recrutador(a) e instrutor(a)', ADMIN: 'Administrador(a)' }

export default function RecruiterDashboard() {
  const { user } = useAuth()
  if (!user) return <Navigate to={PATHS.login} replace />
  if (!ALLOWED.includes(user.role)) return <Navigate to={dashboardPathFor(user)} replace />
  return (
    <FeedbackProvider>
      <RecruiterProvider user={user}>
        <Dashboard />
      </RecruiterProvider>
    </FeedbackProvider>
  )
}

function Dashboard() {
  const { user, logout } = useAuth()
  const { canRecruit, stats, jobs } = useRecruiter()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const canTeach = TEACHERS.includes(user.role)
  const isInstructorOnly = !canRecruit

  const nav = [
    { id: 'inicio', label: 'Início', icon: LayoutDashboard },
    ...(canRecruit ? [
      { id: 'nova-vaga', label: 'Publicar vaga', icon: PlusCircle, group: 'Recrutamento' },
      { id: 'vagas', label: 'Minhas vagas', icon: Briefcase, group: 'Recrutamento', badge: jobs.length || null },
      { id: 'candidatos', label: 'Candidatos', icon: Users, group: 'Recrutamento', badge: stats.toReview || null, badgeTone: 'alert' },
      { id: 'talentos', label: 'Banco de talentos', icon: Sparkles, group: 'Recrutamento' },
      { id: 'empresa', label: 'Minha empresa', icon: Building2, group: 'Empresa' },
      { id: 'documentos', label: 'Documentos', icon: FileText, group: 'Empresa' },
    ] : []),
    ...(canTeach ? [{ id: 'cursos', label: 'Meus cursos', icon: GraduationCap, group: 'Educação' }] : []),
  ]

  const requested = params.get('secao')
  const section = nav.some((n) => n.id === requested) ? requested : 'inicio'
  useDocumentTitle(nav.find((n) => n.id === section)?.label || 'Painel')

  /** Troca de seção guardando no histórico; `extra` vira query (?vaga=…). */
  const go = useCallback((id, extra = {}) => {
    const next = new URLSearchParams({ secao: id })
    for (const [k, v] of Object.entries(extra)) if (v) next.set(k, v)
    setParams(next)
    window.scrollTo(0, 0)
  }, [setParams])

  const pending = ['RECRUITER', 'INSTRUCTOR', 'RECRUITER_INSTRUCTOR'].includes(user.role) && user.approved === false
  const banner = pending && (
    <Notice tone="warning" className="mb-6" title="Sua conta está em análise">
      Você já pode cadastrar a empresa e preparar vagas e cursos como rascunho. Publicar e gerenciar candidaturas fica liberado assim que a equipe da Easy4RH aprovar sua conta.
    </Notice>
  )

  let content
  switch (section) {
    case 'nova-vaga':
      content = <JobEditor key={`${params.get('editar')}-${params.get('modelo')}`} editId={params.get('editar')} templateId={params.get('modelo')} onNavigate={go} />
      break
    case 'vagas': content = <JobsSection onNavigate={go} />; break
    case 'candidatos':
      content = <PipelineSection jobFilter={params.get('vaga')} onJobFilter={(id) => go('candidatos', { vaga: id })} onNavigate={go} />
      break
    case 'talentos': content = <TalentsSection onNavigate={go} />; break
    case 'empresa': content = <CompanySection />; break
    case 'documentos': content = <DocumentsSection onNavigate={go} />; break
    case 'cursos': content = <CoursesSection />; break
    default: content = <OverviewSection onNavigate={go} isInstructorOnly={isInstructorOnly} canTeach={canTeach} />
  }

  return (
    <DashboardShell
      nav={nav}
      active={section}
      onNavigate={(id) => go(id)}
      user={user}
      roleLabel={ROLE_LABEL[user.role]}
      isAdmin={user.role === 'ADMIN'}
      onLogout={() => { logout(); navigate(PATHS.home) }}
      banner={banner}
    >
      {content}
    </DashboardShell>
  )
}
