import { useEffect, useRef } from 'react'
import { Link, Navigate, NavLink, useNavigate, useParams } from 'react-router-dom'
import { ArrowRight, Check } from 'lucide-react'
import { COURSE, LESSONS, hrefOf } from '../data/course.js'
import { useProgress } from '../lib/progress.jsx'
import { PageTitle } from './PageTitle.jsx'
import { Button } from './ui.jsx'

/** "Done, next lesson" bar. It is the one place a reading lesson gets marked complete. */
export function LessonFooter({ href }) {
  const { markDone } = useProgress()
  const navigate = useNavigate()
  const at = LESSONS.findIndex((l) => l.href === href)
  const prev = LESSONS[at - 1]
  const next = LESSONS[at + 1]
  return (
    <div className="mt-16 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
      {prev ? (
        <Link to={prev.href} className="py-2 font-medium text-soft underline underline-offset-4 hover:text-ink">
          Back to {prev.title}
        </Link>
      ) : (
        <span />
      )}
      <Button
        className="py-2"
        onClick={() => {
          markDone(href)
          navigate(next ? next.href : '/')
        }}
      >
        {next ? `Done, next: ${next.title}` : 'Finish the course'}
        <ArrowRight aria-hidden className="size-4 shrink-0" />
      </Button>
    </div>
  )
}

/** Shared shell for every multi-chapter section: chapter list, content, footer. */
export function Course({ path, chapters }) {
  const { slug } = useParams()
  const { isDone } = useProgress()
  const strip = useRef(null)
  useEffect(() => {
    // On small screens the chapter list scrolls sideways: keep the current chapter in view.
    const el = strip.current
    const current = el?.querySelector('[aria-current="page"]')
    if (current) el.scrollLeft = current.offsetLeft - el.offsetLeft - 16
  }, [slug])
  const section = COURSE.find((s) => s.path === path)
  const chapter = section.chapters.find((c) => c.slug === slug)
  if (!chapter) return <Navigate to={hrefOf(section, section.chapters[0])} replace />
  const href = hrefOf(section, chapter)
  const Body = chapters[slug]

  return (
    <div className="mx-auto grid max-w-7xl grid-cols-[minmax(0,1fr)] gap-x-12 px-4 py-8 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] lg:py-12">
      <nav aria-label={`${section.nav} chapters`} className="mb-8 min-w-0 lg:mb-0">
        <div className="lg:sticky lg:top-24">
          <p className="mb-3 font-display text-lg font-semibold">{section.nav}</p>
          <ol ref={strip} className="flex gap-1 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:border-l-2 lg:border-line lg:pb-0">
            {section.chapters.map((c) => {
              const to = hrefOf(section, c)
              return (
                <li key={c.slug} className="shrink-0">
                  <NavLink
                    to={to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 px-3 py-2 text-[0.95rem] lg:-ml-0.5 lg:border-l-2 ${
                        isActive ? 'border-plum font-semibold text-ink max-lg:rounded-md max-lg:bg-sunk' : 'border-transparent text-soft hover:text-ink'
                      }`
                    }
                  >
                    {c.title}
                    {isDone(to) && <Check className="size-4 shrink-0 text-good" strokeWidth={3} aria-label="completed" role="img" />}
                  </NavLink>
                </li>
              )
            })}
          </ol>
        </div>
      </nav>
      <article className="min-w-0 max-w-4xl">
        <PageTitle key={href}>{chapter.title}</PageTitle>
        <Body key={`${href}-body`} href={href} />
        <LessonFooter href={href} />
      </article>
    </div>
  )
}
