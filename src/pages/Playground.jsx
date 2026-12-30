import { useMemo, useRef, useState } from 'react'
import { Plus, Shuffle, Trash2 } from 'lucide-react'
import { Backpack } from '../components/Backpack.jsx'
import { LessonFooter } from '../components/Course.jsx'
import { DpTable } from '../components/DpTable.jsx'
import { PageTitle } from '../components/PageTitle.jsx'
import { sum } from '../components/Packer.jsx'
import { Button, Disclosure, Note, Segmented, Slider } from '../components/ui.jsx'
import { LESSON, TRAP, TRIP } from '../data/items.js'
import { GREEDY_STRATEGIES, dynamicProgramming, greedy, timeRun } from '../lib/algorithms.js'
import { AUTO_LIMIT, HARD_LIMIT, useBruteForce } from '../lib/useBruteForce.js'

const MAX_ITEMS = 26
const MAX_CAPACITY = 100
const LIMITS = { weight: [1, 100], value: [0, 100000] }

let nextId = 0
const row = (it) => ({ id: `row-${nextId++}`, name: it.name, weight: String(it.weight), value: String(it.value) })
const PRESETS = [
  { name: 'Camping gear, where greedy fails', set: TRAP },
  { name: 'Holiday trip', set: TRIP },
  { name: 'Lesson items', set: LESSON },
]
const int = (n) => Math.floor(Math.random() * n)
const randomSet = () => {
  const items = Array.from({ length: 8 }, (_, k) => ({ name: `Item ${k + 1}`, weight: 1 + int(12), value: 10 * (1 + int(50)) }))
  return { items, capacity: Math.max(5, Math.min(MAX_CAPACITY, Math.round(sum(items, 'weight') / 2))) }
}

const invalid = (text, key) => {
  const [min, max] = LIMITS[key]
  return !/^\d+$/.test(text.trim()) || Number(text) < min || Number(text) > max
}
const formatMs = (ms) => (ms < 0.001 ? 'under 0.001 ms' : ms < 1 ? `${ms.toFixed(3)} ms` : `${ms.toFixed(1)} ms`)
const n = (x) => x.toLocaleString('en-MY')

function ItemEditor({ rows, setRows, picked, setPicked }) {
  const addRef = useRef(null)
  const edit = (id, key, value) => setRows(rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)))
  const remove = (id) => {
    setRows(rows.filter((r) => r.id !== id))
    setPicked(picked.filter((p) => p !== id))
    addRef.current?.focus()
  }
  return (
    <>
      <table className="w-full table-fixed text-left">
        <thead>
          <tr className="text-sm text-soft">
            <th scope="col" className="w-11 pb-2 font-medium">Mine</th>
            <th scope="col" className="pb-2 pl-1 font-medium">Name</th>
            <th scope="col" className="w-[4.6rem] pb-2 pl-1 font-medium">Weight, kg</th>
            <th scope="col" className="w-[5.6rem] pb-2 pl-1 font-medium">Value</th>
            <th className="w-11 pb-2"><span className="sr-only">Remove</span></th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r, k) => {
            const label = r.name.trim() || `item ${k + 1}`
            return (
              <tr key={r.id}>
                <td>
                  <input
                    type="checkbox"
                    className="ml-2 block size-5 accent-[var(--good)]"
                    aria-label={`Pack ${label} in my own bag`}
                    checked={picked.includes(r.id)}
                    onChange={() => setPicked(picked.includes(r.id) ? picked.filter((p) => p !== r.id) : [...picked, r.id])}
                  />
                </td>
                <td className="p-1">
                  <input className="field" maxLength={20} aria-label={`Name of item ${k + 1}`} value={r.name} onChange={(e) => edit(r.id, 'name', e.target.value)} />
                </td>
                {['weight', 'value'].map((key) => (
                  <td key={key} className="p-1">
                    <input
                      className="field tabular-nums"
                      inputMode="numeric"
                      aria-label={`${key === 'weight' ? 'Weight' : 'Value'} of ${label}`}
                      aria-invalid={invalid(r[key], key)}
                      value={r[key]}
                      onChange={(e) => edit(r.id, key, e.target.value)}
                    />
                  </td>
                ))}
                <td>
                  <button type="button" className="grid size-10 place-items-center rounded-md text-soft hover:bg-bad-tint hover:text-bad" onClick={() => remove(r.id)} aria-label={`Remove ${label}`}>
                    <Trash2 aria-hidden className="size-4" />
                  </button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      {rows.length === 0 && <p className="py-4 text-soft">No items yet. Add one to see the algorithms work.</p>}
      <button
        ref={addRef}
        type="button"
        disabled={rows.length >= MAX_ITEMS}
        onClick={() => setRows([...rows, row({ name: `Item ${rows.length + 1}`, weight: 1, value: 10 })])}
        className="mt-3 inline-flex min-h-10 items-center gap-2 rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold hover:border-ink disabled:opacity-45"
      >
        <Plus aria-hidden className="size-4" />
        {rows.length >= MAX_ITEMS ? `${MAX_ITEMS} items is the most` : 'Add item'}
      </button>
    </>
  )
}

function ResultColumn({ title, items, capacity, result, ms, work, workLabel, verdict, children }) {
  const packed = result ? result.selected.map((i) => items[i]) : []
  const over = result && result.weight > capacity
  return (
    <section aria-label={title} className="flex flex-col">
      <h3 className="text-xl">{title}</h3>
      <div className="mt-1 min-h-7 text-[0.95rem]">{verdict}</div>
      <Backpack items={packed} capacity={capacity} footer={result ? undefined : 'No result'} className="mx-auto my-3 w-full max-w-48" />
      {result ? (
        <dl className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3 text-[0.95rem]">
          {[
            ['Value', <strong key="v">{n(result.value)}</strong>],
            ['Weight', `${result.weight} of ${capacity} kg`],
            ['Capacity', over ? <span key="o" className="font-semibold text-bad">Exceeded by {result.weight - capacity} kg</span> : 'Not exceeded'],
            ['Items', packed.map((p) => p.name || 'Unnamed').join(', ') || 'None'],
            ...(work === undefined ? [] : [[workLabel, n(work)]]),
            ...(ms === undefined ? [] : [['Time', formatMs(ms)]]),
          ].map(([k, v]) => (
            <div key={k} className="contents">
              <dt className="border-t border-line py-1.5 text-soft">{k}</dt>
              <dd className="border-t border-line py-1.5 break-words tabular-nums">{v}</dd>
            </div>
          ))}
        </dl>
      ) : null}
      {children}
    </section>
  )
}

function ValueChart({ bars, best }) {
  const max = Math.max(best, ...bars.map((b) => b.value), 1)
  return (
    <figure>
      <figcaption className="mb-3 font-display text-xl font-semibold">Value packed</figcaption>
      <dl className="grid gap-3">
        {bars.map((b) => (
          <div key={b.name} className="grid grid-cols-[7.5rem_minmax(0,1fr)] items-center gap-3">
            <dt className="text-[0.95rem]">{b.name}</dt>
            <dd className="flex items-center gap-2">
              <div className={`h-7 rounded-sm transition-[width] duration-500 ${b.over ? 'bg-bad' : b.value === best ? 'bg-good' : 'bg-alt'}`} style={{ width: `${(b.value / max) * 75}%`, minWidth: 3 }} />
              <span className="font-semibold tabular-nums">{n(b.value)}</span>
              {b.over && <span className="text-sm text-bad">too heavy</span>}
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  )
}

export default function Playground() {
  const [rows, setRows] = useState(() => TRAP.items.map(row))
  const [capacity, setCapacity] = useState(TRAP.capacity)
  const [strategy, setStrategy] = useState('ratio')
  const [picked, setPicked] = useState([])

  const load = (set) => {
    setRows(set.items.map(row))
    setCapacity(set.capacity)
    setPicked([])
  }

  const bad = rows.filter((r) => invalid(r.weight, 'weight') || invalid(r.value, 'value'))
  // The algorithms only ever see rows with valid whole numbers.
  const key = JSON.stringify([capacity, rows.filter((r) => !bad.includes(r)).map((r) => [r.id, Number(r.weight), Number(r.value)])])
  const names = Object.fromEntries(rows.map((r) => [r.id, r.name.trim()]))
  const numbers = useMemo(() => JSON.parse(key)[1].map(([id, weight, value]) => ({ id, name: '', weight, value })), [key])
  const items = numbers.map((it) => ({ ...it, name: names[it.id] }))

  const dp = useMemo(
    () => ({ result: dynamicProgramming(numbers, capacity), ms: timeRun(() => dynamicProgramming(numbers, capacity)) }),
    [numbers, capacity],
  )
  const gr = useMemo(
    () => ({ result: greedy(numbers, capacity, strategy), ms: timeRun(() => greedy(numbers, capacity, strategy)) }),
    [numbers, capacity, strategy],
  )
  const bf = useBruteForce(numbers, capacity, key)

  const mineItems = items.filter((it) => picked.includes(it.id))
  const mine = { selected: items.flatMap((it, i) => (picked.includes(it.id) ? [i] : [])), weight: sum(mineItems, 'weight'), value: sum(mineItems, 'value') }
  const mineOver = mine.weight > capacity
  const best = dp.result.value
  const gap = best - gr.result.value

  const bars = [
    ...(bf.result ? [{ name: 'Brute force', value: bf.result.value }] : []),
    { name: 'Greedy', value: gr.result.value },
    { name: 'DP', value: best },
    ...(picked.length ? [{ name: 'My bag', value: mine.value, over: mineOver }] : []),
  ]
  const optimal = <span className="font-semibold text-good">Optimal</span>

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:py-12">
      <PageTitle className="mb-3 text-3xl sm:text-4xl">Playground</PageTitle>
      <p className="max-w-[66ch] text-soft">
        Change anything. All three algorithms run again in your browser, on your numbers. Tick items under "Mine" to pack your own bag and see whether you can
        match them.
      </p>

      <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)]">
        <div>
          <h2 className="mb-3 text-2xl">Your items</h2>
          <div className="mb-5 flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <Button key={p.name} size="sm" variant="secondary" onClick={() => load(p.set)}>
                {p.name}
              </Button>
            ))}
            <Button size="sm" variant="secondary" onClick={() => load(randomSet())}>
              <Shuffle aria-hidden className="size-4" />
              Random
            </Button>
          </div>
          <ItemEditor {...{ rows, setRows, picked, setPicked }} />
          <div aria-live="polite">
            {bad.length > 0 && (
              <Note tone="bad" className="mt-4" title={`${bad.length} ${bad.length === 1 ? 'item is' : 'items are'} left out for now`}>
                <p>Weights must be whole numbers from 1 to 100. Values must be whole numbers from 0 to 100,000.</p>
              </Note>
            )}
          </div>
          <Slider label="Backpack capacity" value={capacity} min={0} max={MAX_CAPACITY} suffix=" kg" onChange={setCapacity} className="mt-6" />
          <div className="mt-5">
            <Segmented
              label="Greedy picks first by"
              value={strategy}
              onChange={setStrategy}
              options={Object.entries(GREEDY_STRATEGIES).map(([value, s]) => ({ value, label: s.label }))}
            />
          </div>
        </div>

        <div className="min-w-0">
          <h2 className="mb-4 text-2xl">Results</h2>
          <div className="rounded-xl border border-line bg-surface p-5 sm:p-6">
            <div className="grid gap-x-8 gap-y-10 sm:grid-cols-2 xl:grid-cols-3">
              <ResultColumn title="Brute force" items={items} capacity={capacity} result={bf.result} ms={bf.ms} work={bf.result?.work} workLabel="Combinations" verdict={bf.result ? optimal : 'Not run'}>
                {bf.status === 'waiting' && (
                  <div className="text-[0.95rem] text-soft">
                    <p className="mb-3">
                      {items.length} items make {n(2 ** items.length)} combinations. That can take a moment, so it waits for you.
                    </p>
                    <Button size="sm" onClick={bf.start}>
                      Run brute force
                    </Button>
                  </div>
                )}
                {bf.status === 'running' && (
                  <div className="text-[0.95rem]">
                    <p className="mb-2">Checked {Math.round(bf.progress * 100)}%</p>
                    <div className="mb-3 h-2 rounded-full bg-sunk">
                      <div className="h-full rounded-full bg-now" style={{ width: `${bf.progress * 100}%` }} />
                    </div>
                    <Button size="sm" variant="secondary" onClick={bf.cancel}>
                      Cancel
                    </Button>
                  </div>
                )}
                {bf.status === 'refused' && (
                  <p className="text-[0.95rem] text-soft">
                    {items.length} items make {n(2 ** items.length)} combinations. Brute force stops at {HARD_LIMIT} items here so your browser stays
                    responsive. DP still has no trouble.
                  </p>
                )}
              </ResultColumn>
              <ResultColumn
                title="Greedy"
                items={items}
                capacity={capacity}
                result={gr.result}
                ms={gr.ms}
                work={gr.result.work}
                workLabel="Items checked"
                verdict={gap === 0 ? <span className="font-semibold text-good">Matches the best, this time</span> : <span className="font-semibold text-alt">{n(gap)} below the best</span>}
              />
              <ResultColumn title="Dynamic Programming" items={items} capacity={capacity} result={dp.result} ms={dp.ms} work={dp.result.work} workLabel="Cells filled" verdict={optimal} />
              {picked.length > 0 && (
                <ResultColumn
                  title="My bag"
                  items={items}
                  capacity={capacity}
                  result={mine}
                  verdict={
                    mineOver ? (
                      <span className="font-semibold text-bad">Too heavy, so it does not count</span>
                    ) : mine.value === best ? (
                      optimal
                    ) : (
                      <span className="font-semibold text-alt">{n(best - mine.value)} below the best</span>
                    )
                  }
                />
              )}
            </div>
          </div>
          <div className="mt-8">
            <ValueChart bars={bars} best={best} />
          </div>
          <Note className="mt-8" title="About the numbers">
            <p>
              Different packs can share the same best value, so brute force and DP may choose different items and both be right. Times are averages measured on
              your device and will vary. With only a few items brute force can be the quickest. Up to {AUTO_LIMIT} items it runs by itself.
            </p>
          </Note>
          {items.length > 0 && items.length <= 12 && capacity <= 30 && (
            <div className="mt-6">
              <Disclosure title="Show the DP table for these items">
                <div className="rounded-xl bg-surface p-3">
                  <DpTable
                    caption="DP table for your items"
                    table={dp.result.table}
                    items={items}
                    capacity={capacity}
                    cellState={(i, w) => (i === items.length && w === capacity ? 'answer' : 'done')}
                  />
                </div>
              </Disclosure>
            </div>
          )}
        </div>
      </div>
      <LessonFooter href="/playground" />
    </div>
  )
}
