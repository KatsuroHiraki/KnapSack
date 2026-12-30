import { useLayoutEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { ItemIcon } from './ItemIcon.jsx'

const CELL = {
  idle: 'bg-idle-tint text-transparent border-line',
  done: 'bg-surface text-ink border-line-strong',
  now: 'bg-now-tint text-now border-now ring-2 ring-inset ring-now',
  fresh: 'bg-now text-on-state border-now',
  good: 'bg-good-tint text-ink border-good ring-2 ring-inset ring-good',
  alt: 'bg-alt-tint text-ink border-alt ring-2 ring-inset ring-alt',
  source: 'bg-surface text-ink border-now ring-2 ring-inset ring-now/50',
  answer: 'bg-good text-on-state border-good',
}
const STATE_WORDS = {
  now: 'current cell',
  fresh: 'just written',
  good: 'chosen option',
  alt: 'other option',
  source: 'being looked up',
  answer: 'final answer',
}

/**
 * The DP table. It knows nothing about the algorithm: the parent says what each
 * cell shows through `cellState(i, w)` and which arrows to draw.
 * arrows: [{ from: [i, w], to: [i, w], tone }]
 */
export function DpTable({ table, items, capacity, cellState, arrows = [], activeRow, activeCol, onCell, cellText, caption, compact }) {
  const box = useRef(null)
  const [lines, setLines] = useState([])
  const arrowKey = JSON.stringify(arrows)

  useLayoutEffect(() => {
    const measure = () => {
      const el = box.current
      if (!el) return
      const origin = el.getBoundingClientRect()
      const centre = ([i, w]) => {
        const r = el.querySelector(`[data-cell="${i}-${w}"]`).getBoundingClientRect()
        return { x: r.left - origin.left + r.width / 2, top: r.top - origin.top, bottom: r.bottom - origin.top }
      }
      setLines(
        JSON.parse(arrowKey).map((a) => {
          const from = centre(a.from)
          const to = centre(a.to)
          const shift = from.x === to.x ? 0 : from.x < to.x ? -8 : 8
          const up = a.to[0] < a.from[0]
          return { ...a, x1: from.x, y1: up ? from.top + 5 : from.bottom - 5, x2: to.x + shift, y2: up ? to.bottom - 2 : to.top + 3 }
        }),
      )
    }
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(box.current)
    return () => observer.disconnect()
  }, [arrowKey, table])

  return (
    <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={caption}>
      <div ref={box} className="relative w-max p-1">
        <table className="border-separate border-spacing-1">
          <caption className="sr-only">{caption}</caption>
          <thead>
            <tr>
              <th scope="col" className="sticky left-0 z-10 bg-surface pr-2 text-left text-sm font-medium text-soft">
                <span className="max-sm:sr-only">Capacity </span>w
              </th>
              {Array.from({ length: capacity + 1 }, (_, w) => (
                <th
                  key={w}
                  scope="col"
                  className={`h-8 rounded text-sm font-semibold tabular-nums ${w === activeCol ? 'bg-now text-on-state' : 'text-soft'}`}
                >
                  {w}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.map((row, i) => {
              const item = items[i - 1]
              return (
                <tr key={i}>
                  <th
                    scope="row"
                    className={`sticky left-0 z-10 rounded pr-2 pl-1 text-left text-sm font-medium whitespace-nowrap ${
                      i === activeRow ? 'bg-now text-on-state' : 'bg-surface text-soft'
                    }`}
                  >
                    <span className="flex items-center gap-1.5">
                      <span className="tabular-nums">{i}</span>
                      {item ? (
                        <>
                          <ItemIcon name={item.name} className="size-4" />
                          <span className="max-w-24 truncate max-sm:sr-only">{item.name}</span>
                          {!compact && (
                            <span className="font-normal max-sm:hidden">
                              {item.weight} kg, {item.value}
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="max-sm:sr-only">No items</span>
                      )}
                    </span>
                  </th>
                  {row.map((value, w) => {
                    const state = cellState(i, w)
                    const shown = state === 'idle' || state === 'now' ? '' : value
                    const text = cellText?.(i, w) ?? shown
                    const Tag = onCell && state !== 'idle' ? 'button' : 'span'
                    return (
                      <td key={w} data-cell={`${i}-${w}`} className="p-0">
                        <Tag
                          {...(Tag === 'button' && {
                            type: 'button',
                            onClick: () => onCell(i, w),
                            'aria-label': `Row ${i}, capacity ${w}: ${text === '' ? 'empty' : text}${STATE_WORDS[state] ? `, ${STATE_WORDS[state]}` : ''}`,
                          })}
                          className={`flex h-11 min-w-9 items-center justify-center rounded border px-1 max-sm:text-[0.95rem] sm:min-w-11 sm:px-1.5 font-semibold tabular-nums transition-colors ${compact ? '' : 'sm:min-w-14'} ${CELL[state]}`}
                        >
                          {state === 'fresh' ? (
                            <motion.span key={`${i}-${w}`} initial={{ scale: 1.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.3 }}>
                              {text}
                            </motion.span>
                          ) : (
                            text
                          )}
                          {Tag === 'span' && text === '' && <span className="sr-only">empty</span>}
                        </Tag>
                      </td>
                    )
                  })}
                </tr>
              )
            })}
          </tbody>
        </table>
        <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
          <defs>
            {['good', 'alt', 'now'].map((t) => (
              <marker key={t} id={`arrow-${t}`} viewBox="0 0 8 8" refX="6" refY="4" markerWidth="5" markerHeight="5" orient="auto">
                <path d="M0 0 L8 4 L0 8 z" fill={`var(--${t})`} />
              </marker>
            ))}
          </defs>
          {lines.map((l) => (
            <motion.path
              key={`${l.from}-${l.to}-${l.tone}`}
              d={`M${l.x1} ${l.y1} L${l.x2} ${l.y2}`}
              stroke={`var(--${l.tone})`}
              strokeWidth="2.5"
              fill="none"
              markerEnd={`url(#arrow-${l.tone})`}
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 0.3 }}
            />
          ))}
        </svg>
      </div>
    </div>
  )
}
