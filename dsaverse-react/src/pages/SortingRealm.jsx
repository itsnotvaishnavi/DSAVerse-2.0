// SortingRealm.jsx
// Shows all 5 sorting algorithm cards
// Props: navigate — to open the visualizer with the selected algo

// All algo data lives here — easy to add more later
const ALGOS = [
  {
    id: 'bubble',
    name: 'Bubble Sort',
    icon: '🫧',
    desc: 'Compare adjacent elements and swap',
    time: 'O(n²)', space: 'O(1)',
    color: '#f472b6',
    explain: 'Compare adjacent elements and swap if out of order. Largest bubbles up each pass.',
  },
  {
    id: 'selection',
    name: 'Selection Sort',
    icon: '🎯',
    desc: 'Find minimum and place in position',
    time: 'O(n²)', space: 'O(1)',
    color: '#a78bfa',
    explain: 'Find the smallest element and move it to the front. Repeat for remaining array.',
  },
  {
    id: 'insertion',
    name: 'Insertion Sort',
    icon: '🍪',
    desc: 'Insert each element in correct position',
    time: 'O(n²)', space: 'O(1)',
    color: '#38bdf8',
    explain: 'Pick each element and insert it into its correct spot in the already-sorted left side.',
  },
  {
    id: 'merge',
    name: 'Merge Sort',
    icon: '🏺',
    desc: 'Divide, sort, and merge arrays',
    time: 'O(n log n)', space: 'O(n)',
    color: '#4ade80',
    explain: 'Split array in half recursively, sort each half, then merge them back together.',
  },
  {
    id: 'quick',
    name: 'Quick Sort',
    icon: '⚡',
    desc: 'Partition around pivot element',
    time: 'O(n log n)', space: 'O(log n)',
    color: '#fbbf24',
    explain: 'Pick a pivot, move smaller items left and larger items right, recurse on both sides.',
  },
]

export default function SortingRealm({ navigate }) {
  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('universe')}>
        ← Back to Universe
      </button>

      <h1 style={styles.title}>🍬 Sorting Realm</h1>
      <p style={styles.subtitle}>Master the art of arrangement — cast your sort spell!</p>

      <div style={styles.grid}>
        {ALGOS.map(algo => (
          <AlgoCard
            key={algo.id}
            algo={algo}
            // Pass the full algo object to Visualizer via navigate
            onClick={() => navigate('visualizer', algo)}
          />
        ))}
      </div>
    </div>
  )
}

// ── AlgoCard — individual algorithm card ──
function AlgoCard({ algo, onClick }) {
  return (
    <div style={styles.card}>
      {/* Top colored bar */}
      <div style={{ ...styles.topBar, background: algo.color }} />

      <div style={styles.icon}>{algo.icon}</div>
      <div style={{ ...styles.algoName, color: algo.color }}>{algo.name}</div>
      <div style={styles.algoDesc}>{algo.desc}</div>

      <div style={styles.complexity}>
        <span>Time: {algo.time}</span>
        <span>Space: {algo.space}</span>
      </div>

      <button
        style={{ ...styles.spellBtn, background: algo.color }}
        onClick={onClick}
      >
        ✨ Cast Sort Spell
      </button>
    </div>
  )
}

const styles = {
  page: {
    position: 'relative', zIndex: 1,
    minHeight: '100vh',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center',
    padding: '2rem 1rem 4rem',
  },
  backBtn: {
    alignSelf: 'flex-start',
    fontFamily: "'Exo 2', sans-serif",
    fontSize: '0.9rem',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.15)',
    color: 'white', padding: '0.5rem 1.2rem',
    borderRadius: '8px', cursor: 'pointer',
    marginBottom: '1.5rem',
  },
  title: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
    background: 'linear-gradient(90deg, #f472b6, #fbbf24)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.95rem', marginBottom: '2.5rem',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))',
    gap: '1.5rem',
    maxWidth: '900px', width: '100%',
  },
  card: {
    background: '#13112a',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '1.8rem 1.5rem',
    textAlign: 'center',
    position: 'relative', overflow: 'hidden',
  },
  topBar: {
    position: 'absolute', top: 0, left: 0, right: 0, height: '3px',
  },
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
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)',
    marginBottom: '1.2rem',
  },
  spellBtn: {
    fontFamily: "'Exo 2', sans-serif",
    fontSize: '0.85rem', fontWeight: 600,
    padding: '0.6rem 1.6rem',
    border: 'none', borderRadius: '50px',
    color: '#0d0b1e', cursor: 'pointer',
  },
}
