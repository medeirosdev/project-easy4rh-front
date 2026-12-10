import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { legacyTarget } from '../routes/paths'

/**
 * Devolve uma função com a assinatura antiga `navigate(page, data)`,
 * usada pelas telas que ainda não foram migradas para o React Router.
 */
export function useLegacyNavigate() {
  const navigate = useNavigate()
  return useCallback((page, data) => {
    const { to, state } = legacyTarget(page, data)
    navigate(to, state ? { state } : undefined)
  }, [navigate])
}
