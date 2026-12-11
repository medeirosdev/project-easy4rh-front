// ============================================================
// Dados do painel da empresa: empresa, vagas e candidaturas.
// Um único provider carrega tudo e expõe ações (pausar vaga, mover
// candidato de etapa…) para as seções, que só leem daqui.
// ============================================================

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { applicationsApi, companiesApi, jobsApi } from '../../../services/api'
import { normalizeStage } from '../../../utils/applicationStages'

const Ctx = createContext(null)
export const useRecruiter = () => useContext(Ctx)
/** Exposto para testes/visualização com dados prontos. */
export const RecruiterContext = Ctx

/** Agrupa as respostas (uma linha por opção marcada) por pergunta. */
function groupAnswers(rows = []) {
  const byQuestion = new Map()
  for (const row of rows) {
    const q = row.question || {}
    const key = row.questionId || q.id
    if (!byQuestion.has(key)) {
      byQuestion.set(key, { id: key, question: q.question || 'Pergunta', type: q.type, order: q.order ?? 0, values: [], score: 0, hasScore: false })
    }
    const item = byQuestion.get(key)
    if (row.option) {
      item.values.push(row.option.label)
      if (row.option.score != null) { item.score += Number(row.option.score) || 0; item.hasScore = true }
    }
    if (row.textAnswer) item.values.push(row.textAnswer)
  }
  return [...byQuestion.values()].sort((a, b) => a.order - b.order)
}

function normalizeApplication(app, job) {
  const profile = app.candidate?.candidateProfile || {}
  const name = profile.fullName || app.candidate?.email || 'Candidato'
  return {
    id: app.id,
    candidateId: app.candidate?.id || app.candidateId || null,
    name,
    email: app.candidate?.email || null,
    phone: profile.phone || null,
    whatsapp: profile.whatsapp || null,
    city: profile.city || null,
    state: profile.state || null,
    location: [profile.city, profile.state].filter(Boolean).join(', ') || null,
    headline: profile.headline || null,
    linkedin: profile.linkedinUrl || null,
    resumeFileName: profile.resumeFileName || null,
    profileId: profile.id || null,
    jobId: job.id,
    jobTitle: job.title,
    createdAt: app.createdAt,
    stage: normalizeStage(app.stage || 'APPLIED'),
    fit: app.adherencePercent ?? null,
    score: app.screeningScore ?? null,
    maxScore: app.screeningMaxScore ?? null,
    answers: groupAnswers(app.answers),
  }
}

const RECRUITING_ROLES = ['RECRUITER', 'RECRUITER_INSTRUCTOR', 'ADMIN']

export function RecruiterProvider({ user, children }) {
  const canRecruit = RECRUITING_ROLES.includes(user?.role)

  const [company, setCompany] = useState(null)
  const [companyStatus, setCompanyStatus] = useState('loading')
  const [jobs, setJobs] = useState([])
  const [jobsStatus, setJobsStatus] = useState(canRecruit ? 'loading' : 'idle')
  const [applications, setApplications] = useState([])
  const [appsStatus, setAppsStatus] = useState(canRecruit ? 'loading' : 'idle')
  const [appsWarning, setAppsWarning] = useState('')
  const appsReq = useRef(0)

  const loadCompany = useCallback(async () => {
    setCompanyStatus('loading')
    try {
      setCompany((await companiesApi.mine()) || null)
      setCompanyStatus('ready')
    } catch {
      setCompanyStatus('error')
    }
  }, [])

  const loadApplications = useCallback(async (jobList) => {
    const req = ++appsReq.current
    setAppsStatus('loading')
    setAppsWarning('')
    let failed = 0
    const results = await Promise.all(jobList.map(async (job) => {
      try {
        const res = await applicationsApi.jobApplications(job.id)
        return (Array.isArray(res) ? res : res?.data || []).map((a) => normalizeApplication(a, job))
      } catch {
        failed++
        return []
      }
    }))
    if (req !== appsReq.current) return // resposta antiga
    setApplications(results.flat().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)))
    setAppsWarning(failed ? `Não conseguimos carregar os candidatos de ${failed === 1 ? 'uma vaga' : `${failed} vagas`}. Alguns podem não aparecer.` : '')
    setAppsStatus('ready')
  }, [])

  const loadJobs = useCallback(async ({ withApplications = true } = {}) => {
    if (!canRecruit) return
    setJobsStatus((s) => (s === 'ready' ? 'refreshing' : 'loading'))
    try {
      const res = await jobsApi.myJobs()
      const list = Array.isArray(res) ? res : res?.data || res?.jobs || []
      setJobs(list)
      setJobsStatus('ready')
      if (withApplications) loadApplications(list)
    } catch {
      setJobsStatus('error')
      setAppsStatus('ready')
    }
  }, [canRecruit, loadApplications])

  useEffect(() => { loadCompany() }, [loadCompany])
  useEffect(() => { loadJobs() }, [loadJobs])

  /** Muda o status da vaga (publish | pause | close) sem recarregar tudo. */
  const changeJobStatus = useCallback(async (jobId, action) => {
    const updated = await jobsApi[action](jobId)
    setJobs((prev) => prev.map((j) => (j.id === jobId ? { ...j, ...pickStatus(updated, action) } : j)))
  }, [])

  const removeJob = useCallback(async (jobId) => {
    await jobsApi.delete(jobId)
    setJobs((prev) => prev.filter((j) => j.id !== jobId))
  }, [])

  /** Move o candidato de etapa já na tela; desfaz se a API recusar. */
  const moveApplication = useCallback(async (appId, stage) => {
    let previous
    setApplications((prev) => prev.map((a) => {
      if (a.id !== appId) return a
      previous = a.stage
      return { ...a, stage }
    }))
    try {
      await applicationsApi.updateStatus(appId, stage)
    } catch (err) {
      setApplications((prev) => prev.map((a) => (a.id === appId ? { ...a, stage: previous } : a)))
      throw err
    }
  }, [])

  const stats = useMemo(() => {
    const weekAgo = Date.now() - 7 * 86_400_000
    return {
      openJobs: jobs.filter((j) => j.status === 'PUBLISHED').length,
      totalApps: applications.length,
      newThisWeek: applications.filter((a) => new Date(a.createdAt).getTime() > weekAgo).length,
      toReview: applications.filter((a) => a.stage === 'APPLIED').length,
      hired: applications.filter((a) => a.stage === 'HIRED').length,
    }
  }, [jobs, applications])

  const value = {
    user, canRecruit,
    company, companyStatus, setCompany, loadCompany,
    jobs, jobsStatus, loadJobs, setJobs, changeJobStatus, removeJob,
    applications, appsStatus, appsWarning, setAppsWarning, moveApplication,
    reloadApplications: () => loadApplications(jobs),
    stats,
  }
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

function pickStatus(updated, action) {
  const status = { publish: 'PUBLISHED', pause: 'PAUSED', close: 'CLOSED' }[action]
  return {
    status: updated?.status || status,
    ...(updated?.publishedAt && { publishedAt: updated.publishedAt }),
    ...(updated?.closedAt && { closedAt: updated.closedAt }),
  }
}

/** Abre o currículo (PDF protegido) numa nova aba. */
export async function openResume(profileId) {
  const base = import.meta.env.VITE_API_URL || 'http://localhost:3000'
  const token = localStorage.getItem('access_token')
  // Abre a aba já no clique (senão o bloqueador de pop-up barra) e carrega depois
  const tab = window.open('', '_blank')
  try {
    const res = await fetch(`${base}/candidate-profiles/${profileId}/resume`, { headers: { Authorization: `Bearer ${token}` } })
    if (!res.ok) throw new Error()
    const url = URL.createObjectURL(await res.blob())
    if (tab) tab.location.href = url
    else window.open(url, '_blank')
    setTimeout(() => URL.revokeObjectURL(url), 60_000)
  } catch {
    tab?.close()
    throw new Error('Não foi possível abrir o currículo. Tente novamente.')
  }
}
