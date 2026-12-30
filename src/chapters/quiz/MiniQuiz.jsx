import { Prose } from '../../components/ui.jsx'
import { QUESTIONS } from '../../data/quiz.js'
import { Answers, Rounds } from './Rounds.jsx'

const KEYS = ['A', 'B', 'C', 'D']

function Review({ results }) {
  const missed = QUESTIONS.filter((_, k) => !results[k])
  if (!missed.length) return null
  return (
    <div className="mt-10">
      <h2 className="mb-4 text-2xl">Worth another look</h2>
      <ul className="border-t border-line">
        {missed.map((q) => (
          <li key={q.q} className="border-b border-line py-4">
            <p className="font-semibold">{q.q}</p>
            <p className="mt-1">
              {q.options[q.answer]}. <span className="text-soft">{q.why}</span>
            </p>
          </li>
        ))}
      </ul>
    </div>
  )
}

export function MiniQuiz({ href }) {
  return (
    <>
      <Prose>
        <p>Ten questions covering the whole course. You see the explanation after each one, and you can retry as often as you like.</p>
      </Prose>
      <Rounds rounds={QUESTIONS} href={href} noun="Question" review={(results) => <Review results={results} />}>
        {(q, { answered, answer }) => (
          <Question q={q} answered={answered} answer={answer} />
        )}
      </Rounds>
    </>
  )
}

function Question({ q, answered, answer }) {
  return (
    <>
      <p className="mb-1 text-sm text-soft">{q.topic}</p>
      <p className="mb-5 max-w-[60ch] font-display text-xl font-semibold">{q.q}</p>
      <Answers
        options={q.options.map((o, k) => ({ value: k, label: `${KEYS[k]}. ${o}` }))}
        correct={q.answer}
        answered={answered}
        onPick={(k) => answer(k === q.answer)}
      />
      <div aria-live="polite" className="mt-5">
        {answered && <div className="rounded-lg bg-now-tint px-4 py-3">{q.why}</div>}
      </div>
    </>
  )
}
