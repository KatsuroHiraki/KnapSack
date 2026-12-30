import { AnimatePresence, motion } from 'framer-motion'
import { ItemIcon } from './ItemIcon.jsx'

const TOP = 76
const HEIGHT = 200
const LEFT = 48
const WIDTH = 164

const FILL = {
  good: ['var(--good-tint)', 'var(--good)'],
  now: ['var(--now-tint)', 'var(--now)'],
  alt: ['var(--alt-tint)', 'var(--alt)'],
  bad: ['var(--bad-tint)', 'var(--bad)'],
}

/**
 * The backpack is a measuring instrument: its inside is ruled in kilograms and an
 * item's block is exactly as tall as it is heavy. If the pack is too heavy, the
 * ruler shrinks so the blocks can be seen rising past the red limit line.
 * `items` are the packed items; each may carry its own `tone` and `fraction`.
 */
export function Backpack({ items, capacity, className = '', footer, tone, showLoad = true }) {
  const load = items.reduce((s, it) => s + it.weight * (it.fraction ?? 1), 0)
  const over = load > capacity
  const scale = HEIGHT / Math.max(capacity, load, 1)
  const limitY = TOP + HEIGHT - capacity * scale
  const loadText = Number.isInteger(load) ? load : load.toFixed(1)
  let stacked = 0

  const summary = items.length
    ? `Backpack holding ${items.map((it) => it.name).join(', ')}. ${loadText} of ${capacity} kg${over ? ', over the limit' : ''}.`
    : `Empty backpack with a limit of ${capacity} kg.`

  return (
    <svg viewBox="0 -4 260 344" role="img" aria-label={summary} className={className}>
      <path d="M92 34 V26 a38 22 0 0 1 76 0 V34" fill="none" stroke="var(--plum)" strokeWidth="9" strokeLinecap="round" />
      <path d="M26 132 q-20 8 -20 34 v96 q0 22 20 26 z M234 132 q20 8 20 34 v96 q0 22 -20 26 z" fill="var(--plum)" opacity=".72" />
      <path d="M20 96 C20 46 58 30 130 30 S240 46 240 96 V296 q0 34 -34 34 H54 q-34 0 -34 -34 Z" fill="var(--plum)" />
      <path d="M38 88 C40 58 72 47 130 47 S220 58 222 88" fill="none" stroke="var(--on-plum)" strokeOpacity=".4" strokeWidth="1.5" strokeDasharray="5 4" />
      <rect x={LEFT} y={TOP} width={WIDTH} height={HEIGHT} rx="6" fill="var(--surface)" />
      {capacity <= 20 &&
        Array.from({ length: Math.max(0, capacity - 1) }, (_, k) => (
          <line key={k} x1={LEFT} x2={LEFT + WIDTH} y1={TOP + HEIGHT - (k + 1) * scale} y2={TOP + HEIGHT - (k + 1) * scale} stroke="var(--line)" />
        ))}
      <AnimatePresence initial={false}>
        {items.map((it) => {
          const h = it.weight * (it.fraction ?? 1) * scale
          stacked += h
          const [fill, stroke] = FILL[it.tone ?? tone ?? (over ? 'bad' : 'good')]
          return (
            <motion.g
              key={it.id}
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: TOP + HEIGHT - stacked, opacity: 1 }}
              exit={{ opacity: 0, x: 40 }}
              transition={{ type: 'spring', stiffness: 260, damping: 28 }}
            >
              <rect x={LEFT + 3} y="1" width={WIDTH - 6} height={Math.max(1, h - 2)} rx="4" fill={fill} stroke={stroke} strokeWidth="1.5" />
              {h >= 15 && (
                <>
                  <ItemIcon name={it.name} x={LEFT + 11} y={h / 2 - 7} width="14" height="14" className="" color="var(--ink)" />
                  <text x={LEFT + 31} y={h / 2 + 4} fontSize="12" fontWeight="600" fill="var(--ink)">
                    {it.name.length > 13 ? `${it.name.slice(0, 12)}…` : it.name}
                  </text>
                  <text x={LEFT + WIDTH - 11} y={h / 2 + 4} fontSize="12" textAnchor="end" fill="var(--ink)">
                    {Number((it.weight * (it.fraction ?? 1)).toFixed(1))} kg
                  </text>
                </>
              )}
            </motion.g>
          )
        })}
      </AnimatePresence>
      {over && <line x1={LEFT - 10} x2={LEFT + WIDTH + 10} y1={limitY} y2={limitY} stroke="var(--bad)" strokeWidth="3" strokeDasharray="7 4" />}
      {showLoad && (
        <text x="130" y="309" textAnchor="middle" fontSize="17" fontWeight="650" fill="var(--on-plum)">
          {footer ?? `${loadText} of ${capacity} kg${over ? ', too heavy' : ''}`}
        </text>
      )}
    </svg>
  )
}
