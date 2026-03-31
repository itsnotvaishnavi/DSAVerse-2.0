// Universe.jsx — now reads real progress from backend via useUser()

import { useUser } from '../context/UserContext'
import Loader from '../components/Loader'

const REALMS = [
  { id: 'sorting',   name: '🍬 Sorting Realm',        desc: 'Master the art of arrangement',          color: '#f472b6' },
  { id: 'recursion', name: '🌲 Forest of Recursion',   desc: 'Unravel mysteries of recursive spells',  color: '#4ade80' },
  { id: 'graphs',    name: '🌐 Graph Galaxy',           desc: 'Navigate the infinite web of nodes',     color: '#818cf8' },
  { id: 'puzzles',   name: '🗻 Puzzle Peaks',           desc: 'Conquer logic-based challenges',         color: '#fbbf24' },
]

export default function Universe({ navigate }) {
  const { username, progress, logout } = useUser()

  // Count mastered realms (progress = 100)
  if (loading) return <Loader message='Loading your progress...' />

  const masteredCount = progress
    ? Object.values(progress.realms).filter(r => r.progress === 100).length
    : 0

  return (
    <div style={styles.page}>
      {/* Stats bar — now shows real data */}
      <div style={styles.statsBar}>
        ⭐ {progress?.stars ?? 0} Stars &nbsp;|&nbsp;
        🚀 {masteredCount}/4 Realms Mastered &nbsp;|&nbsp;
        👾 {username}
        <button style={styles.leaderBtn} onClick={() => navigate('leaderboard')}>🏆</button>
        <button style={styles.logoutBtn} onClick={logout}>logout</button>
      </div>

      <div style={styles.mapTitle}>✦ CHOOSE YOUR REALM ✦</div>

      <div style={styles.grid}>
        {REALMS.map(realm => {
          // Get this realm's progress % from backend data (or 0 if not started)
          const realmProgress = progress?.realms?.[realm.id]?.progress ?? 0

          return (
            <RealmCard
              key={realm.id}
              realm={{ ...realm, progress: realmProgress }}
              onClick={() => {
                if (realm.id === 'sorting')   navigate('sorting')
                else if (realm.id === 'graphs')    navigate('graphs')
                else if (realm.id === 'recursion') navigate('recursion')
                else if (realm.id === 'puzzles')   navigate('puzzles')
                else alert('Coming Soon! 🚧')
              }}
            />
          )
        })}
      </div>
    </div>
  )
}

function RealmCard({ realm, onClick }) {
  const circumference = 201
  const offset = circumference - (realm.progress / 100) * circumference

  return (
    <div style={styles.card} onClick={onClick}>
      <div style={{ ...styles.cardGlow, background: `radial-gradient(circle at 50% 0%, ${realm.color}, transparent 65%)` }} />

      <div style={styles.ringWrap}>
        <svg viewBox="0 0 68 68" width="80" height="80" style={{ transform: 'rotate(-90deg)' }}>
          <circle cx="34" cy="34" r="32" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="5" />
          <circle cx="34" cy="34" r="32" fill="none" stroke={realm.color} strokeWidth="5"
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset} />
        </svg>
        <div style={{ ...styles.ringLabel, color: realm.color }}>{realm.progress}%</div>
      </div>

      <div style={styles.realmName}>{realm.name}</div>
      <div style={styles.realmDesc}>{realm.desc}</div>
      <button style={{ ...styles.realmBtn, border: `2px solid ${realm.color}`, color: realm.color }}>
        Explore →
      </button>
    </div>
  )
}

const styles = {
  page: {
    position: 'relative', zIndex: 1, minHeight: '100vh',
    display: 'flex', flexDirection: 'column', alignItems: 'center',
    padding: '2rem 1rem 4rem',
  },
  statsBar: {
    width: '100%', maxWidth: '860px',
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px', padding: '0.9rem 1.5rem',
    textAlign: 'center', color: '#fbbf24', fontWeight: 600,
    marginBottom: '3rem', fontSize: '0.95rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
  },
  leaderBtn: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.8rem', padding: '0.3rem 0.7rem',
    borderRadius: '6px', border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.07)', color: 'white',
    cursor: 'pointer', marginLeft: '0.8rem',
  },
  logoutBtn: {
    marginLeft: '1rem', fontSize: '0.75rem',
    background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)',
    color: 'rgba(255,255,255,0.6)', borderRadius: '6px',
    padding: '0.2rem 0.6rem', cursor: 'pointer',
  },
  mapTitle: {
    fontFamily: "'Orbitron', sans-serif", fontSize: '1.1rem',
    color: '#00f5d4', letterSpacing: '0.15em', marginBottom: '2.5rem',
  },
  grid: {
    display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '1.8rem', maxWidth: '920px', width: '100%',
  },
  card: {
    background: '#13112a', border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '20px', padding: '2rem 1.5rem',
    textAlign: 'center', cursor: 'pointer',
    position: 'relative', overflow: 'hidden', transition: 'transform 0.25s',
  },
  cardGlow: { position: 'absolute', inset: 0, opacity: 0.12, pointerEvents: 'none' },
  ringWrap: { width: '80px', height: '80px', margin: '0 auto 1rem', position: 'relative' },
  ringLabel: { position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', fontWeight: 700 },
  realmName: { fontFamily: "'Orbitron', sans-serif", fontSize: '0.95rem', fontWeight: 700, marginBottom: '0.5rem' },
  realmDesc: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)', lineHeight: 1.5, marginBottom: '1.2rem' },
  realmBtn: { fontFamily: "'Exo 2', sans-serif", fontSize: '0.85rem', fontWeight: 600, padding: '0.55rem 1.4rem', borderRadius: '50px', background: 'transparent', cursor: 'pointer' },
}
