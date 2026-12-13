import { useCallback, useEffect, useState } from 'react'

const KEY = 'aif-progress-v1'
const EMPTY = { attempts: {}, wrong: [], bookmarks: [] }

function load() {
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY)) }
  } catch {
    return EMPTY
  }
}

// Progress is kept in the browser's localStorage, so it survives reloads.
export function useProgress() {
  const [progress, setProgress] = useState(load)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(progress))
  }, [progress])

  const record = useCallback((id, correct) => {
    setProgress((p) => {
      const prev = p.attempts[id] || { tries: 0, correct: 0 }
      const attempts = {
        ...p.attempts,
        [id]: { tries: prev.tries + 1, correct: prev.correct + (correct ? 1 : 0), lastCorrect: correct, lastAt: Date.now() },
      }
      // A wrong answer always goes to the wrong list; a correct one never removes it automatically.
      const wrong = !correct && !p.wrong.includes(id) ? [...p.wrong, id] : p.wrong
      return { ...p, attempts, wrong }
    })
  }, [])

  const toggleBookmark = useCallback((id) => {
    setProgress((p) => ({
      ...p,
      bookmarks: p.bookmarks.includes(id) ? p.bookmarks.filter((x) => x !== id) : [...p.bookmarks, id],
    }))
  }, [])

  const removeWrong = useCallback((id) => {
    setProgress((p) => ({ ...p, wrong: p.wrong.filter((x) => x !== id) }))
  }, [])

  const reset = useCallback(() => setProgress(EMPTY), [])

  const exportData = useCallback(() => JSON.stringify(progress, null, 2), [progress])
  const importData = useCallback((text) => setProgress({ ...EMPTY, ...JSON.parse(text) }), [])

  return { progress, record, toggleBookmark, removeWrong, reset, exportData, importData }
}
