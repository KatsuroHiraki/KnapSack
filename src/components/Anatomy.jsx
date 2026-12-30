import { useState } from 'react'
import { TRIP, money } from '../data/items.js'
import { Backpack } from './Backpack.jsx'
import { ItemIcon } from './ItemIcon.jsx'

const TERMS = [
  { id: 'knapsack', term: 'The knapsack', text: 'The container you are filling. "Knapsack" is an old word for backpack. Here it holds your things for the trip.' },
  { id: 'items', term: 'The items', text: 'Everything you could bring. You pack each one whole or leave it at home. Half a laptop is no use to anyone.' },
  { id: 'weight', term: 'The weight constraint', text: 'The rule you cannot break. The packed weights must add up to 10 kg or less. This limit is also called the capacity.' },
  { id: 'value', term: 'The value', text: 'How much an item is worth to you. We use its price in ringgit, but it could be points, profit or usefulness.' },
  { id: 'optimise', term: 'Optimisation', text: 'Finding the best choice out of all the allowed ones. Here, that means the highest total value that stays within 10 kg: RM6,500.' },
]
const BEST = ['laptop', 'camera', 'clothes', 'headphones']

/** Pick a term and the matching part of the picture stands out. */
export function Anatomy() {
  const [active, setActive] = useState('knapsack')
  const packed = TRIP.items.filter((it) => (active === 'optimise' ? BEST.includes(it.id) : ['laptop', 'camera'].includes(it.id)))
  const dim = (...ids) => `transition-opacity duration-300 ${ids.includes(active) ? '' : 'opacity-75'}`
  const mark = (id) => (active === id ? 'rounded bg-now-tint text-now font-bold px-1.5 -mx-1.5' : '')

  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <div role="group" aria-label="Terms" className="flex flex-col">
        {TERMS.map((t) => {
          const on = t.id === active
          return (
            <button
              key={t.id}
              type="button"
              aria-pressed={on}
              onClick={() => setActive(t.id)}
              className={`border-l-4 px-4 py-3 text-left transition-colors ${on ? 'border-now bg-now-tint' : 'border-line hover:border-ink'}`}
            >
              <span className="font-display text-lg font-semibold">{t.term}</span>
              {on && <span className="mt-1 block text-ink">{t.text}</span>}
            </button>
          )
        })}
      </div>
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] items-center gap-6">
        <div className={dim('knapsack', 'weight', 'optimise')}>
          <Backpack
            items={packed}
            capacity={TRIP.capacity}
            className="w-full"
            footer={active === 'weight' ? 'Limit: 10 kg' : active === 'optimise' ? '10 kg, RM6,500' : undefined}
          />
        </div>
        <ul className={dim('items', 'value', 'weight', 'optimise')}>
          {TRIP.items.map((it) => (
            <li key={it.id} className="flex flex-wrap items-center gap-x-3 border-b border-line py-2.5">
              <ItemIcon name={it.name} className={`size-6 shrink-0 ${active === 'items' ? 'text-now' : ''}`} />
              <span className={`grow font-semibold ${mark('items')}`}>{it.name}</span>
              <span className="flex w-full justify-between text-sm tabular-nums">
                <span className={mark('weight')}>{it.weight} kg</span>
                <span className={mark('value')}>{money(it.value, true)}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}
