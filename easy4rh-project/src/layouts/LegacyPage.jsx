import { useLegacyNavigate } from '../hooks/useLegacyNavigate'

/**
 * Envolve telas antigas (estilos inline e `navigate('pagina')`) para que
 * funcionem dentro do React Router sem reescrita. Ver `.legacy-page` no index.css.
 *
 *   <LegacyPage render={(navigate) => <VagasPage navigate={navigate} />} />
 */
export default function LegacyPage({ render }) {
  const navigate = useLegacyNavigate()
  return (
    <div className="legacy-page" style={{ background: '#f8fafc', minHeight: '100%' }}>
      {render(navigate)}
    </div>
  )
}
