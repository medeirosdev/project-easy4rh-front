import { useCallback, useEffect, useRef, useState } from 'react'
import { jobsApi } from '../services/api'
import { normalizeJob } from '../context/JobsContext'

const PAGE_SIZE = 12
const listOf = (data) => (Array.isArray(data) ? data : data?.data || data?.jobs || [])

/**
 * Busca de vagas no servidor. Refaz a busca sempre que `filters` muda
 * (compare por valor: passe um objeto memoizado ou estável) e descarta
 * respostas que chegaram depois de uma busca mais nova.
 */
export function useJobSearch(filters) {
  const [state, setState] = useState({ jobs: [], meta: null, status: 'loading', error: null })
  const [loadingMore, setLoadingMore] = useState(false)
  const requestId = useRef(0)
  const key = JSON.stringify(filters)

  const run = useCallback(() => {
    const id = ++requestId.current
    setState((s) => ({ ...s, status: 'loading', error: null }))
    jobsApi.list({ ...JSON.parse(key), page: 1, limit: PAGE_SIZE })
      .then((data) => {
        if (id !== requestId.current) return
        setState({ jobs: listOf(data).map(normalizeJob), meta: data?.meta || null, status: 'ready', error: null })
      })
      .catch((err) => {
        if (id !== requestId.current) return
        setState({ jobs: [], meta: null, status: 'error', error: err.message || 'Não foi possível carregar as vagas.' })
      })
  }, [key])

  useEffect(() => { run() }, [run])

  const loadMore = useCallback(async () => {
    const { meta } = state
    if (!meta || meta.page >= meta.totalPages || loadingMore) return
    const id = requestId.current
    setLoadingMore(true)
    try {
      const data = await jobsApi.list({ ...JSON.parse(key), page: meta.page + 1, limit: PAGE_SIZE })
      if (id !== requestId.current) return
      setState((s) => {
        const seen = new Set(s.jobs.map((j) => j.id))
        const next = listOf(data).filter((j) => !seen.has(j.id)).map((j, i) => normalizeJob(j, s.jobs.length + i))
        return { ...s, jobs: [...s.jobs, ...next], meta: data?.meta || s.meta }
      })
    } catch {
      // mantém o que já foi carregado; o botão continua disponível para nova tentativa
    } finally {
      setLoadingMore(false)
    }
  }, [key, state, loadingMore])

  const total = state.meta?.total ?? state.jobs.length
  const hasMore = !!state.meta && state.meta.page < state.meta.totalPages

  return { ...state, total, hasMore, loadingMore, loadMore, retry: run }
}
