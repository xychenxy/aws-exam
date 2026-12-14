import { useRef } from 'react'
import { DOMAINS, TOPICS } from './data/topics.js'

export default function Home({ questions, store, start, openNotes, shuffleOn, setShuffleOn }) {
  const { progress, reset, exportData, importData, clearSession } = store
  const sessions = Object.entries(progress.sessions || {}).sort((a, b) => b[1].savedAt - a[1].savedAt)
  const fileRef = useRef()
  const attempted = Object.keys(progress.attempts).length
  const lastCorrect = Object.values(progress.attempts).filter((a) => a.lastCorrect).length
  const allIds = questions.map((q) => q.id)
  const unanswered = allIds.filter((id) => !progress.attempts[id])

  const download = () => {
    const blob = new Blob([exportData()], { type: 'application/json' })
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = 'aif-c01-progress.json'
    a.click()
  }

  return (
    <div className="home">
      <section className="stats">
        <Stat label="Questions" value={questions.length} />
        <Stat label="Attempted" value={`${attempted}`} sub={`${Math.round((attempted / questions.length) * 100)}% covered`} />
        <Stat label="Last-try accuracy" value={attempted ? `${Math.round((lastCorrect / attempted) * 100)}%` : '–'} />
        <Stat label="Wrong list" value={progress.wrong.length} tone="bad" />
        <Stat label="Bookmarked" value={progress.bookmarks.length} tone="warn" />
      </section>

      {sessions.length > 0 && (
        <section className="resume">
          <h2>Continue where you left off</h2>
          {sessions.map(([title, s]) => {
            const answered = Object.values(s.answers || {}).filter((a) => a.submitted).length
            return (
              <div key={title} className="resume-row">
                <div>
                  <b>{title}</b>
                  <small className="muted">
                    {' '}· at question {s.index + 1} of {s.ids.length} · {answered} answered
                  </small>
                </div>
                <button className="primary" onClick={() => start(title, s.ids)}>▶ Continue</button>
                <button onClick={() => confirm(`Discard your place in "${title}"? Your answers stay recorded.`) && clearSession(title)}>Discard</button>
              </div>
            )
          })}
        </section>
      )}

      <section className="quick">
        <button className="big bad" disabled={!progress.wrong.length} onClick={() => start('My wrong answers', progress.wrong, { mode: 'wrong' })}>
          ❌ Redo wrong answers <b>{progress.wrong.length}</b>
        </button>
        <button className="big warn" disabled={!progress.bookmarks.length} onClick={() => start('Bookmarked questions', progress.bookmarks)}>
          ⭐ Redo bookmarked <b>{progress.bookmarks.length}</b>
        </button>
        <button className="big" disabled={!unanswered.length} onClick={() => start('Not yet attempted', unanswered)}>
          🆕 Unanswered <b>{unanswered.length}</b>
        </button>
        <button className="big" onClick={() => start('All questions', allIds)}>
          📄 All questions <b>{allIds.length}</b>
        </button>
        <button className="big primary" onClick={() => start('Mock exam (65 random)', allIds.filter((id) => questions[id - 1].type !== 'hotspot'), { shuffle: true, limit: 65 })}>
          ⏱️ Mock exam <b>65</b>
        </button>
      </section>

      <label className="toggle">
        <input type="checkbox" checked={shuffleOn} onChange={(e) => setShuffleOn(e.target.checked)} /> Shuffle question order
      </label>

      {DOMAINS.map((d) => (
        <section key={d.id} className="domain">
          <h2>
            {d.name} <span className="weight">exam weight {d.weight}</span>
          </h2>
          <div className="topic-grid">
            {TOPICS.filter((t) => t.domain === d.id).map((t) => {
              const ids = questions.filter((q) => q.topic === t.id).map((q) => q.id)
              const done = ids.filter((id) => progress.attempts[id]).length
              const ok = ids.filter((id) => progress.attempts[id]?.lastCorrect).length
              const wrong = ids.filter((id) => progress.wrong.includes(id))
              const marked = ids.filter((id) => progress.bookmarks.includes(id))
              return (
                <div key={t.id} className="topic-card">
                  <div className="topic-head">
                    <span className="icon">{t.icon}</span>
                    <div>
                      <h3>{t.name}</h3>
                      <small>
                        {ids.length} questions · {done} attempted · {done ? Math.round((ok / done) * 100) : 0}% correct
                      </small>
                    </div>
                  </div>
                  <div className="bar">
                    <span className="ok" style={{ width: `${(ok / ids.length) * 100}%` }} />
                    <span className="no" style={{ width: `${((done - ok) / ids.length) * 100}%` }} />
                  </div>
                  <div className="actions">
                    {progress.sessions?.[t.name] ? (
                      <>
                        <button className="primary" onClick={() => start(t.name, ids)}>
                          ▶ Continue {progress.sessions[t.name].index + 1}/{progress.sessions[t.name].ids.length}
                        </button>
                        <button onClick={() => start(t.name, ids, { restart: true })} title="Start this topic again from question 1">↺ Restart</button>
                      </>
                    ) : (
                      <button className="primary" onClick={() => start(t.name, ids)}>Practise</button>
                    )}
                    <button onClick={() => openNotes(t.id)}>📖 Key points</button>
                    {wrong.length > 0 && (
                      <button className="bad-outline" onClick={() => start(`${t.name}: wrong answers`, wrong, { mode: 'wrong' })}>❌ {wrong.length}</button>
                    )}
                    {marked.length > 0 && (
                      <button className="warn-outline" onClick={() => start(`${t.name}: bookmarked`, marked)}>⭐ {marked.length}</button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </section>
      ))}

      <section className="footer-tools">
        <button onClick={download}>Export progress</button>
        <button onClick={() => fileRef.current.click()}>Import progress</button>
        <input
          ref={fileRef}
          type="file"
          accept="application/json"
          hidden
          onChange={async (e) => {
            const f = e.target.files[0]
            if (f) importData(await f.text())
            e.target.value = ''
          }}
        />
        <button className="bad-outline" onClick={() => confirm('Clear all progress, wrong list and bookmarks?') && reset()}>
          Reset progress
        </button>
        <p className="muted">
          Progress is saved to data/progress.json in the project folder, so every browser shares it. Topics were assigned automatically by keyword, so a few questions may sit in a neighbouring topic.
          Answers come from the source PDF and may contain errors: if an answer looks wrong, check the AWS docs.
        </p>
      </section>
    </div>
  )
}

function Stat({ label, value, sub, tone }) {
  return (
    <div className={`stat ${tone || ''}`}>
      <div className="value">{value}</div>
      <div className="label">{label}</div>
      {sub && <div className="sub">{sub}</div>}
    </div>
  )
}
