// src/api.js
// All backend fetch calls live here in one place
// So if your URL changes, you only update it here — not in every component

const BASE_URL = 'http://localhost:5000/api'

// ── Get a user's progress (or create them if new) ──
export const getProgress = async (username) => {
  const res  = await fetch(`${BASE_URL}/progress/${username}`)
  const data = await res.json()
  return data.data   // returns the progress object
}

// ── Mark an algorithm as completed ──
// Called when user finishes watching a sort visualization
export const completeAlgo = async (username, algoId, realmId) => {
  const res = await fetch(`${BASE_URL}/progress/algo`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ username, algoId, realmId }),
  })
  const data = await res.json()
  return data.data
}

// ── Get leaderboard ──
export const getLeaderboard = async () => {
  const res  = await fetch(`${BASE_URL}/progress/leaderboard`)
  const data = await res.json()
  return data.data
}
