import { useState } from 'react'
import QUESTIONS from './data/questions.js'
import { useProgress } from './useProgress.js'
import Home from './Home.jsx'
import Quiz from './Quiz.jsx'
import Notes from './Notes.jsx'

function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

export default function App() {
  const store = useProgress()
  const [view, setView] = useState({ name: 'home' })
  const [shuffleOn, setShuffleOn] = useState(false)

  // Start a practice session from a list of question ids.
  // If an unfinished session with this title was saved, continue it unless opts.restart is set.
  const start = (title, ids, opts = {}) => {
    const saved = store.progress.sessions?.[title]
    if (saved && !opts.restart) {
      setView({ name: 'quiz', title, ids: saved.ids, index: saved.index, answers: saved.answers, mode: opts.mode || 'normal', key: Date.now() })
      window.scrollTo(0, 0)
      return
    }
    if (!ids.length) return
    if (saved) store.clearSession(title)
    const ordered = (opts.shuffle ?? shuffleOn) ? shuffle(ids) : ids
    const limited = opts.limit ? ordered.slice(0, opts.limit) : ordered
    setView({ name: 'quiz', title, ids: limited, mode: opts.mode || 'normal', key: Date.now() })
    window.scrollTo(0, 0)
  }

  const home = () => setView({ name: 'home' })

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={home}>
          <span className="logo">AIF-C01</span> AWS AI Practitioner Practice
        </button>
        <span className={`sync ${store.sync}`}>
          {{ loading: 'Loading progress…', saving: 'Saving…', saved: '✓ Saved to data/progress.json', offline: '⚠ Not saved to file (server unreachable)' }[store.sync]}
        </span>
      </header>
      <main>
        {view.name === 'home' && (
          <Home
            questions={QUESTIONS}
            store={store}
            start={start}
            openNotes={(topicId) => setView({ name: 'notes', topicId })}
            shuffleOn={shuffleOn}
            setShuffleOn={setShuffleOn}
          />
        )}
        {/* The quiz stays mounted (hidden) while its topic notes are open, so answers are not lost. */}
        {(view.name === 'quiz' || view.back) && (
          <div hidden={view.name !== 'quiz'}>
            {(() => {
              const s = view.name === 'quiz' ? view : view.back
              return <Quiz key={s.key} active={view.name === 'quiz'} session={s} store={store} onExit={home} openNotes={(topicId) => setView({ name: 'notes', topicId, back: s })} />
            })()}
          </div>
        )}
        {view.name === 'notes' && (
          <Notes
            topicId={view.topicId}
            onBack={() => (view.back ? setView(view.back) : home())}
            backLabel={view.back ? 'Back to quiz' : 'Back'}
            onPractise={(t) => start(t.name, QUESTIONS.filter((q) => q.topic === t.id).map((q) => q.id))}
            setTopic={(topicId) => setView({ ...view, topicId })}
          />
        )}
      </main>
    </div>
  )
}
