import { useState } from 'react'
import { Backpack } from '../../components/Backpack.jsx'
import { ItemIcon } from '../../components/ItemIcon.jsx'
import { Legend } from '../../components/Legend.jsx'
import { PlayerControls } from '../../components/PlayerControls.jsx'
import { C, Note, Prose, Section, Segmented, Stage } from '../../components/ui.jsx'
import { TRAP, TRIP, money } from '../../data/items.js'
import { GREEDY_STRATEGIES, dynamicProgramming, fractionalGreedy, greedy } from '../../lib/algorithms.js'
import { usePlayer } from '../../lib/usePlayer.js'

const SETS = { trap: { ...TRAP, label: 'Camping gear' }, trip: { ...TRIP, label: 'Holiday trip' } }
const STRATEGIES = Object.entries(GREEDY_STRATEGIES).map(([value, s]) => ({ value, label: s.label }))
const measure = (item, strategy) =>
  strategy === 'ratio' ? `RM${Math.round(item.value / item.weight)} per kg` : strategy === 'value' ? money(item.value, true) : `${item.weight} kg`

function Run({ set, strategy }) {
  const { items, capacity } = set
  const result = greedy(items, capacity, strategy)
  const best = dynamicProgramming(items, capacity)
  const player = usePlayer(items.length + 1, { interval: 1500 })
  const done = result.steps.slice(0, player.index)
  const current = done.at(-1)
  const packed = done.filter((s) => s.taken).map((s) => items[s.index])
  const isBest = result.value === best.value

  return (
    <>
      <div className="my-6 grid gap-6 md:grid-cols-[minmax(0,1fr)_14rem]">
        <ol className="grid content-start gap-2">
          {result.steps.map((s, k) => {
            const item = items[s.index]
            const seen = k < player.index
            const isNow = k === player.index - 1
            const tone = !seen ? 'border-line bg-sunk text-soft' : s.taken ? 'border-good bg-good-tint' : 'border-bad bg-bad-tint'
            return (
              <li
                key={item.id}
                aria-current={isNow ? 'step' : undefined}
                className={`flex flex-wrap items-center gap-x-3 rounded-lg border px-3 py-2.5 ${tone} ${isNow ? 'ring-2 ring-now' : ''}`}
              >
                <span className="w-4 tabular-nums">{k + 1}</span>
                <ItemIcon name={item.name} className="size-5" />
                <span className="font-semibold">{item.name}</span>
                <span className="text-sm">{strategy === 'weight' ? money(item.value, true) : `${item.weight} kg`}</span>
                <span className="ml-auto text-sm font-semibold tabular-nums">{measure(item, strategy)}</span>
                <span className="w-20 text-right text-sm">{!seen ? 'Waiting' : s.taken ? 'Taken' : 'No room'}</span>
              </li>
            )
          })}
        </ol>
        <Backpack items={packed} capacity={capacity} className="mx-auto w-full max-w-52" />
      </div>
      <div aria-live={player.playing ? 'off' : 'polite'} className="mb-4 min-h-24">
        {!current && <p>The items are sorted. Greedy will now walk down the list once and never look back.</p>}
        {current && (
          <p className="font-medium">
            {items[current.index].name} needs {items[current.index].weight} kg and {current.roomBefore} kg is free.{' '}
            {current.taken ? `Take it. ${current.roomAfter} kg left.` : 'It does not fit, so greedy moves on.'}
          </p>
        )}
        {player.atEnd && (
          <Note tone={isBest ? 'good' : 'bad'} className="mt-3">
            <p>
              Greedy packed {money(result.value, true)}.{' '}
              {isBest
                ? 'This time that is the best possible. Greedy got lucky with these numbers.'
                : `The best possible is ${money(best.value, true)}: ${best.selected.map((i) => items[i].name).join(' + ')}. Greedy missed it by ${money(best.value - result.value, true)}.`}
            </p>
          </Note>
        )}
      </div>
      <PlayerControls player={player} label="Item" />
    </>
  )
}

function Fractional() {
  const { items, capacity } = TRAP
  const { parts, value } = fractionalGreedy(items, capacity)
  const whole = greedy(items, capacity, 'ratio')
  const best = dynamicProgramming(items, capacity)
  const cols = [
    {
      title: '0/1, greedy by ratio',
      items: whole.selected.map((i) => items[i]),
      value: whole.value,
      text: 'Whole items only. The drone goes in first and leaves 4 kg that neither 5 kg item can use.',
      tone: 'alt',
    },
    {
      title: '0/1, best possible',
      items: best.selected.map((i) => items[i]),
      value: best.value,
      text: 'Skip the drone, which has the best ratio. Two slightly worse items fill the bag exactly.',
      tone: 'good',
    },
    {
      title: 'Fractional, greedy by ratio',
      items: parts.map((p) => ({ ...items[p.index], fraction: p.fraction })),
      value,
      text: 'If the tent could be cut, 4 kg of it would fill the gap. No room is wasted, so greedy is optimal here.',
      tone: 'good',
    },
  ]
  return (
    <div className="my-8 grid gap-8 sm:grid-cols-3">
      {cols.map((c) => (
        <figure key={c.title}>
          <Backpack items={c.items} capacity={capacity} tone={c.tone} className="mx-auto w-full max-w-52" />
          <figcaption className="mt-3">
            <p className="font-display text-lg font-semibold">{c.title}</p>
            <p className="font-semibold tabular-nums">{money(c.value, true)}</p>
            <p className="text-[0.95rem] text-soft">{c.text}</p>
          </figcaption>
        </figure>
      ))}
    </div>
  )
}

export function Greedy() {
  const [strategy, setStrategy] = useState('ratio')
  const [setName, setSetName] = useState('trap')
  return (
    <>
      <Prose>
        <p>
          In real life you would never list every combination. You would grab the most tempting item, then the next, until the bag is full. That is a{' '}
          <strong>greedy</strong> algorithm: at each moment it makes the choice that looks best right now, and it never changes its mind.
        </p>
        <p>"Looks best" can mean different things. Try each rule on the camping gear and compare the results.</p>
      </Prose>
      <Stage label="Greedy explorer">
        <div className="flex flex-wrap gap-x-8 gap-y-4">
          <Segmented label="Pick first by" value={strategy} onChange={setStrategy} options={STRATEGIES} />
          <Segmented
            label="Items"
            value={setName}
            onChange={setSetName}
            options={Object.entries(SETS).map(([value, s]) => ({ value, label: s.label }))}
          />
        </div>
        <div className="mt-4">
          <Legend only={['now', 'good', 'bad', 'idle']} />
        </div>
        <Run key={`${strategy}-${setName}`} set={SETS[setName]} strategy={strategy} />
      </Stage>
      <Section title="Why the best next step can lead to a worse result">
        <Prose>
          <p>
            All three rules fail on the camping gear. The best pack is the tent and the stove, which fill the bag exactly. But no rule wants both of them
            first, and once greedy has spent the room on something else it cannot get it back.
          </p>
          <p>
            A choice that is best at one moment is called <strong>locally optimal</strong>. The best full pack is <strong>globally optimal</strong>. For 0/1
            knapsack, a chain of locally optimal choices does not guarantee a globally optimal result.
          </p>
        </Prose>
      </Section>
      <Section title="0/1 and fractional are different problems">
        <Prose>
          <p>
            You may have heard that greedy solves knapsack. That is true for the <strong>Fractional Knapsack Problem</strong>, where you may take part of an
            item, like pouring rice or cutting cloth. It is not true in general when items must stay whole.
          </p>
        </Prose>
        <Fractional />
        <Note tone="now" title="What to remember">
          <p>
            Choosing by value per kg is always optimal for Fractional Knapsack, given positive weights, non-negative values and items that divide freely. For
            0/1 Knapsack it is only a quick estimate, and it can be wrong.
          </p>
        </Note>
      </Section>
      <Section title="What it costs">
        <Prose>
          <p>
            Sorting <C>n</C> items takes O(n log n) time. Walking down the list takes O(n) more, which is small beside the sort. So greedy runs in{' '}
            <strong>O(n log n)</strong>, and it stays fast even with a million items.
          </p>
        </Prose>
      </Section>
    </>
  )
}
