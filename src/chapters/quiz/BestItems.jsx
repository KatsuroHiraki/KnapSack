import { useState } from 'react'
import { Packer, pack, sum } from '../../components/Packer.jsx'
import { Button, Feedback, Prose } from '../../components/ui.jsx'
import { DECIDE, TRAP, TRIP, money } from '../../data/items.js'
import { dynamicProgramming } from '../../lib/algorithms.js'
import { Rounds } from './Rounds.jsx'

const ROUNDS = [
  { ...TRIP, capacity: 6, why: 'The three lightest items fill the bag exactly. Swapping any of them for clothes or books loses more than it gains.' },
  { ...DECIDE, why: 'The tent has the highest value and the best looking ratio, but it leaves 2 kg that only the torch can use. The camera and stove fill all 7 kg.' },
  { ...TRAP, why: 'The drone and the projector look best on their own, but both waste room. Two middle-sized items use all 10 kg.' },
]

function Round({ round, answered, answer }) {
  const [picked, setPicked] = useState([])
  const best = dynamicProgramming(round.items, round.capacity)
  const packed = pack(round.items, picked)
  const value = sum(packed, 'value')
  const over = sum(packed, 'weight') > round.capacity
  const correct = !over && value === best.value
  const marks = answered ? Object.fromEntries(best.selected.map((i) => [round.items[i].id, 'best'])) : {}
  return (
    <>
      <p className="mb-5 font-display text-xl font-semibold">The bag holds {round.capacity} kg. Pack the highest total value.</p>
      <Packer {...round} picked={picked} onChange={setPicked} disabled={answered} marks={marks}>
        {!answered && (
          <Button className="mt-4" disabled={!picked.length || over} onClick={() => answer(correct)}>
            Check my pack
          </Button>
        )}
      </Packer>
      <div aria-live="polite" className="mt-5">
        {answered && (
          <Feedback correct={correct} title={correct ? `Yes, ${money(best.value, round.currency)} is the best possible` : `Close, but ${money(best.value, round.currency)} is possible`}>
            <p>
              Best pack: {best.selected.map((i) => round.items[i].name).join(' + ')} at {best.weight} kg. {round.why}
            </p>
          </Feedback>
        )}
      </div>
    </>
  )
}

export function BestItems({ href }) {
  return (
    <>
      <Prose>
        <p>Three bags, three lists. Use whatever method you like. The best-looking item is not always part of the answer.</p>
      </Prose>
      <Rounds rounds={ROUNDS} href={href}>
        {(round, api) => <Round round={round} {...api} />}
      </Rounds>
    </>
  )
}
