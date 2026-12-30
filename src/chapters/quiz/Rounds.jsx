import { useState } from 'react'
import { Button } from '../../components/ui.jsx'
import { useProgress } from '../../lib/progress.jsx'

/**
 * Runs a list of rounds one at a time, keeps score and offers a retry.
 * `children(round, { answered, answer })` draws one round; it calls
 * answer(isCorrect) once, and the Next button appears after that.
 */
export function Rounds({ rounds, href, noun = 'Round', children, review }) {
  const [at, setAt] = useState(0)
  const [results, setResults] = useState([])
  const [run, setRun] = useState(0)
  const { markDone } = useProgress()
  const answered = results.length > at
  const finished = at >= rounds.length
  const score = results.filter(Boolean).length

  const answer = (correct) => {
    if (answered) return
    const next = [...results, correct]
    setResults(next)
    if (next.length === rounds.length) markDone(href)
  }
  const restart = () => {
    setAt(0)
    setResults([])
    setRun(run + 1)
  }

  const track = (
    <div className="mb-6 flex items-center gap-4">
      <ol aria-label="Results so far" className="flex grow gap-1">
        {rounds.map((_, k) => {
          const state = k < results.length ? (results[k] ? 'bg-good' : 'bg-bad') : k === at ? 'bg-now' : 'bg-line'
          const word = k < results.length ? (results[k] ? 'correct' : 'incorrect') : k === at ? 'current' : 'not answered'
          return (
            <li key={k} className={`h-2 grow rounded-sm ${state}`}>
              <span className="sr-only">
                {noun} {k + 1}: {word}
              </span>
            </li>
          )
        })}
      </ol>
      <p className="text-sm text-soft tabular-nums">{finished ? 'Finished' : `${noun} ${at + 1} of ${rounds.length}`}</p>
    </div>
  )

  if (finished) {
    const all = score === rounds.length
    return (
      <div className="mt-6">
        {track}
        <p className="font-display text-3xl font-semibold" role="status">
          You got {score} of {rounds.length}
        </p>
        <p className="mt-2 max-w-[60ch] text-soft">
          {all ? 'Every one correct. You understand this well.' : score >= rounds.length * 0.75 ? 'Strong work. Check the explanation for what you missed, then try for a full score.' : score >= rounds.length / 2 ? 'A solid start. Read the explanations for the ones you missed, then try again.' : 'This is hard at first. Go back to the lesson, step through the figure slowly, then try again.'}
        </p>
        <Button className="mt-5" onClick={restart}>
          Try again
        </Button>
        {review?.(results)}
      </div>
    )
  }
  return (
    <div className="mt-6">
      {track}
      <div key={`${run}-${at}`}>{children(rounds[at], { answered, answer })}</div>
      {answered && (
        <Button className="mt-6" onClick={() => setAt(at + 1)}>
          {at === rounds.length - 1 ? 'See my score' : `Next ${noun.toLowerCase()}`}
        </Button>
      )}
    </div>
  )
}

/** Big answer buttons. After answering, right and wrong are marked with words too. */
export function Answers({ options, correct, onPick, answered, className = 'grid gap-2' }) {
  const [picked, setPicked] = useState(null)
  return (
    <div className={className} role="group" aria-label="Answers">
      {options.map((o) => {
        const isRight = o.value === correct
        const look = !answered
          ? 'border-line-strong bg-surface hover:border-ink'
          : isRight
            ? 'border-good bg-good-tint'
            : picked === o.value
              ? 'border-bad bg-bad-tint'
              : 'border-line bg-surface text-faint'
        return (
          <button
            key={String(o.value)}
            type="button"
            disabled={answered}
            onClick={() => {
              setPicked(o.value)
              onPick(o.value)
            }}
            className={`flex min-h-12 items-center justify-between gap-3 rounded-lg border px-4 py-2.5 text-left font-medium transition-colors disabled:cursor-default ${look}`}
          >
            <span>{o.label}</span>
            {answered && isRight && <span className="text-sm font-semibold text-good">Correct answer</span>}
            {answered && !isRight && picked === o.value && <span className="text-sm font-semibold text-bad">Your answer</span>}
          </button>
        )
      })}
    </div>
  )
}
