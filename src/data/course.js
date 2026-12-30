/** The whole course in learning order. Progress, sidebars and "next" links all read from here. */
export const COURSE = [
  {
    path: '/basics',
    nav: 'Knapsack Basics',
    chapters: [
      { slug: 'the-problem', title: 'The packing problem' },
      { slug: 'best-pack', title: 'What "best" means' },
      { slug: 'real-world', title: 'Where it shows up' },
    ],
  },
  {
    path: '/algorithms',
    nav: 'Algorithms',
    chapters: [
      { slug: 'brute-force', title: 'Brute force' },
      { slug: 'greedy', title: 'Greedy' },
      { slug: 'dynamic-programming', title: 'Dynamic Programming, briefly' },
      { slug: 'compare', title: 'Side by side' },
    ],
  },
  {
    path: '/dynamic-programming',
    nav: 'Dynamic Programming',
    chapters: [
      { slug: 'the-idea', title: 'Never solve it twice' },
      { slug: 'the-decision', title: 'Stage 1: The decision' },
      { slug: 'the-state', title: 'Stage 2: The DP state' },
      { slug: 'the-recurrence', title: 'Stage 3: The recurrence' },
      { slug: 'the-table', title: 'Stage 4: Building the table' },
      { slug: 'the-answer', title: 'Stage 5: Finding the answer' },
    ],
  },
  {
    path: '/python',
    nav: 'Python Tutorial',
    chapters: [
      { slug: 'walkthrough', title: 'Code walkthrough' },
      { slug: 'questions', title: 'Why is it written like that?' },
      { slug: 'complexity', title: 'Time and space' },
    ],
  },
  { path: '/playground', nav: 'Playground', chapters: [{ slug: '', title: 'Playground' }] },
  {
    path: '/quiz',
    nav: 'Quiz',
    chapters: [
      { slug: 'best-items', title: 'Choose the best items' },
      { slug: 'predict-cell', title: 'Predict the DP cell' },
      { slug: 'include-exclude', title: 'Include or exclude?' },
      { slug: 'spot-mistake', title: 'Spot the mistake' },
      { slug: 'mini-quiz', title: 'Mini quiz' },
    ],
  },
]

export const hrefOf = (section, chapter) => (chapter.slug ? `${section.path}/${chapter.slug}` : section.path)

export const LESSONS = COURSE.flatMap((section) =>
  section.chapters.map((chapter) => ({ href: hrefOf(section, chapter), title: chapter.title, section: section.nav })),
)
