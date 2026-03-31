// pages/Login.jsx
// Simple username entry — no password needed for this project
// Uses useUser() context to call login() which saves to localStorage

import { useState } from 'react'
import { useUser } from '../context/UserContext'

export default function Login() {
  const { login } = useUser()
  const [input, setInput] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = () => {
    const name = input.trim()
    if (!name) {
      setError('Please enter a username!')
      return
    }
    if (name.length < 3) {
      setError('Username must be at least 3 characters.')
      return
    }
    login(name)  // saves to localStorage + fetches progress from backend
  }

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <div style={styles.emoji}>🌌</div>
        <h1 style={styles.title}>DSAverse</h1>
        <p style={styles.subtitle}>Enter your explorer name to begin</p>

        <input
          style={styles.input}
          type="text"
          placeholder="e.g. StarCoder42"
          value={input}
          onChange={(e) => { setInput(e.target.value); setError('') }}
          onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
          maxLength={20}
          autoFocus
        />

        {error && <div style={styles.error}>{error}</div>}

        <button style={styles.btn} onClick={handleSubmit}>
          Launch 🚀
        </button>

        <p style={styles.hint}>
          Your progress will be saved automatically.
        </p>
      </div>
    </div>
  )
}

const styles = {
  page: {
    position: 'relative', zIndex: 1,
    minHeight: '100vh',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    padding: '1rem',
  },
  card: {
    background: '#13112a',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '24px',
    padding: '3rem 2.5rem',
    textAlign: 'center',
    width: '100%', maxWidth: '400px',
    boxShadow: '0 0 60px rgba(0,245,212,0.1)',
  },
  emoji: { fontSize: '3rem', marginBottom: '0.5rem' },
  title: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '2rem', fontWeight: 900,
    background: 'linear-gradient(90deg, #00f5d4, #a78bfa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.9rem', marginBottom: '2rem',
  },
  input: {
    width: '100%',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '10px',
    padding: '0.8rem 1rem',
    color: 'white',
    fontSize: '1rem',
    outline: 'none',
    marginBottom: '0.8rem',
    fontFamily: "'Exo 2', sans-serif",
  },
  error: {
    color: '#f472b6', fontSize: '0.82rem',
    marginBottom: '0.8rem',
  },
  btn: {
    width: '100%',
    fontFamily: "'Exo 2', sans-serif",
    fontWeight: 600, fontSize: '1rem',
    padding: '0.85rem',
    borderRadius: '10px', border: 'none',
    background: 'linear-gradient(135deg, #00f5d4, #a78bfa)',
    color: '#0d0b1e', cursor: 'pointer',
    marginBottom: '1.2rem',
  },
  hint: {
    color: 'rgba(255,255,255,0.3)',
    fontSize: '0.78rem',
  },
}
