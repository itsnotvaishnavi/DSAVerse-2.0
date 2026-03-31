// controllers/progressController.js
// Contains the actual logic for each API route
// Separated from routes so code stays clean and easy to test

const Progress = require('../models/Progress')

// ── GET /api/progress/:username ──
// Fetch a user's progress. If they don't exist yet, create them.
const getProgress = async (req, res) => {
  try {
    const { username } = req.params

    // findOneOrCreate pattern
    let progress = await Progress.findOne({ username })

    if (!progress) {
      // First time this user visits — create a fresh record
      progress = await Progress.create({ username })
    }

    res.json({ success: true, data: progress })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── POST /api/progress/algo ──
// Called when a user completes an algorithm visualization
// Body: { username, algoId, realmId }
const completeAlgo = async (req, res) => {
  try {
    const { username, algoId, realmId } = req.body

    const progress = await Progress.findOne({ username })
    if (!progress) {
      return res.status(404).json({ success: false, message: 'User not found' })
    }

    // Add algo to completedAlgos if not already there
    if (!progress.completedAlgos.includes(algoId)) {
      progress.completedAlgos.push(algoId)
      progress.stars += 5   // earn 5 stars per new algo completed
    }

    // Mark the realm as visited
    if (progress.realms[realmId]) {
      progress.realms[realmId].visited = true

      // Recalculate realm progress based on completed algos in that realm
      const realmAlgos = {
        sorting:   ['bubble', 'selection', 'insertion', 'merge', 'quick'],
        recursion: ['hanoi', 'fibonacci', 'climbing', 'nqueens', 'knapsack'],
        graphs:    ['dfs', 'bfs', 'dijkstra'],
        puzzles:   ['maze-dfs', 'maze-bfs', 'weighted-grid'],
      }

      const total = realmAlgos[realmId].length
      const done  = realmAlgos[realmId].filter(a => progress.completedAlgos.includes(a)).length
      progress.realms[realmId].progress = Math.round((done / total) * 100)
    }

    await progress.save()
    res.json({ success: true, data: progress })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

// ── GET /api/progress/leaderboard ──
// Top 10 users by stars
const getLeaderboard = async (req, res) => {
  try {
    const top = await Progress.find()
      .sort({ stars: -1 })   // highest stars first
      .limit(10)
      .select('username stars completedAlgos') // only send what we need

    res.json({ success: true, data: top })
  } catch (error) {
    res.status(500).json({ success: false, message: error.message })
  }
}

module.exports = { getProgress, completeAlgo, getLeaderboard }
