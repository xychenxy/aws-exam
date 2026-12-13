import { useCallback, useEffect, useRef, useState } from 'react'

// localStorage is only a fast cache now; the source of truth is data/progress.json,
// read and written through the dev server's /api/progress endpoint.
const KEY = 'aif-progress-v1'
const EMPTY = { attempts: {}, wrong: [], bookmarks: [], updatedAt: 0 }

function loadLocal() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return EMPTY
  }
}

const hasData = (p) => p && (Object.keys(p.attempts || {}).length || p.wrong?.length || p.bookmarks?.length)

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
        const useServer = hasData(server) && (server.updatedAt || 0) >= (local.updatedAt || 0)
        if (useServer) setProgress({ ...EMPTY, ...server })
        else if (hasData(local)) setProgress({ ...local, updatedAt: local.updatedAt || Date.now() }) // triggers upload
        loaded.current = true
        setSync('saved')
      })
      .catch(() => {
        loaded.current = true
        setSync('offline')
      })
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

  const reset = useCallback(() => update(() => EMPTY), [update])

  const exportData = useCallback(() => JSON.stringify(progress, null, 2), [progress])
  const importData = useCallback((text) => update(() => ({ ...EMPTY, ...JSON.parse(text) })), [update])

  return { progress, sync, record, toggleBookmark, removeWrong, reset, exportData, importData }
}
