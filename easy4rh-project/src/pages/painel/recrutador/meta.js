// Vocabulário do painel da empresa: rótulos dos enums da API e formatadores.
import { Building2, CheckSquare, CircleDot, Home, Laptop, MessageSquareText, ToggleLeft } from 'lucide-react'

export const JOB_STATUS = {
  PUBLISHED: { label: 'Aberta', color: '#16a34a' },
  PAUSED: { label: 'Pausada', color: '#d97706' },
  DRAFT: { label: 'Rascunho', color: '#64748b' },
  CLOSED: { label: 'Encerrada', color: '#94a3b8' },
  FILLED: { label: 'Preenchida', color: '#0ea5e9' },
}

export const LOCATION_TYPES = [
  { value: 'ON_SITE', label: 'Presencial', hint: 'Na loja ou escritório', icon: Building2 },
  { value: 'HYBRID', label: 'Híbrido', hint: 'Parte presencial, parte remota', icon: Home },
  { value: 'REMOTE', label: 'Remoto', hint: 'De qualquer lugar', icon: Laptop },
]

export const LEVELS = [
  { value: 'INTERN', label: 'Estágio' },
  { value: 'NO_EXPERIENCE', label: 'Sem experiência' },
  { value: 'UP_TO_1_YEAR', label: 'Até 1 ano' },
  { value: 'TWO_YEARS_PLUS', label: '2 anos ou mais' },
  { value: 'JUNIOR', label: 'Júnior' },
  { value: 'MID', label: 'Pleno' },
  { value: 'SENIOR', label: 'Sênior' },
  { value: 'LEAD', label: 'Liderança' },
  { value: 'MANAGER', label: 'Gerência' },
]

export const CONTRACTS = [
  { value: 'CLT', label: 'CLT' },
  { value: 'PJ', label: 'PJ' },
  { value: 'INTERNSHIP', label: 'Estágio' },
  { value: 'TEMPORARY', label: 'Temporário' },
  { value: 'FREELANCE', label: 'Freelance' },
]

export const OPENING_REASONS = [
  { value: 'REPLACEMENT', label: 'Substituição' },
  { value: 'TEAM_GROWTH', label: 'Aumento de equipe' },
]

export const FREELANCE_PAYMENTS = [
  { value: 'POR_HORA', label: 'Por hora' },
  { value: 'VALOR_FIXO', label: 'Valor fixo' },
  { value: 'POR_ENTREGA', label: 'Por entrega' },
]

export const QUESTION_TYPES = [
  { value: 'YES_NO', label: 'Sim ou não', icon: ToggleLeft },
  { value: 'SINGLE_CHOICE', label: 'Escolha única', icon: CircleDot },
  { value: 'MULTIPLE_CHOICE', label: 'Várias opções', icon: CheckSquare },
  { value: 'TEXT', label: 'Resposta livre', icon: MessageSquareText },
]

/** Perguntas prontas mais comuns no varejo (o recrutador pode editar). */
export const QUESTION_TEMPLATES = [
  {
    question: 'Você tem disponibilidade para trabalhar aos fins de semana e feriados?',
    type: 'YES_NO', required: true,
    options: [{ label: 'Sim', score: 10 }, { label: 'Não', score: 0 }],
  },
  {
    question: 'Quanto tempo de experiência você tem no varejo?',
    type: 'SINGLE_CHOICE', required: true,
    options: [{ label: 'Nenhuma', score: 0 }, { label: 'Menos de 1 ano', score: 4 }, { label: '1 a 3 anos', score: 7 }, { label: 'Mais de 3 anos', score: 10 }],
  },
  {
    question: 'Em quais funções você já trabalhou?',
    type: 'MULTIPLE_CHOICE', required: false,
    options: [{ label: 'Vendas', score: 3 }, { label: 'Caixa', score: 3 }, { label: 'Estoque', score: 2 }, { label: 'Atendimento', score: 2 }],
  },
  {
    question: 'Qual é a sua escolaridade?',
    type: 'SINGLE_CHOICE', required: true,
    options: [{ label: 'Fundamental', score: 2 }, { label: 'Ensino médio', score: 6 }, { label: 'Superior (cursando ou completo)', score: 10 }],
  },
  { question: 'Qual é a sua pretensão salarial?', type: 'TEXT', required: false, options: [] },
]

export const COMPANY_SIZES = [
  { value: 'STARTUP', label: '1–10' },
  { value: 'SMALL', label: '11–50' },
  { value: 'MEDIUM', label: '51–200' },
  { value: 'LARGE', label: '201–1.000' },
  { value: 'ENTERPRISE', label: '1.000+' },
]

export const LEGAL_NATURES = [
  { value: 'PRIVATE', label: 'Privada' },
  { value: 'PUBLIC', label: 'Pública' },
  { value: 'NGO', label: 'ONG' },
  { value: 'COOPERATIVE', label: 'Cooperativa' },
  { value: 'OTHER', label: 'Outra' },
]

export const DOC_CATEGORIES = [
  { value: 'OFFER_LETTER', label: 'Carta proposta', color: '#2f6fed' },
  { value: 'WORK_CONTRACT', label: 'Contrato de trabalho', color: '#0fa3a3' },
  { value: 'ADMISSION_DOCS', label: 'Documentos para admissão', color: '#8b5cf6' },
  { value: 'REGISTRATION_INFO', label: 'Ficha de registro', color: '#e27a0e' },
  { value: 'DRESS_CODE', label: 'Código de vestimenta', color: '#db2777' },
  { value: 'OTHER', label: 'Outro', color: '#64748b' },
]

export const DOC_STATUS = {
  PENDING: { label: 'Aguardando', color: '#d97706' },
  VIEWED: { label: 'Visualizado', color: '#2f6fed' },
  SIGNED: { label: 'Assinado', color: '#16a34a' },
  REJECTED: { label: 'Recusado', color: '#dc2626' },
}

export const COURSE_LEVELS = [
  { value: 'BEGINNER', label: 'Iniciante' },
  { value: 'INTERMEDIATE', label: 'Intermediário' },
  { value: 'ADVANCED', label: 'Avançado' },
]

export const COURSE_STATUS = {
  DRAFT: { label: 'Rascunho', color: '#64748b' },
  PUBLISHED: { label: 'Publicado', color: '#16a34a' },
  ARCHIVED: { label: 'Arquivado', color: '#d97706' },
}

export const labelOf = (list, value) => list.find((o) => o.value === value)?.label || ''

const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })
export const formatBRL = (n) => (n === '' || n == null || Number.isNaN(Number(n)) ? '' : brl.format(Number(n)))

/** "3500" → "3.500" para exibir no campo de salário. */
export const formatThousands = (digits) => (digits ? Number(digits).toLocaleString('pt-BR') : '')
export const onlyDigits = (v) => String(v ?? '').replace(/\D/g, '').slice(0, 9)

export function salaryText({ salaryMin, salaryMax, hideSalary }) {
  if (hideSalary) return 'A combinar'
  const min = Number(salaryMin) || 0
  const max = Number(salaryMax) || 0
  if (min && max) return min === max ? formatBRL(min) : `${formatBRL(min)} – ${formatBRL(max)}`
  if (min) return `A partir de ${formatBRL(min)}`
  if (max) return `Até ${formatBRL(max)}`
  return 'A combinar'
}

export const fmtDate = (d) => (d ? new Date(d).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short', year: 'numeric' }) : '')

export function daysSince(d) {
  if (!d) return null
  return Math.max(0, Math.floor((Date.now() - new Date(d).getTime()) / 86_400_000))
}

export function relativeDays(d) {
  const n = daysSince(d)
  if (n == null) return ''
  if (n === 0) return 'hoje'
  if (n === 1) return 'ontem'
  if (n < 30) return `há ${n} dias`
  const m = Math.floor(n / 30)
  return m < 12 ? `há ${m} ${m === 1 ? 'mês' : 'meses'}` : 'há mais de um ano'
}

/** Garante https:// em links digitados sem protocolo. */
export function normalizeUrl(v) {
  const s = String(v || '').trim()
  if (!s) return ''
  return /^https?:\/\//i.test(s) ? s : `https://${s}`
}
