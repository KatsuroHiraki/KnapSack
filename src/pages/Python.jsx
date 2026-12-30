import { Course } from '../components/Course.jsx'
import { Walkthrough } from '../chapters/python/Walkthrough.jsx'
import { Questions } from '../chapters/python/Questions.jsx'
import { Complexity } from '../chapters/python/Complexity.jsx'

export default function Python() {
  return <Course path="/python" chapters={{ walkthrough: Walkthrough, questions: Questions, complexity: Complexity }} />
}
