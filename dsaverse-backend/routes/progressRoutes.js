// routes/progressRoutes.js
// Defines the URL paths and connects them to controller functions
// Think of this as the "menu" — controllers are the "kitchen"

const express = require('express')
const router  = express.Router()

const {
  getProgress,
  completeAlgo,
  getLeaderboard,
} = require('../controllers/progressController')

// GET  /api/progress/leaderboard      → top 10 users
// GET  /api/progress/:username        → get one user's progress
// POST /api/progress/algo             → mark an algo as completed

router.get('/leaderboard', getLeaderboard)
router.get('/:username',   getProgress)
router.post('/algo',       completeAlgo)

module.exports = router
