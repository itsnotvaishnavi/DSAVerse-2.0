// pages/Landing.jsx
// First screen — username entry + animated welcome
// Uses useUser() context to login and save username to localStorage

import { useState } from 'react'
import { useUser } from '../context/UserContext'

export default function Landing({ navigate }) {
  const { login, loading } = useUser()
  const [input, setInput]  = useState('')
  const [error, setError]  = useState('')

  const handleEnter = async () => {
    const name = input.trim()
    if (!name)          { setError('Please enter a username!'); return }
    if (name.length < 2) { setError('At least 2 characters please.'); return }
    await login(name)     // saves to localStorage + fetches progress from backend
    navigate('universe')
  }

  return (
    <div style={styles.page}>
      <h1 style={styles.title}>Welcome to DSAverse 🌌</h1>
      <p style={styles.subtitle}>
        Your journey through the universe of Data Structures & Algorithms begins now!
      </p>

      <div style={styles.inputWrap}>
        <input
          style={styles.input}
          type="text"
          placeholder="Enter your explorer name..."
          value={input}
          onChange={e => { setInput(e.target.value); setError('') }}
          onKeyDown={e => e.key === 'Enter' && handleEnter()}
          maxLength={20}
          autoFocus
        />
        {error && <div style={styles.error}>{error}</div>}
      </div>

      <button style={styles.btn} onClick={handleEnter} disabled={loading}>
        {loading ? '🔄 Loading...' : 'Enter DSAverse 🚀'}
      </button>

      <p style={styles.hint}>Your progress is saved automatically ✨</p>
    </div>
  )
}

const styles = {
  page: {
    position: 'relative', zIndex: 1,
    minHeight: '100vh',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center',
    textAlign: 'center', padding: '2rem',
  },
  title: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: 'clamp(2.5rem, 8vw, 5rem)', fontWeight: 900,
    background: 'linear-gradient(90deg, #00f5d4, #a78bfa)',
    WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
    marginBottom: '1rem',
  },
  subtitle: {
    fontSize: 'clamp(1rem, 2.5vw, 1.3rem)',
    color: 'rgba(255,255,255,0.6)', marginBottom: '2rem',
  },
  inputWrap: { marginBottom: '1rem', width: '100%', maxWidth: '380px' },
  input: {
    width: '100%',
    fontFamily: "'Exo 2', sans-serif", fontSize: '1rem',
    padding: '0.85rem 1.2rem', borderRadius: '12px',
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.07)',
    color: 'white', outline: 'none', textAlign: 'center',
  },
  error: { color: '#f87171', fontSize: '0.82rem', marginTop: '0.5rem' },
  btn: {
    fontFamily: "'Exo 2', sans-serif",
    fontSize: '1.1rem', fontWeight: 600,
    padding: '0.9rem 2.5rem', borderRadius: '50px', border: 'none',
    background: 'linear-gradient(135deg, #00f5d4, #a78bfa)',
    color: '#0d0b1e', cursor: 'pointer',
    boxShadow: '0 0 30px rgba(0,245,212,0.4)', marginBottom: '1rem',
  },
  hint: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.3)' },
}
