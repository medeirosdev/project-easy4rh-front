import { Link } from 'react-router-dom'
import { PATHS } from '../../routes/paths'
import { PILARES } from '../../content/pilares'
import { cn } from '../ui/cn'

// ============================================================
// Os 4 Ps como peças de quebra-cabeça que se encaixam (mesma ideia
// das peças do logo). Cada peça leva à página do pilar.
// ============================================================

const S = 150 // lado de cada peça
const PAD = 12

/** Pontos (u ao longo da aresta, v para fora) de um encaixe clássico, simétrico. */
const KNOB = [
  ['L', [0.36, 0]],
  ['C', [0.4, 0], [0.43, 0.08], [0.39, 0.14]],
  ['C', [0.33, 0.24], [0.4, 0.33], [0.5, 0.33]],
  ['C', [0.6, 0.33], [0.67, 0.24], [0.61, 0.14]],
  ['C', [0.57, 0.08], [0.6, 0], [0.64, 0]],
]

/** Aresta de A até B; tab = +1 (encaixe para fora), -1 (para dentro) ou 0 (reta). */
function edge([ax, ay], [bx, by], tab) {
  if (!tab) return `L ${bx} ${by}`
  const dx = bx - ax
  const dy = by - ay
  const L = Math.hypot(dx, dy)
  // Normal para fora, percorrendo a peça no sentido horário (y para baixo)
  const nx = dy / L
  const ny = -dx / L
  const at = ([u, v]) => `${(ax + u * dx + v * tab * L * nx).toFixed(1)} ${(ay + u * dy + v * tab * L * ny).toFixed(1)}`
  return KNOB.map(([cmd, ...pts]) => `${cmd} ${pts.map(at).join(' ')}`).join(' ') + ` L ${bx} ${by}`
}

/** Peça na coluna c, linha r, com os encaixes [cima, direita, baixo, esquerda]. */
function piecePath(c, r, [top, right, bottom, left]) {
  const x = PAD + c * S
  const y = PAD + r * S
  const tl = [x, y]; const tr = [x + S, y]; const br = [x + S, y + S]; const bl = [x, y + S]
  return `M ${x} ${y} ${edge(tl, tr, top)} ${edge(tr, br, right)} ${edge(br, bl, bottom)} ${edge(bl, tl, left)} Z`
}

// Encaixes que se complementam: o que sai de uma peça entra na vizinha
// Encaixes que se complementam: o que sai de uma peça entra na vizinha.
// icon/label = posição (fração da peça) longe das áreas ocupadas pelos encaixes.
const LAYOUT = [
  { c: 0, r: 0, tabs: [0, 1, -1, 0], icon: [0.45, 0.24], label: [0.45, 0.54], from: [-60, -50] },
  { c: 1, r: 0, tabs: [0, 0, 1, -1], icon: [0.62, 0.5], label: [0.6, 0.83], from: [60, -50] },
  { c: 0, r: 1, tabs: [1, -1, 0, 0], icon: [0.4, 0.52], label: [0.44, 0.85], from: [-60, 50] },
  { c: 1, r: 1, tabs: [-1, 0, 0, 1], icon: [0.58, 0.47], label: [0.57, 0.78], from: [60, 50] },
]

// Tons de azul das peças (do mais claro ao mais escuro, como a roda original)
const FILLS = [
  ['#9cc3df', '#6d9dc6'],
  ['#7fb0d6', '#4f86b8'],
  ['#5b8fc4', '#36679f'],
  ['#3f6fa6', '#22487e'],
]

export default function PuzzleFourPs({ className }) {
  const size = S * 2 + PAD * 2
  return (
    <svg viewBox={`0 0 ${size} ${size}`} className={cn('w-full overflow-visible drop-shadow-[0_18px_30px_rgba(27,53,99,0.22)]', className)} role="group" aria-label="Os 4 Ps da Easy4RH: Pessoas, Processos, Performance e Prevenção">
      <defs>
        {FILLS.map(([a, b], i) => (
          <linearGradient key={i} id={`pz-${i}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <radialGradient id="pz-shine" cx="0.3" cy="0.2" r="0.9">
          <stop offset="0" stopColor="#fff" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
      </defs>
      {LAYOUT.map(({ c, r, tabs, icon, label, from }, i) => {
        const p = PILARES[i]
        const Icon = p.icon
        const d = piecePath(c, r, tabs)
        return (
          <Link
            key={p.key}
            to={PATHS.pilar(p.key)}
            aria-label={`${p.name}: ${p.tagline}`}
            className="group/pz outline-none"
          >
            {/* Fora: animação de encaixe. Dentro: realce no hover (animação com fill sobrescreveria o hover) */}
            <g style={{ animation: `puzzle-in 0.9s ${0.15 + i * 0.12}s cubic-bezier(.2,.8,.2,1) both`, '--pz-x': `${from[0]}px`, '--pz-y': `${from[1]}px`, transformBox: 'fill-box', transformOrigin: 'center' }}>
            <g className="transition-transform duration-300 ease-out group-hover/pz:-translate-y-1.5 group-focus-visible/pz:-translate-y-1.5">
              <path d={d} fill={`url(#pz-${i})`} stroke="#fff" strokeWidth="4" strokeLinejoin="round" />
              <path d={d} fill="url(#pz-shine)" className="pointer-events-none" />
              <path d={d} fill="none" stroke="#fff" strokeWidth="5" className="opacity-0 transition-opacity group-hover/pz:opacity-100 group-focus-visible/pz:opacity-100" />
              <Icon x={PAD + (c + icon[0]) * S - 15} y={PAD + (r + icon[1]) * S - 15} width={30} height={30} color="#fff" strokeWidth={1.8} aria-hidden />
              <text
                x={PAD + (c + label[0]) * S}
                y={PAD + (r + label[1]) * S}
                textAnchor="middle"
                className="fill-white font-display text-[19px] font-bold tracking-wide"
                style={{ textShadow: '0 1px 2px rgba(0,0,0,.2)' }}
              >
                {p.name}
              </text>
            </g>
            </g>
          </Link>
        )
      })}
    </svg>
  )
}
