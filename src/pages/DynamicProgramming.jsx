import { Course } from '../components/Course.jsx'
import { TheIdea } from '../chapters/dp/TheIdea.jsx'
import { TheDecision } from '../chapters/dp/TheDecision.jsx'
import { TheState } from '../chapters/dp/TheState.jsx'
import { TheRecurrence } from '../chapters/dp/TheRecurrence.jsx'
import { TheTable } from '../chapters/dp/TheTable.jsx'
import { TheAnswer } from '../chapters/dp/TheAnswer.jsx'

export default function DynamicProgramming() {
  return (
    <Course
      path="/dynamic-programming"
      chapters={{
        'the-idea': TheIdea,
        'the-decision': TheDecision,
        'the-state': TheState,
        'the-recurrence': TheRecurrence,
        'the-table': TheTable,
        'the-answer': TheAnswer,
      }}
    />
  )
}
