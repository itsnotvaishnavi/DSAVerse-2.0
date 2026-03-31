// server.js
// Entry point for the backend
// Starts Express, connects to MongoDB, registers all routes

require('dotenv').config()        // load .env variables
const express    = require('express')
const cors       = require('cors')
const connectDB  = require('./db')
const progressRoutes  = require('./routes/progressRoutes')
const errorHandler    = require('./middleware/errorHandler')

const app  = express()
const PORT = process.env.PORT || 5000

// ── Connect to MongoDB first ──
connectDB()

// ── Middleware ──
app.use(cors())              // allow React frontend (localhost:5173) to call this server
app.use(express.json())      // parse incoming JSON request bodies

// ── Routes ──
// All progress-related routes live under /api/progress
app.use('/api/progress', progressRoutes)

// ── Health check route ──
// Visit http://localhost:5000/api/health to confirm server is running
app.get('/api/health', (req, res) => {
  res.json({ status: 'DSAverse backend is running 🚀' })
})

// ── Error handler — must be LAST middleware ──
app.use(errorHandler)

// ── Start server ──
app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`)
})
