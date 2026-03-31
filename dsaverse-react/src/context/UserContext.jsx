// src/context/UserContext.jsx
// React Context = global state that any component can read
// Without this, we'd have to pass username as a prop through every page
//
// How to use in any component:
//   import { useUser } from '../context/UserContext'
//   const { username, progress, refreshProgress } = useUser()

import { createContext, useContext, useState, useEffect } from 'react'
import { getProgress } from '../api'

const UserContext = createContext()

export function UserProvider({ children }) {
  const [username, setUsername] = useState(
    // Remember username across page refreshes using localStorage
    () => localStorage.getItem('dsaverse_user') || ''
  )
  const [progress, setProgress] = useState(null)
  const [loading, setLoading]   = useState(false)

  // Whenever username changes, fetch their progress from backend
  useEffect(() => {
    if (username) {
      fetchProgress()
    }
  }, [username])

  const fetchProgress = async () => {
    setLoading(true)
    try {
      const data = await getProgress(username)
      setProgress(data)
    } catch (err) {
      console.error('Could not load progress:', err)
    }
    setLoading(false)
  }

  const login = (name) => {
    localStorage.setItem('dsaverse_user', name)  // persist across refresh
    setUsername(name)
  }

  const logout = () => {
    localStorage.removeItem('dsaverse_user')
    setUsername('')
    setProgress(null)
  }

  return (
    <UserContext.Provider value={{
      username,
      progress,
      loading,
      login,
      logout,
      refreshProgress: fetchProgress,  // call this after completing an algo
    }}>
      {children}
    </UserContext.Provider>
  )
}

// Custom hook — cleaner than writing useContext(UserContext) every time
export const useUser = () => useContext(UserContext)
