import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Check } from 'lucide-react'
import { Anatomy } from '../components/Anatomy.jsx'
import { Backpack } from '../components/Backpack.jsx'
import { ItemIcon } from '../components/ItemIcon.jsx'
import { Legend } from '../components/Legend.jsx'
import { PageTitle } from '../components/PageTitle.jsx'
import { pack, sum } from '../components/Packer.jsx'
import { Button, ButtonLink } from '../components/ui.jsx'
import { COURSE, hrefOf } from '../data/course.js'
import { TRIP, money } from '../data/items.js'
import { dynamicProgramming } from '../lib/algorithms.js'
import { useProgress } from '../lib/progress.jsx'

const BEST = dynamicProgramming(TRIP.items, TRIP.capacity).value

function HeroPack() {
  const [picked, setPicked] = useState(['laptop', 'camera'])
  const packed = pack(TRIP.items, picked)
  const weight = sum(packed, 'weight')
  const value = sum(packed, 'value')
  const over = weight > TRIP.capacity
  const message = over
    ? `${weight - TRIP.capacity} kg over the limit. Something has to come out.`
    : value === BEST
      ? `${money(value, true)}. No other pack beats that.`
      : `${money(value, true)} so far. A better pack exists.`
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 sm:gap-8">
      <Backpack items={packed} capacity={TRIP.capacity} className="w-full" />
      <div>
        <ul className="grid gap-2">
          {TRIP.items.map((it) => {
            const on = picked.includes(it.id)
            return (
              <li key={it.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onClick={() => setPicked(on ? picked.filter((x) => x !== it.id) : [...picked, it.id])}
                  className={`flex w-full items-center gap-3 rounded-lg border px-3 py-2 text-left leading-tight transition-colors ${
                    on ? 'border-good bg-good-tint' : 'border-line-strong bg-surface hover:border-ink'
                  }`}
                >
                  <ItemIcon name={it.name} className="size-6 shrink-0 max-sm:hidden" />
                  <span>
                    <span className="block font-semibold">{it.name}</span>
                    <span className="text-sm text-soft tabular-nums">
                      {it.weight} kg, {money(it.value, true)}
                    </span>
                  </span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <p aria-live="polite" className={`col-span-2 text-center font-semibold ${over ? 'text-bad' : value === BEST ? 'text-good' : ''}`}>
        {message}
      </p>
    </div>
  )
}

const ROADMAP = [
  { title: 'Understanding the Knapsack Problem', text: 'What you are packing, what limits you, and what counts as the best pack.', section: 0 },
  { title: 'Exploring the three approaches', text: 'Try everything, grab the best-looking item, or remember smaller answers.', section: 1 },
  { title: 'Understanding Dynamic Programming', text: 'One yes-or-no decision, repeated, with every answer written down.', section: 2, only: [0, 1, 2, 3] },
  { title: 'Visualising the DP table', text: 'Fill the table one cell at a time and see where each number comes from.', section: 2, only: [4, 5] },
  { title: 'Learning the Python implementation', text: 'Step through real code while its variables change beside it.', section: 3 },
  { title: 'Testing your knowledge', text: 'Four hands-on activities and a ten-question quiz.', section: 5 },
]

function Roadmap() {
  const { isDone, count, reset } = useProgress()
  return (
    <>
      <ol className="border-t border-line">
        {ROADMAP.map((step, n) => {
          const section = COURSE[step.section]
          const chapters = step.only ? step.only.map((k) => section.chapters[k]) : section.chapters
          const hrefs = chapters.map((c) => hrefOf(section, c))
          const done = hrefs.filter(isDone).length
          const complete = done === hrefs.length
          return (
            <li key={step.title}>
              <Link
                to={hrefs.find((h) => !isDone(h)) ?? hrefs[0]}
                className="group grid grid-cols-[2.5rem_minmax(0,1fr)] items-baseline gap-x-4 border-b border-line py-5 sm:grid-cols-[2.5rem_minmax(0,5fr)_minmax(0,6fr)_7rem]"
              >
                <span className={`font-display text-2xl font-semibold ${complete ? 'text-good' : 'text-plum'}`}>
                  {complete ? <Check aria-hidden className="size-6 translate-y-1" strokeWidth={3} /> : n + 1}
                </span>
                <span className="font-display text-xl font-semibold group-hover:underline">{step.title}</span>
                <span className="text-soft max-sm:col-start-2">{step.text}</span>
                <span className="text-sm text-soft tabular-nums max-sm:col-start-2 sm:text-right">
                  {complete ? 'Complete' : `${done} of ${hrefs.length} done`}
                </span>
              </Link>
            </li>
          )
        })}
      </ol>
      {count > 0 && (
        <Button variant="quiet" size="sm" className="mt-4" onClick={reset}>
          Clear my progress
        </Button>
      )}
    </>
  )
}

export default function Home() {
  const { count, next } = useProgress()
  return (
    <>
      <section className="mx-auto grid max-w-7xl items-center gap-12 px-4 pt-10 pb-16 sm:px-6 lg:grid-cols-[minmax(0,6fr)_minmax(0,6fr)] lg:pt-14">
        <div>
          <PageTitle documentTitle="Home" className="max-w-[14ch] text-4xl sm:text-5xl lg:text-6xl">
            Understand the Knapsack Problem, One Step at a Time.
          </PageTitle>
          <p className="max-w-[52ch] text-lg text-soft">
            A bag has a weight limit. You want the most valuable things to fit inside it. Learn why that is harder than it sounds, and how
            Dynamic Programming solves it by filling in a table you can follow cell by cell.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to={next?.href ?? '/basics/the-problem'}>{count > 0 && next ? 'Continue learning' : 'Start Learning'}</ButtonLink>
            <ButtonLink to="/algorithms" variant="secondary">
              Explore Algorithms
            </ButtonLink>
          </div>
        </div>
        <HeroPack />
      </section>

      <section className="border-y border-line bg-surface py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6">
          <h2 className="max-w-[24ch] text-3xl">You are going on a trip, and your backpack carries 10 kg</h2>
          <p className="mt-4 mb-10 max-w-[66ch] text-soft">
            Together your five things weigh 15 kg, so some must stay home. Choosing which ones is the Knapsack Problem. Pick a term to find it in the
            picture.
          </p>
          <Anatomy />
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="mb-8 text-3xl">Your route through the course</h2>
        <Roadmap />
      </section>

      <section className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <h2 className="text-2xl">Colours always mean the same thing</h2>
        <div>
          <p className="mb-4 max-w-[60ch] text-soft">Every figure uses these five colours the same way, from the first backpack to the last table.</p>
          <Legend />
        </div>
      </section>
    </>
  )
}
