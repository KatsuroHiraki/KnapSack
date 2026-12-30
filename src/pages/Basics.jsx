import { useState } from 'react'
import { ClipboardList, Container, MemoryStick, Server, TrendingUp, Wallet } from 'lucide-react'
import { Backpack } from '../components/Backpack.jsx'
import { Course } from '../components/Course.jsx'
import { Packer, pack, sum } from '../components/Packer.jsx'
import { Button, C, Note, Prose, Section, Stage } from '../components/ui.jsx'
import { TRIP, money } from '../data/items.js'
import { dynamicProgramming } from '../lib/algorithms.js'

function TheProblem() {
  const [picked, setPicked] = useState(TRIP.items.map((i) => i.id))
  const weight = sum(pack(TRIP.items, picked), 'weight')
  return (
    <>
      <Prose>
        <p>
          You have five things you would like to take on a trip. Taking all of them would be easy, except that your backpack can only carry{' '}
          <strong>10 kg</strong>. Right now it is overloaded. Take things out until it closes.
        </p>
      </Prose>
      <Stage label="Pack the bag">
        <Packer {...TRIP} picked={picked} onChange={setPicked}>
          <p className="mt-2 text-soft">
            {weight > TRIP.capacity
              ? 'The dashed red line is the limit. Anything stacked above it does not fit.'
              : 'It closes. But is this the most valuable pack you could have chosen?'}
          </p>
        </Packer>
      </Stage>
      <Section title="The two rules">
        <div className="grid gap-x-10 gap-y-6 sm:grid-cols-2">
          <Prose>
            <h3 className="text-xl text-ink">Stay within the limit</h3>
            <p>The weights of the packed items must add up to no more than the capacity. Being under is fine. Being over by even 1 kg is not.</p>
          </Prose>
          <Prose>
            <h3 className="text-xl text-ink">Whole items only</h3>
            <p>
              Each item is either packed or left behind. We can write that choice as a number: <C>1</C> for packed, <C>0</C> for left. That is why this
              version is called the <strong>0/1 Knapsack Problem</strong>.
            </p>
          </Prose>
        </div>
        <Stage label="Your pack written as zeros and ones">
          <p className="mb-3 font-semibold">Your current pack, written as zeros and ones</p>
          <ul className="flex flex-wrap gap-3">
            {TRIP.items.map((it) => {
              const on = picked.includes(it.id)
              return (
                <li key={it.id} className={`rounded-md px-3 py-2 text-center ${on ? 'bg-good-tint' : 'bg-sunk'}`}>
                  <span className="block font-display text-2xl font-semibold">{on ? 1 : 0}</span>
                  <span className="text-sm">{it.name}</span>
                </li>
              )
            })}
          </ul>
        </Stage>
      </Section>
      <Section title="The question, in one sentence">
        <Note tone="now">
          <p>
            From a list of items, each with a weight and a value, choose the set with the <strong>highest total value</strong> whose{' '}
            <strong>total weight is within the capacity</strong>.
          </p>
        </Note>
      </Section>
    </>
  )
}

const PACKS = [
  { ids: ['laptop', 'camera', 'books', 'headphones'], verdict: 'Not allowed', tone: 'bad', why: 'It is worth RM6,300, but it weighs 11 kg. A pack that breaks the limit does not count, however valuable it is.' },
  { ids: ['laptop', 'camera', 'headphones'], verdict: 'Allowed, not best', tone: 'alt', why: 'It fits, with 4 kg to spare. The clothes would still go in, so this pack leaves value behind.' },
  { ids: ['laptop', 'camera', 'clothes', 'headphones'], verdict: 'Allowed and best', tone: 'good', why: 'It fits exactly, and none of the other combinations that fit is worth more. This is the optimal pack.' },
]

function BestPack() {
  const [picked, setPicked] = useState([])
  const [tries, setTries] = useState([])
  const [shown, setShown] = useState(false)
  const [capacity] = useState(7)
  const best = dynamicProgramming(TRIP.items, capacity)
  const packed = pack(TRIP.items, picked)
  const value = sum(packed, 'value')
  const fits = sum(packed, 'weight') <= capacity
  const record = tries.length ? Math.max(...tries.map((t) => t.value)) : 0
  const key = [...picked].sort().join('+')
  const tried = tries.some((t) => t.key === key)

  return (
    <>
      <Prose>
        <p>People often mix up two ideas. A pack can be allowed without being the best one. Compare these three.</p>
      </Prose>
      <div className="my-8 grid gap-8 sm:grid-cols-3">
        {PACKS.map((p) => (
          <figure key={p.verdict}>
            <Backpack items={pack(TRIP.items, p.ids)} capacity={10} tone={p.tone} className="mx-auto w-full max-w-52" />
            <figcaption className="mt-3">
              <p className="font-display text-lg font-semibold">{p.verdict}</p>
              <p className="text-[0.95rem] text-soft">{p.why}</p>
            </figcaption>
          </figure>
        ))}
      </div>
      <Prose>
        <p>
          A pack that obeys the limit is called <strong>feasible</strong>. The feasible pack with the highest value is <strong>optimal</strong>.
          Optimisation is the search for that pack.
        </p>
      </Prose>
      <Section title="Now the limit drops to 7 kg">
        <Prose>
          <p>Same items, smaller bag. Record every pack you like the look of. How do you know when to stop searching?</p>
        </Prose>
        <Stage label="Search for the best 7 kg pack">
          <Packer {...TRIP} capacity={capacity} picked={picked} onChange={setPicked}>
            <div className="mt-4 flex flex-wrap gap-2">
              <Button size="sm" disabled={!fits || !picked.length || tried} onClick={() => setTries([...tries, { key, value }])}>
                Record this pack
              </Button>
              <Button size="sm" variant="secondary" onClick={() => setShown(true)} disabled={shown}>
                Show the best pack
              </Button>
            </div>
            <p aria-live="polite" className="mt-3 text-soft">
              {tries.length ? `${tries.length} recorded. Your best is ${money(record, true)}.` : 'Nothing recorded yet.'}
            </p>
          </Packer>
          {shown && (
            <Note tone="good" className="mt-5" title={`The best is ${money(best.value, true)}`}>
              <p>
                {best.selected.map((i) => TRIP.items[i].name).join(', ')} at {best.weight} kg.{' '}
                {record === best.value ? 'You found it.' : 'You can still build it above.'} Five items make 32 possible combinations, and to be certain
                by hand you would have to rule out every one of them.
              </p>
            </Note>
          )}
        </Stage>
        <Prose>
          <p>That uncertainty is the real difficulty. Finding a good pack is easy. Being sure that nothing beats it is what we need an algorithm for.</p>
        </Prose>
      </Section>
    </>
  )
}

const USES = [
  { icon: Wallet, name: 'Budget allocation', item: 'Things you could fund', weight: 'Cost', value: 'Expected benefit', limit: 'The budget', text: 'A student club has RM5,000 and a list of events. Which events give members the most for that money?' },
  { icon: Container, name: 'Cargo loading', item: 'Shipments', weight: 'Weight', value: 'Delivery fee', limit: "The vehicle's load limit", text: 'A cargo plane cannot take every shipment waiting on the ground. Real loading also has to consider volume and balance, which adds more constraints.' },
  { icon: Server, name: 'Resource allocation', item: 'Jobs', weight: 'Machine hours needed', value: 'Priority', limit: 'Machine hours available', text: 'A lab server has 48 free hours. Which jobs should run so that the most important work gets done?' },
  { icon: TrendingUp, name: 'Investment selection', item: 'Investments', weight: 'Money required', value: 'Expected return', limit: 'Capital available', text: 'It fits 0/1 knapsack when each investment is all or nothing. Expected returns are estimates, so the answer is only as good as they are.' },
  { icon: ClipboardList, name: 'Project selection', item: 'Projects', weight: 'Weeks of work', value: 'Business value', limit: 'Weeks in the quarter', text: 'A software team can finish 12 weeks of work before the deadline. Which features should it build?' },
  { icon: MemoryStick, name: 'Memory optimisation', item: 'Pieces of data', weight: 'Size', value: 'Time saved by keeping it', limit: 'Cache size', text: 'Fast memory is small. A program can choose which data to keep there so that it saves the most time.' },
]

function RealWorld() {
  const [at, setAt] = useState(0)
  const use = USES[at]
  return (
    <>
      <Prose>
        <p>
          Nobody studies this only for backpacks. Whenever you choose from a list, each choice uses up something limited, and each choice is worth
          something, you may be looking at a knapsack problem.
        </p>
      </Prose>
      <div className="mt-8 grid gap-6 md:grid-cols-[15rem_minmax(0,1fr)]">
        <div role="group" aria-label="Applications" className="flex flex-col gap-1">
          {USES.map((u, k) => (
            <button
              key={u.name}
              type="button"
              aria-pressed={k === at}
              onClick={() => setAt(k)}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-left font-medium ${k === at ? 'bg-plum text-on-plum' : 'hover:bg-sunk'}`}
            >
              <u.icon aria-hidden className="size-5 shrink-0" />
              {u.name}
            </button>
          ))}
        </div>
        <div aria-live="polite" className="rounded-xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="text-2xl">{use.name}</h2>
          <p className="mt-3 text-soft">{use.text}</p>
          <dl className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-x-6">
            {[
              ['Items', use.item],
              ['Weight', use.weight],
              ['Value', use.value],
              ['Capacity', use.limit],
            ].map(([k, v]) => (
              <div key={k} className="contents">
                <dt className="border-t border-line py-2.5 font-semibold">{k}</dt>
                <dd className="border-t border-line py-2.5">{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <Section title="Try it on your own life">
        <Prose>
          <p>
            You have three free hours tonight and a list of assignments. Each one takes some time and is worth some marks. What are the items, the weights,
            the values and the capacity? If you can answer that, you understand the problem well enough to start solving it.
          </p>
        </Prose>
      </Section>
    </>
  )
}

export default function Basics() {
  return <Course path="/basics" chapters={{ 'the-problem': TheProblem, 'best-pack': BestPack, 'real-world': RealWorld }} />
}
