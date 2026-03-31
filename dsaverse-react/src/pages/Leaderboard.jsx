// pages/Leaderboard.jsx
// Shows top 10 users by stars fetched from backend
// Uses useEffect to fetch on mount, useState for the data

import { useState, useEffect } from 'react'
import { getLeaderboard } from '../api'
import Loader from '../components/Loader'
import { useUser } from '../context/UserContext'

export default function Leaderboard({ navigate }) {
  const { username } = useUser()
  const [board, setBoard]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]   = useState('')

  // Fetch leaderboard when page mounts
  useEffect(() => {
    const fetch = async () => {
      try {
        const data = await getLeaderboard()
        setBoard(data)
      } catch (err) {
        setError('Could not load leaderboard. Is the backend running?')
      } finally {
        setLoading(false)
      }
    }
    fetch()
  }, [])

  if (loading) return <Loader message="Loading leaderboard..." />

  const medals = ['🥇', '🥈', '🥉']

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('universe')}>
        ← Back to Universe
      </button>

      <h1 style={styles.title}>🏆 Leaderboard</h1>
      <p style={styles.subtitle}>Top explorers in the DSAverse</p>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.table}>
        {/* Header */}
        <div style={styles.headerRow}>
          <span style={{ width: '40px' }}>#</span>
          <span style={{ flex: 1 }}>Explorer</span>
          <span style={{ width: '80px', textAlign: 'right' }}>⭐ Stars</span>
          <span style={{ width: '100px', textAlign: 'right' }}>Algos</span>
        </div>

        {board.length === 0 && (
          <div style={styles.empty}>No explorers yet — be the first! 🚀</div>
        )}

        {board.map((user, i) => {
          const isMe = user.username === username
          return (
            <div
              key={user._id}
              style={{
                ...styles.row,
                background: isMe
                  ? 'rgba(0,245,212,0.08)'
                  : i % 2 === 0 ? 'rgba(255,255,255,0.03)' : 'transparent',
                border: isMe ? '1px solid rgba(0,245,212,0.3)' : '1px solid transparent',
              }}
            >
              <span style={{ width: '40px', fontSize: '1.2rem' }}>
                {medals[i] || `${i + 1}`}
              </span>
              <span style={{ flex: 1, fontWeight: isMe ? 700 : 400, color: isMe ? '#00f5d4' : 'white' }}>
                {user.username} {isMe && '(you)'}
              </span>
              <span style={{ width: '80px', textAlign: 'right', color: '#fbbf24', fontWeight: 700 }}>
                {user.stars}
              </span>
              <span style={{ width: '100px', textAlign: 'right', color: 'rgba(255,255,255,0.5)', fontSize: '0.85rem' }}>
                {user.completedAlgos?.length ?? 0} algos
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}

const styles = {
  page: {
    position: 'relative', zIndex: 1,
    minHeight: '100vh',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', padding: '2rem 1rem 4rem',
  },
  backBtn: {
    alignSelf: 'flex-start',
    fontFamily: "'Exo 2', sans-serif", fontSize: '0.9rem',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.15)',
    color: 'white', padding: '0.5rem 1.2rem',
    borderRadius: '8px', cursor: 'pointer', marginBottom: '1.5rem',
  },
  title: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: 'clamp(1.8rem, 4vw, 2.5rem)',
    background: 'linear-gradient(90deg, #fbbf24, #f472b6)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    marginBottom: '0.4rem',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.4)', fontSize: '0.9rem', marginBottom: '2.5rem',
  },
  error: {
    color: '#f87171', fontSize: '0.9rem', marginBottom: '1rem',
  },
  table: {
    width: '100%', maxWidth: '600px',
    background: '#13112a',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px', overflow: 'hidden',
  },
  headerRow: {
    display: 'flex', gap: '1rem',
    padding: '0.9rem 1.2rem',
    background: 'rgba(255,255,255,0.05)',
    fontSize: '0.78rem', fontWeight: 700,
    color: 'rgba(255,255,255,0.4)',
    letterSpacing: '0.08em', textTransform: 'uppercase',
  },
  row: {
    display: 'flex', gap: '1rem',
    padding: '0.9rem 1.2rem',
    alignItems: 'center',
    fontSize: '0.92rem',
    borderRadius: '4px',
    transition: 'background 0.2s',
  },
  empty: {
    padding: '2rem', textAlign: 'center',
    color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem',
  },
}
