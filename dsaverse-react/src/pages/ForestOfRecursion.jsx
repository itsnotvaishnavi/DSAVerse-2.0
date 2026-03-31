// pages/ForestOfRecursion.jsx
// Shows recursion/DP algorithm cards
// Props: navigate — to open the recursion visualizer

const ALGOS = [
  {
    id: 'fibonacci',
    name: 'Fibonacci Sequence',
    icon: '🌀',
    desc: 'Each number is the sum of the two before it',
    time: 'O(2ⁿ) naive / O(n) memo', space: 'O(n)',
    color: '#4ade80',
    explain: 'fib(n) = fib(n-1) + fib(n-2). Watch the recursive call tree build itself!',
  },
  {
    id: 'factorial',
    name: 'Factorial',
    icon: '🔢',
    desc: 'n! = n × (n-1) × ... × 1',
    time: 'O(n)', space: 'O(n)',
    color: '#a78bfa',
    explain: 'factorial(n) = n × factorial(n-1). The simplest example of recursion — unwinds like a stack.',
  },
  {
    id: 'hanoi',
    name: 'Tower of Hanoi',
    icon: '🗼',
    desc: 'Move all disks from peg A to peg C using peg B',
    time: 'O(2ⁿ)', space: 'O(n)',
    color: '#f472b6',
    explain: 'Move n-1 disks to B, move biggest to C, move n-1 disks from B to C. Classic recursion!',
  },
  {
    id: 'climbing',
    name: 'Climbing Stairs',
    icon: '🪜',
    desc: 'How many ways to reach the top taking 1 or 2 steps?',
    time: 'O(n)', space: 'O(n)',
    color: '#fbbf24',
    explain: 'ways(n) = ways(n-1) + ways(n-2). Same pattern as Fibonacci — classic DP!',
  },
]

export default function ForestOfRecursion({ navigate }) {
  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('universe')}>
        ← Back to Universe
      </button>

      <h1 style={styles.title}>🌲 Forest of Recursion</h1>
      <p style={styles.subtitle}>Where functions call themselves to solve big problems with smaller ones</p>

      <div style={styles.grid}>
        {ALGOS.map(algo => (
          <AlgoCard
            key={algo.id}
            algo={algo}
            onClick={() => navigate('recursionvisualizer', algo)}
          />
        ))}
      </div>
    </div>
  )
}

function AlgoCard({ algo, onClick }) {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.topBar, background: algo.color }} />
      <div style={styles.icon}>{algo.icon}</div>
      <div style={{ ...styles.algoName, color: algo.color }}>{algo.name}</div>
      <div style={styles.algoDesc}>{algo.desc}</div>
      <div style={styles.complexity}>
        <span>Time: {algo.time}</span>
        <span>Space: {algo.space}</span>
      </div>
      <button style={{ ...styles.btn, background: algo.color }} onClick={onClick}>
        ✨ Explore
      </button>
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
    fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
    background: 'linear-gradient(90deg, #4ade80, #a78bfa)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.95rem', marginBottom: '2.5rem',
    textAlign: 'center', maxWidth: '500px',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1.5rem', maxWidth: '900px', width: '100%',
  },
  card: {
    background: '#13112a',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px', padding: '1.8rem 1.5rem',
    textAlign: 'center', position: 'relative', overflow: 'hidden',
  },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, height: '3px' },
  icon: { fontSize: '2.8rem', marginBottom: '0.8rem' },
  algoName: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem',
  },
  algoDesc: {
    fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)', marginBottom: '0.8rem',
  },
  complexity: {
    display: 'flex', justifyContent: 'center', gap: '1rem',
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)', marginBottom: '1.2rem',
  },
  btn: {
    fontFamily: "'Exo 2', sans-serif",
    fontSize: '0.85rem', fontWeight: 600,
    padding: '0.6rem 1.6rem',
    border: 'none', borderRadius: '50px',
    color: '#0d0b1e', cursor: 'pointer',
  },
}
