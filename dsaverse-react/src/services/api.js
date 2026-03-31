// src/services/api.js
// All backend API calls live here in one place
// Import this wherever you need to talk to the backend
//
// Why one file? So if your backend URL changes,
// you only update it HERE, not in 10 different components

const BASE_URL = 'http://localhost:5000/api'

// ── Get a user's progress (or create them if new) ──
export const getProgress = async (username) => {
  const res  = await fetch(`${BASE_URL}/progress/${username}`)
  const json = await res.json()
  return json.data   // returns the progress object
}

// ── Mark an algorithm as completed ──
// algoId  = 'bubble', 'merge', etc.
// realmId = 'sorting', 'graphs', etc.
export const completeAlgo = async (username, algoId, realmId) => {
  const res = await fetch(`${BASE_URL}/progress/algo`, {
    method:  'POST',
    headers: { 'Content-Type': 'application/json' },
    body:    JSON.stringify({ username, algoId, realmId }),
  })
  const json = await res.json()
  return json.data   // returns updated progress
}

// ── Get top 10 leaderboard ──
export const getLeaderboard = async () => {
  const res  = await fetch(`${BASE_URL}/progress/leaderboard`)
  const json = await res.json()
  return json.data
}
