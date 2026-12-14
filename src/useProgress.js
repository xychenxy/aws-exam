import { useCallback, useEffect, useRef, useState } from 'react'

// localStorage is only a fast cache now; the source of truth is data/progress.json,
// read and written through the dev server's /api/progress endpoint.
const KEY = 'aif-progress-v1'
// sessions: unfinished practice sessions by title, so you can continue where you left off.
const EMPTY = { attempts: {}, wrong: [], bookmarks: [], sessions: {}, updatedAt: 0 }

function loadLocal() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return EMPTY
  }
}

const hasData = (p) => p && (Object.keys(p.attempts || {}).length || p.wrong?.length || p.bookmarks?.length)

// Combine two records without losing anything: newest attempt per question, union of lists.
function merge(a, b) {
  const attempts = { ...a.attempts }
  for (const [id, x] of Object.entries(b.attempts || {})) {
    const y = attempts[id]
    if (!y || (x.lastAt || 0) > (y.lastAt || 0)) attempts[id] = x
  }
  const union = (p, q) => [...new Set([...(p || []), ...(q || [])])]
  const sessions = { ...a.sessions }
  for (const [k, x] of Object.entries(b.sessions || {})) {
    if (!sessions[k] || (x.savedAt || 0) > (sessions[k].savedAt || 0)) sessions[k] = x
  }
  return { ...EMPTY, attempts, sessions, wrong: union(a.wrong, b.wrong), bookmarks: union(a.bookmarks, b.bookmarks) }
}

export function useProgress() {
  const [progress, setProgress] = useState(loadLocal)
  // 'loading' until the file has been read; we never write before that, so a fresh browser can't wipe the file.
  const [sync, setSync] = useState('loading') // loading | saved | saving | offline
  const loaded = useRef(false)

  // On start, take whichever copy is newer: the file or this browser's cache.
  useEffect(() => {
    fetch('/api/progress')
      .then((r) => r.json())
      .then((server) => {
        const local = loadLocal()
        server = hasData(server) ? { ...EMPTY, ...server } : null
        if (hasData(local) && (!local.updatedAt || !server)) {
          // This browser has records that were never synced: keep a copy, then merge them into the file.
          if (!localStorage.getItem(KEY + '-backup')) localStorage.setItem(KEY + '-backup', JSON.stringify(local))
          setProgress({ ...merge(server || EMPTY, local), updatedAt: Date.now() }) // triggers upload
        } else if (server && server.updatedAt >= (local.updatedAt || 0)) {
          setProgress(server)
        } else if (hasData(local)) {
          setProgress({ ...local, updatedAt: Date.now() })
        }
        loaded.current = true
        setSync('saved')
      })
      .catch(() => {
        loaded.current = true
        setSync('offline')
      })
  }, [])

  // When you come back to this tab, pick up anything saved from another browser or tab meanwhile.
  useEffect(() => {
    const refresh = () => {
      if (document.visibilityState !== 'visible' || !loaded.current) return
      fetch('/api/progress')
        .then((r) => r.json())
        .then((server) => {
          if (hasData(server)) setProgress((p) => (server.updatedAt > (p.updatedAt || 0) ? { ...EMPTY, ...server } : p))
        })
        .catch(() => {})
    }
    document.addEventListener('visibilitychange', refresh)
    window.addEventListener('focus', refresh)
    return () => {
      document.removeEventListener('visibilitychange', refresh)
      window.removeEventListener('focus', refresh)
    }
  }, [])

  // Save to localStorage at once and to the file shortly after each change.
  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(progress))
    if (!loaded.current || !progress.updatedAt) return
    setSync('saving')
    const t = setTimeout(() => {
      fetch('/api/progress', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(progress) })
        .then((r) => setSync(r.ok ? 'saved' : 'offline'))
        .catch(() => setSync('offline'))
    }, 400)
    return () => clearTimeout(t)
  }, [progress])

  const update = useCallback((fn) => setProgress((p) => ({ ...fn(p), updatedAt: Date.now() })), [])

  const record = useCallback(
    (id, correct) =>
      update((p) => {
        const prev = p.attempts[id] || { tries: 0, correct: 0 }
        const attempts = {
          ...p.attempts,
          [id]: { tries: prev.tries + 1, correct: prev.correct + (correct ? 1 : 0), lastCorrect: correct, lastAt: Date.now() },
        }
        // A wrong answer always goes to the wrong list; a correct one never removes it automatically.
        const wrong = !correct && !p.wrong.includes(id) ? [...p.wrong, id] : p.wrong
        return { ...p, attempts, wrong }
      }),
    [update],
  )

  const toggleBookmark = useCallback(
    (id) =>
      update((p) => ({
        ...p,
        bookmarks: p.bookmarks.includes(id) ? p.bookmarks.filter((x) => x !== id) : [...p.bookmarks, id],
      })),
    [update],
  )

  const removeWrong = useCallback((id) => update((p) => ({ ...p, wrong: p.wrong.filter((x) => x !== id) })), [update])

  const saveSession = useCallback(
    (key, s) => update((p) => ({ ...p, sessions: { ...p.sessions, [key]: { ...s, savedAt: Date.now() } } })),
    [update],
  )

  const clearSession = useCallback(
    (key) =>
      update((p) => {
        const sessions = { ...p.sessions }
        delete sessions[key]
        return { ...p, sessions }
      }),
    [update],
  )

  const reset = useCallback(() => update(() => EMPTY), [update])

  const exportData = useCallback(() => JSON.stringify(progress, null, 2), [progress])
  const importData = useCallback((text) => update(() => ({ ...EMPTY, ...JSON.parse(text) })), [update])

  return { progress, sync, record, toggleBookmark, removeWrong, saveSession, clearSession, reset, exportData, importData }
}
