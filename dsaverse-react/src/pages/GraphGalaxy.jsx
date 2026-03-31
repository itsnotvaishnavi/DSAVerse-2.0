// pages/GraphGalaxy.jsx
// Shows 3 graph algorithm cards
// Props: navigate — to open the graph visualizer

const GRAPH_ALGOS = [
  {
    id: 'dfs',
    name: 'Depth First Search',
    icon: '🌊',
    desc: 'Explore as deep as possible before backtracking',
    time: 'O(V + E)', space: 'O(V)',
    color: '#818cf8',
    explain: 'Start at a node, go as deep as you can down one path. When stuck, backtrack and try another path.',
  },
  {
    id: 'bfs',
    name: 'Breadth First Search',
    icon: '🔭',
    desc: 'Explore all neighbours level by level',
    time: 'O(V + E)', space: 'O(V)',
    color: '#38bdf8',
    explain: 'Start at a node, visit ALL neighbours first, then their neighbours. Finds shortest path in unweighted graphs.',
  },
  {
    id: 'dijkstra',
    name: "Dijkstra's Algorithm",
    icon: '🗺️',
    desc: 'Find the shortest weighted path between nodes',
    time: 'O(V²)', space: 'O(V)',
    color: '#fbbf24',
    explain: 'Find the cheapest path from start to every other node. Always picks the lowest-cost unvisited node next.',
  },
]

export default function GraphGalaxy({ navigate }) {
  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('universe')}>
        ← Back to Universe
      </button>

      <h1 style={styles.title}>🌐 Graph Galaxy</h1>
      <p style={styles.subtitle}>Navigate the infinite web of nodes and edges</p>

      <div style={styles.grid}>
        {GRAPH_ALGOS.map(algo => (
          <AlgoCard
            key={algo.id}
            algo={algo}
            onClick={() => navigate('graphvisualizer', algo)}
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
        ✨ Explore Graph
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
    fontFamily: "'Exo 2', sans-serif", fontSize: '0.9rem',
    background: 'rgba(255,255,255,0.07)',
    border: '1px solid rgba(255,255,255,0.15)',
    color: 'white', padding: '0.5rem 1.2rem',
    borderRadius: '8px', cursor: 'pointer',
    marginBottom: '1.5rem',
  },
  title: {
    fontFamily: "'Orbitron', sans-serif",
    fontSize: 'clamp(1.5rem, 4vw, 2.5rem)',
    background: 'linear-gradient(90deg, #818cf8, #38bdf8)',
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
    gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
    gap: '1.5rem',
    maxWidth: '960px', width: '100%',
  },
  card: {
    background: '#13112a',
    border: '1px solid rgba(255,255,255,0.08)',
    borderRadius: '16px',
    padding: '1.8rem 1.5rem',
    textAlign: 'center',
    position: 'relative', overflow: 'hidden',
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
    fontSize: '0.75rem', color: 'rgba(255,255,255,0.4)',
    marginBottom: '1.2rem',
  },
  btn: {
    fontFamily: "'Exo 2', sans-serif",
    fontSize: '0.85rem', fontWeight: 600,
    padding: '0.6rem 1.6rem',
    border: 'none', borderRadius: '50px',
    color: '#0d0b1e', cursor: 'pointer',
  },
}
