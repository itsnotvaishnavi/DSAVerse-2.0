// src/context/ProgressContext.jsx
//
// React Context = a way to share state across ALL components
// without passing props down through every level
//
// How it works:
//   1. ProgressProvider wraps the whole app (in index.jsx)
//   2. Any component can call useProgress() to read/update progress
//   3. No more prop drilling!

import { createContext, useContext, useState, useEffect } from 'react'
import { getProgress } from '../services/api'

// 1. Create the context
const ProgressContext = createContext()

// 2. Provider component — wraps the app, holds the state
export function ProgressProvider({ children }) {
  const [user, setUser]         = useState(null)      // username string
  const [progress, setProgress] = useState(null)      // progress object from DB
  const [loading, setLoading]   = useState(false)

  // Load progress from backend whenever username changes
  useEffect(() => {
    if (!user) return
    setLoading(true)
    getProgress(user)
      .then(data => setProgress(data))
      .finally(() => setLoading(false))
  }, [user])

  // Called when user types their name on landing page
  const login = (username) => {
    setUser(username)
  }

  // Called after completing an algo — refreshes progress from DB
  const refreshProgress = async () => {
    if (!user) return
    const data = await getProgress(user)
    setProgress(data)
  }

  return (
    <ProgressContext.Provider value={{ user, progress, loading, login, refreshProgress }}>
      {children}
    </ProgressContext.Provider>
  )
}

// 3. Custom hook — makes it easy to use context in any component
// Usage: const { user, progress } = useProgress()
export function useProgress() {
  return useContext(ProgressContext)
}
