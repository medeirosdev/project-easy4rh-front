// ============================================================
// Mapa central de URLs do site. Use sempre estas funções/constantes
// em vez de escrever caminhos soltos nos componentes.
// ============================================================

export const PATHS = {
  home: '/',
  sobre: '/sobre',
  pilar: (key) => `/servicos/${key}`,
  treinamentos: '/treinamentos',
  trilhas: '/trilhas',
  easyPlus: '/easy-plus',
  diagnostico: '/diagnostico',
  faq: '/faq',
  contato: '/#contato',
  vagas: '/vagas',
  vaga: (id) => `/vagas/${id}`,
  curso: (id) => `/cursos/${id}`,
  plataforma: '/plataforma',
  empresa: (id) => `/empresas/${id}`,
  login: '/entrar',
  cadastro: '/cadastro',
  painelCandidato: '/painel/candidato',
  painelRecrutador: '/painel/recrutador',
  admin: '/admin',
  adminDashboard: '/admin-dashboard',
}

const PILLAR_KEYS = ['pessoas', 'processos', 'performance', 'prevencao']

/** Painel certo para cada papel de usuário. */
export function dashboardPathFor(user) {
  if (!user) return PATHS.login
  if (user.role === 'ADMIN') return PATHS.adminDashboard
  if (['RECRUITER', 'INSTRUCTOR', 'RECRUITER_INSTRUCTOR'].includes(user.role)) return PATHS.painelRecrutador
  return PATHS.painelCandidato
}

/**
 * Converte a navegação antiga `navigate('nome-da-pagina', dados)` em
 * { to, state } do React Router. Mantém as telas ainda não migradas
 * (painéis, vagas, login) funcionando sem reescrevê-las.
 */
export function legacyTarget(page, data = null) {
  if (typeof page === 'string' && page.startsWith('curso-')) {
    return { to: PATHS.curso(page.slice('curso-'.length)) }
  }
  if (PILLAR_KEYS.includes(page)) return { to: PATHS.pilar(page) }

  switch (page) {
    case 'home':
    case 'em-construcao':
      return { to: PATHS.home }
    case 'login':
    case 'consultoria-login':
      return { to: PATHS.login }
    case 'register':
      return { to: PATHS.cadastro }
    case 'vagas': {
      // Dados sem id são uma busca vinda de outra tela: vira query string (/vagas?q=…&cidade=…)
      const search = data && typeof data === 'object' && !data.id ? data : null
      const qs = new URLSearchParams()
      if (search?.keyword) qs.set('q', search.keyword)
      if (search?.location) qs.set('cidade', search.location)
      const query = qs.toString()
      return { to: query ? `${PATHS.vagas}?${query}` : PATHS.vagas }
    }
    case 'job-detail':
      return data?.id ? { to: PATHS.vaga(data.id), state: { job: data } } : { to: PATHS.vagas }
    case 'empresa': {
      const id = data?.id || data?.companyId
      return id ? { to: PATHS.empresa(id), state: { company: data } } : { to: PATHS.vagas }
    }
    case 'treinamentos':
      return { to: PATHS.treinamentos }
    case 'plataforma':
      return { to: PATHS.plataforma }
    case 'sobre':
      return { to: PATHS.sobre }
    case 'faq':
      return { to: PATHS.faq }
    case 'servicos':
      return { to: '/#servicos' }
    case 'fale-conosco':
      return { to: PATHS.contato }
    case 'dashboard-candidato':
      return { to: PATHS.painelCandidato }
    case 'dashboard-recrutador':
      return { to: PATHS.painelRecrutador }
    case 'admin':
      return { to: PATHS.admin }
    case 'admin-dashboard':
      return { to: PATHS.adminDashboard }
    default:
      return { to: PATHS.home }
  }
}
