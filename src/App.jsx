import { Component, lazy, Suspense, useEffect } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { motion, MotionConfig } from 'framer-motion'
import { Header } from './components/Header.jsx'
import { PageTitle } from './components/PageTitle.jsx'
import { Button } from './components/ui.jsx'
import { ProgressProvider } from './lib/progress.jsx'
import Home from './pages/Home.jsx'

const Basics = lazy(() => import('./pages/Basics.jsx'))
const Algorithms = lazy(() => import('./pages/Algorithms.jsx'))
const DynamicProgramming = lazy(() => import('./pages/DynamicProgramming.jsx'))
const Python = lazy(() => import('./pages/Python.jsx'))
const Playground = lazy(() => import('./pages/Playground.jsx'))
const Quiz = lazy(() => import('./pages/Quiz.jsx'))

function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <PageTitle>This page does not exist</PageTitle>
      <p className="text-soft">
        The address may have a typo. <Link className="underline" to="/">Go to the home page</Link> to find your lesson.
      </p>
    </div>
  )
}

/** A failed chunk download (for example after going offline) lands here instead of a blank page. */
class ErrorBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  render() {
    if (!this.state.failed) return this.props.children
    return (
      <div className="mx-auto max-w-xl px-4 py-24">
        <h1 className="text-3xl">This lesson could not load</h1>
        <p className="my-4 text-soft">Check your connection, then reload. Your progress is saved in this browser.</p>
        <Button onClick={() => window.location.reload()}>Reload</Button>
      </div>
    )
  }
}

export default function App() {
  const { pathname } = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return (
    <MotionConfig reducedMotion="user">
      <ProgressProvider>
        <a href="#main" className="sr-only z-50 rounded bg-surface px-4 py-2 focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
          Skip to content
        </a>
        <Header />
        <main id="main" tabIndex={-1} className="min-h-[80vh] outline-none">
          <motion.div key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
            <ErrorBoundary key={pathname}>
              <Suspense fallback={<p className="p-10 text-center text-soft">Loading lesson</p>}>
                <Routes>
                  <Route path="/" element={<Home />} />
                  <Route path="/basics/:slug?" element={<Basics />} />
                  <Route path="/algorithms/:slug?" element={<Algorithms />} />
                  <Route path="/dynamic-programming/:slug?" element={<DynamicProgramming />} />
                  <Route path="/python/:slug?" element={<Python />} />
                  <Route path="/playground" element={<Playground />} />
                  <Route path="/quiz/:slug?" element={<Quiz />} />
                  <Route path="*" element={<NotFound />} />
                </Routes>
              </Suspense>
            </ErrorBoundary>
          </motion.div>
        </main>
        <footer className="mt-20 border-t border-line">
          <p className="mx-auto max-w-7xl px-4 py-8 text-sm text-soft sm:px-6">
            KnapSack runs entirely in your browser. Your progress is stored on this device only.
          </p>
        </footer>
      </ProgressProvider>
    </MotionConfig>
  )
}
