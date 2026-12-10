import { useEffect } from 'react'

const SUFFIX = 'Easy4RH'

/** Define o título da aba. Passe null enquanto os dados carregam. */
export function useDocumentTitle(title) {
  useEffect(() => {
    if (title === null) return
    document.title = title ? `${title} — ${SUFFIX}` : `${SUFFIX} — Gestão de pessoas estratégica para o varejo`
  }, [title])
}
