// ============================================================
// Vocabulário de vagas: rótulos dos enums da API, filtros da busca,
// ordenações e pequenos formatadores usados nas telas de vagas.
// ============================================================

import { locationTypeMap, experienceLevelMap, contractTypeMap } from '../../context/JobsContext'

const toOptions = (map) => Object.entries(map).map(([value, label]) => ({ value, label }))

/**
 * Grupos de filtro. `param` é o nome na URL (/vagas?modalidade=REMOTE),
 * `api` é o nome que o back-end espera em GET /jobs.
 */
export const FILTER_GROUPS = [
  { param: 'modalidade', api: 'locationType', label: 'Modalidade', options: toOptions(locationTypeMap) },
  { param: 'contrato', api: 'contractType', label: 'Contrato', options: toOptions(contractTypeMap) },
  { param: 'nivel', api: 'experienceLevel', label: 'Experiência', options: toOptions(experienceLevelMap) },
]

export const SORTS = [
  { value: 'recentes', label: 'Mais recentes', orderBy: 'createdAt', order: 'desc' },
  { value: 'maior-salario', label: 'Maior salário', orderBy: 'salaryMin', order: 'desc' },
  { value: 'menor-salario', label: 'Menor salário', orderBy: 'salaryMin', order: 'asc' },
  { value: 'populares', label: 'Mais vistas', orderBy: 'views', order: 'desc' },
  { value: 'a-z', label: 'Título (A–Z)', orderBy: 'title', order: 'asc' },
]

export const UFS = [
  'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 'MT', 'MS', 'MG', 'PA',
  'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO',
]

export const COMPANY_SIZES = {
  STARTUP: '1 a 10 pessoas',
  SMALL: '11 a 50 pessoas',
  MEDIUM: '51 a 200 pessoas',
  LARGE: '201 a 1.000 pessoas',
  ENTERPRISE: 'Mais de 1.000 pessoas',
}

export const FREELANCE_PAYMENT = { POR_HORA: 'Por hora', VALOR_FIXO: 'Valor fixo', POR_ENTREGA: 'Por entrega' }

/** Cor de destaque por modalidade (chips e ícones). */
export const MODALITY_TONE = {
  Presencial: 'bg-sky-50 text-sky-700 ring-sky-100',
  Remoto: 'bg-emerald-50 text-emerald-700 ring-emerald-100',
  Híbrido: 'bg-violet-50 text-violet-700 ring-violet-100',
}

/** Lê os filtros da URL num objeto simples. */
export function readSearch(params) {
  const out = {
    q: params.get('q') || '',
    cidade: params.get('cidade') || '',
    uf: params.get('uf') || '',
    ordem: SORTS.some((s) => s.value === params.get('ordem')) ? params.get('ordem') : 'recentes',
  }
  for (const g of FILTER_GROUPS) {
    const v = params.get(g.param)
    out[g.param] = g.options.some((o) => o.value === v) ? v : ''
  }
  return out
}

/** Converte os filtros da URL nos parâmetros de GET /jobs. */
export function toApiFilters(search) {
  const sort = SORTS.find((s) => s.value === search.ordem) || SORTS[0]
  const api = {
    search: search.q || undefined,
    city: search.cidade || undefined,
    state: search.uf || undefined,
    orderBy: sort.orderBy,
    order: sort.order,
  }
  for (const g of FILTER_GROUPS) if (search[g.param]) api[g.api] = search[g.param]
  return api
}

/** Quantos filtros (além da busca e da ordenação) estão ativos. */
export function countActiveFilters(search) {
  return FILTER_GROUPS.filter((g) => search[g.param]).length + (search.uf ? 1 : 0)
}

// ── Formatadores ─────────────────────────────────────────────

export const companyOf = (job) => (job && typeof job.company === 'object' && job.company) || null
export const companyName = (job) => companyOf(job)?.name || (typeof job?.company === 'string' ? job.company : '') || 'Empresa'
export const companyId = (job) => companyOf(job)?.id || null

const DAY = 86_400_000

export function timeAgo(date) {
  if (!date) return ''
  const days = Math.floor((Date.now() - new Date(date).getTime()) / DAY)
  if (days <= 0) return 'hoje'
  if (days === 1) return 'ontem'
  if (days < 7) return `há ${days} dias`
  if (days < 30) { const w = Math.floor(days / 7); return `há ${w} ${w === 1 ? 'semana' : 'semanas'}` }
  const m = Math.floor(days / 30)
  return m < 12 ? `há ${m} ${m === 1 ? 'mês' : 'meses'}` : 'há mais de um ano'
}

/** Vaga publicada nos últimos 3 dias. */
export const isNew = (job) => {
  const d = job?.publishedAt || job?.createdAt
  return !!d && Date.now() - new Date(d).getTime() < 3 * DAY
}

export const hasSalary = (job) => !!job?.salary && job.salary !== 'A combinar'

/** Monta a URL de compartilhamento da vaga. */
export const jobUrl = (id) => `${window.location.origin}/vagas/${id}`
