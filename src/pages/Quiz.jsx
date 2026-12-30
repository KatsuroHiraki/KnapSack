import { Course } from '../components/Course.jsx'
import { BestItems } from '../chapters/quiz/BestItems.jsx'
import { PredictCell } from '../chapters/quiz/PredictCell.jsx'
import { IncludeExclude } from '../chapters/quiz/IncludeExclude.jsx'
import { SpotMistake } from '../chapters/quiz/SpotMistake.jsx'
import { MiniQuiz } from '../chapters/quiz/MiniQuiz.jsx'

export default function Quiz() {
  return (
    <Course
      path="/quiz"
      chapters={{
        'best-items': BestItems,
        'predict-cell': PredictCell,
        'include-exclude': IncludeExclude,
        'spot-mistake': SpotMistake,
        'mini-quiz': MiniQuiz,
      }}
    />
  )
}
