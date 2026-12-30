import { Check } from 'lucide-react'
import { money } from '../data/items.js'
import { Backpack } from './Backpack.jsx'
import { ItemIcon } from './ItemIcon.jsx'

export const pack = (items, picked) => items.filter((it) => picked.includes(it.id))
export const sum = (items, key) => items.reduce((s, it) => s + it[key], 0)

/** Toggle list of items. `marks` may add a tone per item id after an answer is checked. */
export function ItemPicker({ items, picked, onChange, currency, disabled, marks = {} }) {
  const toggle = (id) => onChange(picked.includes(id) ? picked.filter((x) => x !== id) : [...picked, id])
  return (
    <ul className="grid gap-2">
      {items.map((it) => {
        const on = picked.includes(it.id)
        return (
          <li key={it.id}>
            <button
              type="button"
              aria-pressed={on}
              disabled={disabled}
              onClick={() => toggle(it.id)}
              className={`flex w-full items-center gap-2 rounded-lg border px-2.5 py-2.5 sm:gap-3 sm:px-3 text-left transition-colors disabled:cursor-default ${
                on ? 'border-good bg-good-tint' : 'border-line bg-surface enabled:hover:border-ink'
              } ${marks[it.id] === 'best' ? 'ring-2 ring-good' : ''}`}
            >
              <ItemIcon name={it.name} className="size-6 shrink-0" />
              <span className="grow font-semibold">{it.name}</span>
              <span className="text-soft tabular-nums">{it.weight} kg</span>
              <span className="min-w-16 text-right font-semibold tabular-nums">{money(it.value, currency)}</span>
              <span className={`grid size-5 shrink-0 place-items-center rounded border ${on ? 'border-good bg-good text-on-state' : 'border-line-strong'}`}>
                {on && <Check aria-hidden className="size-4" strokeWidth={3} />}
              </span>
            </button>
          </li>
        )
      })}
    </ul>
  )
}

/** Items on one side, the backpack on the other. */
export function Packer({ items, capacity, currency, picked, onChange, disabled, marks, children }) {
  const packed = pack(items, picked)
  const weight = sum(packed, 'weight')
  const over = weight > capacity
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-6 sm:grid-cols-[minmax(0,1fr)_minmax(0,15rem)]">
      <div>
        <ItemPicker {...{ items, picked, onChange, currency, disabled, marks }} />
        <p aria-live="polite" className="mt-4 font-semibold tabular-nums">
          <span className={over ? 'text-bad' : ''}>
            {weight} of {capacity} kg{over && `, ${weight - capacity} kg too heavy`}
          </span>
          <span className="ml-5">Value {money(sum(packed, 'value'), currency)}</span>
        </p>
        {children}
      </div>
      <Backpack items={packed} capacity={capacity} className="mx-auto w-full max-w-60" />
    </div>
  )
}
