import { useState } from 'react'
import { Backpack } from '../../components/Backpack.jsx'
import { ItemIcon } from '../../components/ItemIcon.jsx'
import { Legend } from '../../components/Legend.jsx'
import { PlayerControls } from '../../components/PlayerControls.jsx'
import { C, Note, Prose, Section, Slider, Stage } from '../../components/ui.jsx'
import { LESSON } from '../../data/items.js'
import { listCombinations } from '../../lib/algorithms.js'
import { usePlayer } from '../../lib/usePlayer.js'

const COMBOS = listCombinations(LESSON.items, LESSON.capacity)

function Explorer() {
  // Step 0 is "nothing checked yet"; step k has checked combinations 0 to k - 1.
  const player = usePlayer(COMBOS.length + 1, { interval: 1100 })
  const now = player.index - 1
  const current = COMBOS[now]
  const bestValue = current?.bestValue ?? 0
  const packed = current ? current.selected.map((i) => LESSON.items[i]) : []
  const finished = player.atEnd

  let message = 'Four items make 16 combinations. Press Start to check them all, one after another.'
  if (current) {
    const names = packed.map((i) => i.name).join(' + ') || 'Empty bag'
    if (!current.fits) message = `${names} weighs ${current.weight} kg. That is over 5 kg, so it is thrown away.`
    else if (current.isNewBest) message = `${names} weighs ${current.weight} kg and is worth ${current.value}. That is the best so far.`
    else message = `${names} fits and is worth ${current.value}, which does not beat ${current.bestValue}.`
  }

  return (
    <Stage label="Brute force explorer">
      <div className="mb-4">
        <Legend />
      </div>
      <div className="grid gap-6 md:grid-cols-[minmax(0,1fr)_12rem]">
        <ol className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {COMBOS.map((c, k) => {
            const seen = k <= now
            const isBest = seen && c.fits && c.value === bestValue && bestValue > 0
            const style =
              k === now && !finished
                ? 'border-now bg-now-tint ring-2 ring-now'
                : !seen
                  ? 'border-line bg-sunk text-faint'
                  : !c.fits
                    ? 'border-bad bg-bad-tint'
                    : isBest
                      ? 'border-good bg-good-tint'
                      : 'border-line-strong bg-surface'
            return (
              <li key={c.mask}>
                <button type="button" onClick={() => player.go(k + 1)} className={`w-full rounded-lg border p-2 text-left ${style}`}>
                  <span className="sr-only">Combination {k + 1}: </span>
                  <span className="flex gap-1">
                    {LESSON.items.map((it, i) => (
                      <ItemIcon key={it.id} name={it.name} className={`size-5 ${c.selected.includes(i) ? '' : 'opacity-20'}`} />
                    ))}
                  </span>
                  <span className="sr-only">{c.selected.map((i) => LESSON.items[i].name).join(', ') || 'empty bag'}</span>
                  <span className="mt-1 block text-sm tabular-nums">
                    {!seen ? 'Not checked' : c.fits ? `${c.weight} kg, value ${c.value}` : `${c.weight} kg, too heavy`}
                  </span>
                </button>
              </li>
            )
          })}
        </ol>
        <Backpack items={packed} capacity={LESSON.capacity} className="mx-auto w-full max-w-48" />
      </div>
      <p aria-live={player.playing ? 'off' : 'polite'} className="my-4 min-h-14 font-medium">
        {message}
        {finished && ' All 16 are checked. Two packs share the top value of 50, so either one is a correct answer.'}
      </p>
      <PlayerControls player={player} label="Checked" />
    </Stage>
  )
}

function duration(seconds) {
  if (seconds < 0.001) return 'under a millisecond'
  if (seconds < 1) return `${Math.round(seconds * 1000)} milliseconds`
  const units = [['year', 31557600], ['day', 86400], ['hour', 3600], ['minute', 60], ['second', 1]]
  const [name, size] = units.find(([, s]) => seconds >= s)
  const amount = Math.round(seconds / size)
  return `about ${amount.toLocaleString('en-MY')} ${name}${amount === 1 ? '' : 's'}`
}

export function GrowthExplorer() {
  const [n, setN] = useState(4)
  const combos = 2 ** n
  const cells = n * 101
  const width = (x) => `${Math.max(1, (Math.log10(x) / Math.log10(2 ** 60)) * 100)}%`
  return (
    <Stage label="Growth explorer">
      <Slider label="Number of items" value={n} min={1} max={60} onChange={setN} />
      <dl className="mt-4 grid gap-4">
        <div>
          <dt className="flex flex-wrap justify-between gap-x-4">
            <span className="font-semibold">Brute force combinations</span>
            <span className="tabular-nums">{combos.toLocaleString('en-MY')}</span>
          </dt>
          <dd className="mt-1 h-4 rounded-sm bg-sunk">
            <div className="h-full rounded-sm bg-alt transition-[width]" style={{ width: width(combos) }} />
          </dd>
        </div>
        <div>
          <dt className="flex flex-wrap justify-between gap-x-4">
            <span className="font-semibold">DP table cells, for a 100 kg bag</span>
            <span className="tabular-nums">{cells.toLocaleString('en-MY')}</span>
          </dt>
          <dd className="mt-1 h-4 rounded-sm bg-sunk">
            <div className="h-full rounded-sm bg-good transition-[width]" style={{ width: width(cells) }} />
          </dd>
        </div>
      </dl>
      <p className="mt-4 text-soft">
        At one billion combinations a second, brute force needs <strong className="text-ink">{duration(combos / 1e9)}</strong>. The bars use a logarithmic
        scale: each equal step along the bar multiplies the count by the same amount. On an ordinary scale, one of the bars would usually be too small to
        see.
      </p>
    </Stage>
  )
}

export function BruteForce() {
  return (
    <>
      <Prose>
        <p>
          The most honest way to find the best pack is to <strong>check every pack</strong>. List every combination of items, throw away the ones that are
          too heavy, and keep the most valuable one left. This is called brute force.
        </p>
      </Prose>
      <Explorer />
      <Section title="Why it works">
        <Prose>
          <p>
            Nothing is skipped. If a better pack existed, brute force would have looked at it. So its answer is <strong>always optimal</strong>, and it is a
            useful way to check that cleverer algorithms are correct.
          </p>
        </Prose>
      </Section>
      <Section title="Why it becomes hopeless">
        <Prose>
          <p>
            Each item is either in or out, which is two choices. Two items give 2 × 2 = 4 combinations, three give 8, four give 16. Every extra item{' '}
            <strong>doubles</strong> the work. With <C>n</C> items there are <C>2^n</C> combinations. Drag the slider and watch.
          </p>
        </Prose>
        <GrowthExplorer />
        <Note title="Time complexity: O(2^n)">
          <p>
            This counts the combinations. Our version moves from one combination to the next by adding or removing a single item, so each check takes constant
            time. A version that adds up every pack from scratch does up to <C>n</C> additions for each one, giving O(n × 2^n).
          </p>
        </Note>
      </Section>
    </>
  )
}
