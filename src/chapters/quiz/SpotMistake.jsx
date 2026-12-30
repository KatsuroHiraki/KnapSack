import { useState } from 'react'
import { PythonCode } from '../../components/PythonCode.jsx'
import { C, Feedback, Prose } from '../../components/ui.jsx'
import { MISTAKES } from '../../data/mistakes.js'
import { Rounds } from './Rounds.jsx'

function Round({ round, answered, answer }) {
  const [picked, setPicked] = useState(null)
  const correct = round.lines.includes(picked)
  const tones = answered ? { ...(picked && { [picked]: 'bad' }), ...Object.fromEntries(round.lines.map((l) => [l, 'good'])) } : {}
  return (
    <>
      <p className="mb-1 font-display text-xl font-semibold">Which line is wrong?</p>
      <p className="mb-4 text-soft">
        What goes wrong: {round.symptom} Select the line that causes it.
      </p>
      <PythonCode
        code={round.code}
        tones={tones}
        disabled={answered}
        label="Code with one mistake"
        onLine={(l) => {
          if (answered) return
          setPicked(l)
          answer(round.lines.includes(l))
        }}
      />
      <div aria-live="polite" className="mt-5">
        {answered && (
          <Feedback correct={correct} title={correct ? `Found it, line ${round.lines[0]}` : `The mistake is on line ${round.lines[0]}`}>
            <p>{round.why}</p>
            <p className="mt-2">
              It should be <C>{round.fix}</C>
            </p>
          </Feedback>
        )}
      </div>
    </>
  )
}

export function SpotMistake({ href }) {
  return (
    <>
      <Prose>
        <p>Each program has exactly one broken line. The description tells you what goes wrong when it runs. Find the cause.</p>
      </Prose>
      <Rounds rounds={MISTAKES} href={href} noun="Program">
        {(round, api) => <Round round={round} {...api} />}
      </Rounds>
    </>
  )
}
