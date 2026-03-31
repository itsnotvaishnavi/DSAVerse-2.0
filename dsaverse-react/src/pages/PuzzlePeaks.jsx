// pages/PuzzlePeaks.jsx
// Shows puzzle challenge cards
// Props: navigate — to open the puzzle visualizer

const PUZZLES = [
  {
    id: 'maze-dfs',
    name: 'Maze — DFS',
    icon: '🌀',
    desc: 'Solve a maze using Depth First Search',
    time: 'O(V + E)', space: 'O(V)',
    color: '#f472b6',
    explain: 'DFS dives deep into one path until it hits a dead end, then backtracks. Not always the shortest path.',
  },
  {
    id: 'maze-bfs',
    name: 'Maze — BFS',
    icon: '🔭',
    desc: 'Solve a maze using Breadth First Search',
    time: 'O(V + E)', space: 'O(V)',
    color: '#38bdf8',
    explain: 'BFS fans out level by level. Always finds the SHORTEST path in an unweighted maze.',
  },
  {
    id: 'weighted-grid',
    name: 'Weighted Grid',
    icon: '🗺️',
    desc: 'Find the cheapest path using Dijkstra',
    time: 'O(V²)', space: 'O(V)',
    color: '#fbbf24',
    explain: 'Each cell has a cost. Dijkstra finds the lowest-cost path from start to end.',
  },
]

export default function PuzzlePeaks({ navigate }) {
  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('universe')}>
        ← Back to Universe
      </button>

      <h1 style={styles.title}>🗻 Puzzle Peaks</h1>
      <p style={styles.subtitle}>Conquer logic-based challenges — solve mazes, find paths!</p>

      <div style={styles.grid}>
        {PUZZLES.map(p => (
          <PuzzleCard key={p.id} puzzle={p} onClick={() => navigate('puzzlevisualizer', p)} />
        ))}
      </div>
    </div>
  )
}

function PuzzleCard({ puzzle, onClick }) {
  return (
    <div style={styles.card}>
      <div style={{ ...styles.topBar, background: puzzle.color }} />
      <div style={styles.icon}>{puzzle.icon}</div>
      <div style={{ ...styles.name, color: puzzle.color }}>{puzzle.name}</div>
      <div style={styles.desc}>{puzzle.desc}</div>
      <div style={styles.complexity}>
        <span>Time: {puzzle.time}</span>
        <span>Space: {puzzle.space}</span>
      </div>
      <button style={{ ...styles.btn, background: puzzle.color }} onClick={onClick}>
        ✨ Solve It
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
    background: 'linear-gradient(90deg, #fbbf24, #f472b6)',
    WebkitBackgroundClip: 'text',
    WebkitTextFillColor: 'transparent',
    marginBottom: '0.5rem',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)',
    fontSize: '0.95rem', marginBottom: '2.5rem', textAlign: 'center',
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
  name: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: '1rem', fontWeight: 700, marginBottom: '0.4rem',
  },
  desc: { fontSize: '0.82rem', color: 'rgba(255,255,255,0.55)', marginBottom: '0.8rem' },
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
