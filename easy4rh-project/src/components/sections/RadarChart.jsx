// Radar de 4 eixos (Pessoas no topo, depois sentido horário).
// values: números de 1 a 5 (ou null). colors: cor de cada eixo.

const ANGLES = [-90, 0, 90, 180]
const C = 130
const R = 95

const point = (i, v) => {
  const a = (ANGLES[i] * Math.PI) / 180
  const r = ((Math.max(1, v) - 1) / 4) * R
  return [C + r * Math.cos(a), C + r * Math.sin(a)]
}

export default function RadarChart({ values, labels, colors, className, showLabels = true, title = 'Radar dos 4 Ps' }) {
  const rings = [2, 3, 4, 5].map((v) => [0, 1, 2, 3].map((i) => point(i, v).join(',')).join(' '))
  const poly = values.map((v, i) => point(i, v ?? 1).join(',')).join(' ')
  const labelPos = [[C, 14, 'middle'], [C + 106, C + 4, 'start'], [C, 264, 'middle'], [C - 106, C + 4, 'end']]
  return (
    <svg viewBox="-50 0 360 274" role="img" aria-label={title} className={className}>
      {rings.map((pts, i) => <polygon key={i} points={pts} fill="none" stroke="var(--color-line)" />)}
      {[0, 1, 2, 3].map((i) => {
        const [x, y] = point(i, 5)
        return <line key={i} x1={C} y1={C} x2={x} y2={y} stroke="var(--color-line)" />
      })}
      <polygon points={poly} fill="rgb(47 111 237 / 0.16)" stroke="var(--color-brand-500)" strokeWidth="2" strokeLinejoin="round" />
      {values.map((v, i) => {
        const [x, y] = point(i, v ?? 1)
        return <circle key={i} cx={x} cy={y} r="5.5" fill={colors[i]} stroke="white" strokeWidth="2" />
      })}
      {showLabels && labels.map((l, i) => (
        <text key={l} x={labelPos[i][0]} y={labelPos[i][1]} textAnchor={labelPos[i][2]} fontSize="13" fontWeight="600" fill="var(--color-ink)">{l}</text>
      ))}
    </svg>
  )
}
