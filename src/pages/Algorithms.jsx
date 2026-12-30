import { Course } from '../components/Course.jsx'
import { BruteForce } from '../chapters/algorithms/BruteForce.jsx'
import { Greedy } from '../chapters/algorithms/Greedy.jsx'
import { DpBrief } from '../chapters/algorithms/DpBrief.jsx'
import { Compare } from '../chapters/algorithms/Compare.jsx'

export default function Algorithms() {
  return (
    <Course
      path="/algorithms"
      chapters={{ 'brute-force': BruteForce, greedy: Greedy, 'dynamic-programming': DpBrief, compare: Compare }}
    />
  )
}
