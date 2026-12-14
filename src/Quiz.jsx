import { useEffect, useState } from 'react'
import { Q_BY_ID } from './data/questions.js'
import { TOPIC_BY_ID } from './data/topics.js'

// Re-flow PDF line breaks into paragraphs while keeping lists and "Correct Answer:" lines separate.
function formatExplanation(text) {
  const lines = text.split('\n')
  const paras = []
  for (const line of lines) {
    const startsNew =
      !paras.length ||
      /^(\d+[.)]|[-•*]|Correct Answer|Option [A-F]|[A-F]\.|"|“|Why |Reference|https?:)/.test(line) ||
      /[:.]$/.test(paras[paras.length - 1]) && paras[paras.length - 1].length < 70
    if (startsNew) paras.push(line)
    else paras[paras.length - 1] += ' ' + line
  }
  return paras
}

// Status of a question from this session first, then from your whole history.
function statusOf(id, answers, progress) {
  const a = answers[id]
  if (a?.submitted) return a.correct ? 'ok' : 'no'
  const h = progress.attempts[id]
  if (h) return h.lastCorrect ? 'ok' : 'no'
  return 'new'
}

// Numbered map of every question in the session: green = right last time, red = wrong last time,
// grey = not done, ★ = bookmarked. The filters jump to the next question of that kind.
function QuestionMap({ ids, index, answers, progress, onJump }) {
  const [open, setOpen] = useState(ids.length <= 150)
  const info = ids.map((id) => ({
    id,
    status: statusOf(id, answers, progress),
    wrong: progress.wrong.includes(id),
    marked: progress.bookmarks.includes(id),
  }))
  const groups = [
    { key: 'done', label: '✅ Done', test: (x) => x.status !== 'new', cls: '' },
    { key: 'wrong', label: '❌ Wrong list', test: (x) => x.wrong, cls: 'bad' },
    { key: 'marked', label: '⭐ Bookmarked', test: (x) => x.marked, cls: 'warn' },
    { key: 'new', label: '🆕 Not done', test: (x) => x.status === 'new', cls: '' },
  ]
  const jumpNext = (test) => {
    for (let k = 1; k <= ids.length; k++) {
      const i = (index + k) % ids.length
      if (test(info[i])) return onJump(i)
    }
  }
  return (
    <div className="qmap">
      <div className="qmap-bar">
        {groups.map((g) => {
          const n = info.filter(g.test).length
          return (
            <button key={g.key} className={`chip ${g.cls}`} disabled={!n} onClick={() => jumpNext(g.test)} title="Jump to the next one">
              {g.label} {n}
            </button>
          )
        })}
        <button className="link" onClick={() => setOpen(!open)}>{open ? 'Hide question map' : 'Show question map'}</button>
      </div>
      {open && (
        <div className="qmap-grid">
          {info.map((x, i) => (
            <button
              key={x.id}
              className={`qbox ${x.status} ${x.wrong ? 'inwrong' : ''} ${i === index ? 'cur' : ''}`}
              onClick={() => onJump(i)}
              title={`Q${x.id}${x.status === 'ok' ? ' · right last time' : x.status === 'no' ? ' · wrong last time' : ' · not done'}${x.wrong ? ' · in wrong list' : ''}${x.marked ? ' · bookmarked' : ''}`}
            >
              {i + 1}
              {x.marked && <span className="star">★</span>}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

const sameSet = (a, b) => a.length === b.length && a.every((x) => b.includes(x))

export default function Quiz({ session, store, onExit, openNotes, active }) {
  const { progress, record, toggleBookmark, removeWrong, saveSession, clearSession } = store
  const ids = session.ids
  // A continued session starts where it was left.
  const [index, setIndex] = useState(Math.min(session.index || 0, ids.length - 1))
  // per-question state within this session: { selected: [], submitted, correct }
  const [answers, setAnswers] = useState(session.answers || {})
  const [finished, setFinished] = useState(false)

  // Remember the position so "Practise" continues here next time; a finished session is forgotten.
  useEffect(() => {
    if (finished) clearSession(session.title)
    else if (index > 0 || Object.values(answers).some((a) => a.submitted)) saveSession(session.title, { ids, index, answers })
  }, [index, answers, finished]) // eslint-disable-line react-hooks/exhaustive-deps

  const q = Q_BY_ID[ids[index]]
  const st = answers[q.id] || { selected: [], submitted: false }
  const need = q.type === 'multi' ? q.answer.length : 1
  const bookmarked = progress.bookmarks.includes(q.id)
  const inWrong = progress.wrong.includes(q.id)
  const topic = TOPIC_BY_ID[q.topic]

  const setSt = (patch) => setAnswers((a) => ({ ...a, [q.id]: { ...st, ...patch } }))

  const choose = (key) => {
    if (st.submitted) return
    if (q.type === 'multi') {
      const sel = st.selected.includes(key) ? st.selected.filter((k) => k !== key) : [...st.selected, key].slice(-need)
      setSt({ selected: sel })
    } else {
      setSt({ selected: [key] })
    }
  }

  const submit = () => {
    if (st.submitted || st.selected.length !== need) return
    const correct = sameSet(st.selected, q.answer)
    setSt({ submitted: true, correct })
    record(q.id, correct)
  }

  const selfGrade = (correct) => {
    setSt({ submitted: true, revealed: true, correct })
    record(q.id, correct)
  }

  const go = (d) => {
    const n = index + d
    if (n >= ids.length) setFinished(true)
    else if (n >= 0) setIndex(n)
    window.scrollTo(0, 0)
  }

  // Keyboard shortcuts: A–F / 1–6 choose, Enter submit/next, ←/→ navigate, B bookmark.
  useEffect(() => {
    if (!active || finished) return
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.metaKey || e.ctrlKey) return
      const k = e.key.toUpperCase()
      const keys = q.options.map((o) => o.key)
      if (q.type !== 'hotspot' && keys.includes(k)) choose(k)
      else if (/^[1-6]$/.test(k) && keys[+k - 1]) choose(keys[+k - 1])
      else if (k === 'ENTER') (st.submitted ? go(1) : q.type === 'hotspot' ? setSt({ revealed: true }) : submit())
      else if (k === 'ARROWRIGHT') go(1)
      else if (k === 'ARROWLEFT') go(-1)
      else if (k === 'B') toggleBookmark(q.id)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })

  if (finished) {
    const done = ids.filter((id) => answers[id]?.submitted)
    const right = done.filter((id) => answers[id].correct)
    const missed = done.filter((id) => !answers[id].correct)
    return (
      <div className="quiz summary">
        <h1>{session.title}: results</h1>
        <div className="score">
          {right.length} / {done.length} correct
          {done.length > 0 && <span> ({Math.round((right.length / done.length) * 100)}%)</span>}
        </div>
        {session.title.startsWith('Mock') && done.length > 0 && (
          <p className="muted">The real exam passes at a scaled 700/1000; aim for 75%+ here to be comfortable.</p>
        )}
        {missed.length > 0 && (
          <>
            <h3>Missed this session</h3>
            <ul className="missed">
              {missed.map((id) => (
                <li key={id}>
                  <button className="link" onClick={() => { setFinished(false); setIndex(ids.indexOf(id)) }}>
                    Q{id}
                  </button>{' '}
                  {Q_BY_ID[id].question.slice(0, 120)}…
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="actions">
          <button onClick={() => { setFinished(false); setIndex(0) }}>Review from start</button>
          <button className="primary" onClick={onExit}>Back to topics</button>
        </div>
      </div>
    )
  }

  const answeredCount = ids.filter((id) => answers[id]?.submitted).length
  const correctCount = ids.filter((id) => answers[id]?.correct).length

  return (
    <div className="quiz">
      <div className="quiz-head">
        <button onClick={onExit}>← Topics</button>
        <div className="title">
          <strong>{session.title}</strong>
          <small>
            {index + 1} of {ids.length} · {correctCount}/{answeredCount} correct this session
          </small>
        </div>
        <button onClick={() => setFinished(true)}>Finish</button>
      </div>
      <div className="progress-line">
        <span style={{ width: `${((index + 1) / ids.length) * 100}%` }} />
      </div>
      <QuestionMap ids={ids} index={index} answers={answers} progress={progress} onJump={(i) => { setIndex(i); window.scrollTo(0, 0) }} />

      <div className="nav">
        <button disabled={index === 0} onClick={() => go(-1)}>← Previous</button>
        <span className="nav-pos">Question {index + 1} of {ids.length}</span>
        <button className="primary" onClick={() => go(1)}>{index === ids.length - 1 ? 'Finish' : 'Next →'}</button>
      </div>

      <article className="card">
        <div className="q-meta">
          <span className="qid">Q{q.id}</span>
          <button className="chip" onClick={() => openNotes(q.topic)} title="Open key points for this topic">
            {topic.icon} {topic.name}
          </button>
          {q.type === 'multi' && <span className="chip warn">Choose {need}</span>}
          {q.type === 'hotspot' && <span className="chip">Matching / ordering</span>}
          {progress.attempts[q.id] && !st.submitted && (
            <span className={`chip ${progress.attempts[q.id].lastCorrect ? 'good' : 'bad'}`}>
              Done before: {progress.attempts[q.id].lastCorrect ? 'right' : 'wrong'} last time ({progress.attempts[q.id].tries}×)
            </span>
          )}
          {inWrong && <span className="chip bad">In wrong list</span>}
          <button className={`bookmark ${bookmarked ? 'on' : ''}`} onClick={() => toggleBookmark(q.id)} title="Bookmark (B)">
            {bookmarked ? '★ Bookmarked' : '☆ Bookmark'}
          </button>
        </div>

        <p className="question">{q.question}</p>
        {q.images.map((src) => (
          <img key={src} className="q-img" src={`/img/${src}`} alt="Question options" />
        ))}

        {q.type !== 'hotspot' && (
          <div className="options">
            {q.options.map((o) => {
              const sel = st.selected.includes(o.key)
              const isAns = q.answer.includes(o.key)
              let cls = 'option'
              if (sel) cls += ' selected'
              if (st.submitted && isAns) cls += ' correct'
              if (st.submitted && sel && !isAns) cls += ' wrong'
              return (
                <button key={o.key} className={cls} onClick={() => choose(o.key)} disabled={st.submitted}>
                  <span className="key">{o.key}</span>
                  <span>{o.text}</span>
                </button>
              )
            })}
          </div>
        )}

        {q.type === 'hotspot' && !st.revealed && (
          <div className="actions">
            <p className="muted">Work out your answer on paper, then reveal and mark yourself.</p>
            <button className="primary" onClick={() => setSt({ revealed: true })}>Reveal answer</button>
          </div>
        )}

        {q.type !== 'hotspot' && !st.submitted && (
          <div className="actions">
            <button className="primary" disabled={st.selected.length !== need} onClick={submit}>
              Check answer
            </button>
            <span className="muted hint">Keys: A–E choose · Enter check/next · ← → move · B bookmark</span>
          </div>
        )}

        {(st.submitted || st.revealed) && (
          <div className={`feedback ${q.type === 'hotspot' && !st.submitted ? '' : st.correct ? 'good' : 'bad'}`}>
            {q.type !== 'hotspot' && (
              <h3>{st.correct ? '✅ Correct' : `❌ Not quite. Correct answer: ${q.answer.join(', ')}`}</h3>
            )}
            {q.type === 'hotspot' && (
              <>
                <h3>Correct answer</h3>
                {q.answerImages.map((src) => (
                  <img key={src} className="q-img" src={`/img/${src}`} alt="Correct answer" />
                ))}
                {!st.submitted && (
                  <div className="actions">
                    <button className="good-btn" onClick={() => selfGrade(true)}>I got it right</button>
                    <button className="bad-btn" onClick={() => selfGrade(false)}>I got it wrong</button>
                  </div>
                )}
                {st.submitted && <p><b>{st.correct ? '✅ Marked correct' : '❌ Marked wrong'}</b></p>}
              </>
            )}
            {q.explanation && (
              <div className="explanation">
                <h4>Explanation</h4>
                {formatExplanation(q.explanation).map((p, i) => (
                  <p key={i}>{p}</p>
                ))}
              </div>
            )}
            {q.type !== 'hotspot' &&
              q.answerImages.map((src) => <img key={src} className="q-img" src={`/img/${src}`} alt="Explanation" />)}
            <div className="actions">
              {!bookmarked && (
                <button className="warn-outline" onClick={() => toggleBookmark(q.id)}>☆ Not sure? Bookmark to revisit</button>
              )}
              {inWrong && st.submitted && st.correct && (
                <button className="good-btn" onClick={() => removeWrong(q.id)}>✓ Got it now: remove from wrong list</button>
              )}
              <button className="link" onClick={() => openNotes(q.topic)}>📖 Key points: {topic.name}</button>
            </div>
          </div>
        )}
      </article>

    </div>
  )
}
