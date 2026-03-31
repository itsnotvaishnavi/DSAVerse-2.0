// pages/GraphVisualizer.jsx
// Interactive graph with animated DFS, BFS, and Dijkstra
//
// Key concepts:
//   - Graph represented as adjacency list: { nodeId: [{ to, weight }] }
//   - Nodes have x,y positions for drawing on SVG canvas
//   - useState tracks node/edge colors during animation
//   - async/await + sleep() for step-by-step animation (same as Visualizer.jsx)

import { useState, useRef } from 'react'
import { useUser } from '../context/UserContext'
import { completeAlgo } from '../api'

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

// ── Fixed graph layout: 8 nodes with positions ──
// Each node has an id, label, and x/y for SVG rendering
const NODES = [
  { id: 0, label: 'A', x: 300, y: 80  },
  { id: 1, label: 'B', x: 150, y: 200 },
  { id: 2, label: 'C', x: 450, y: 200 },
  { id: 3, label: 'D', x: 80,  y: 340 },
  { id: 4, label: 'E', x: 250, y: 340 },
  { id: 5, label: 'F', x: 380, y: 340 },
  { id: 6, label: 'G', x: 530, y: 340 },
  { id: 7, label: 'H', x: 300, y: 460 },
]

// ── Edges: [from, to, weight] ──
const EDGES = [
  [0, 1, 4], [0, 2, 2],
  [1, 3, 5], [1, 4, 3],
  [2, 5, 1], [2, 6, 6],
  [3, 7, 2], [4, 7, 4],
  [5, 7, 3], [6, 7, 1],
]

// Build adjacency list from EDGES
function buildGraph() {
  const graph = {}
  NODES.forEach(n => { graph[n.id] = [] })
  EDGES.forEach(([u, v, w]) => {
    graph[u].push({ to: v, weight: w })
    graph[v].push({ to: u, weight: w }) // undirected
  })
  return graph
}

const GRAPH = buildGraph()

// Node color states
const COLOR = {
  default:  '#1e1b3a',
  visiting: '#fbbf24',  // yellow  = currently visiting
  visited:  '#818cf8',  // purple  = already visited
  path:     '#4ade80',  // green   = final shortest path (Dijkstra)
  start:    '#f472b6',  // pink    = start node
}

export default function GraphVisualizer({ navigate, algo }) {
  const { username, refreshProgress } = useUser()

  // nodeColors: { 0: '#color', 1: '#color', ... }
  const [nodeColors, setNodeColors] = useState(() => {
    const c = {}; NODES.forEach(n => { c[n.id] = COLOR.default }); return c
  })
  // edgeColors: { '0-1': '#color', ... }
  const [edgeColors, setEdgeColors] = useState({})
  const [stepMsg, setStepMsg]       = useState('Press ▶ Start to begin!')
  const [speed, setSpeed]           = useState(600)
  const animating                   = useRef(false)

  // Reset all colors to default
  const handleReset = () => {
    if (animating.current) return
    const c = {}; NODES.forEach(n => { c[n.id] = COLOR.default }); setNodeColors(c)
    setEdgeColors({})
    setStepMsg('Press ▶ Start to begin!')
  }

  const handleStart = async () => {
    if (animating.current) return
    animating.current = true
    handleReset()
    await sleep(300)

    if (algo.id === 'dfs')      await runDFS()
    if (algo.id === 'bfs')      await runBFS()
    if (algo.id === 'dijkstra') await runDijkstra()

    // Save progress to backend
    try {
      await completeAlgo(username, algo.id, 'graphs')
      await refreshProgress()
    } catch (err) {
      console.error('Could not save progress:', err)
    }

    animating.current = false
  }

  // Helper to color a single node
  const colorNode = (id, color) => {
    setNodeColors(prev => ({ ...prev, [id]: color }))
  }

  // Helper to color an edge (both directions stored as "min-max")
  const colorEdge = (u, v, color) => {
    const key = `${Math.min(u,v)}-${Math.max(u,v)}`
    setEdgeColors(prev => ({ ...prev, [key]: color }))
  }

  // ── DFS ──
  // Uses a stack (recursion simulated iteratively for animation)
  async function runDFS() {
    const visited = new Set()
    const stack   = [0]
    colorNode(0, COLOR.start)
    setStepMsg('🌊 DFS starts at node A. Using a Stack — go DEEP first!')
    await sleep(speed)

    while (stack.length > 0) {
      const node = stack.pop()
      if (visited.has(node)) continue

      visited.add(node)
      colorNode(node, COLOR.visiting)
      setStepMsg(`🔍 Visiting node ${NODES[node].label}. Marking as visited.`)
      await sleep(speed)

      colorNode(node, COLOR.visited)

      // Push neighbours (reverse so we go left-to-right)
      const neighbours = [...GRAPH[node]].reverse()
      for (const { to } of neighbours) {
        if (!visited.has(to)) {
          colorEdge(node, to, '#818cf8')
          stack.push(to)
        }
      }
      await sleep(speed / 2)
    }
    setStepMsg('✅ DFS complete! All reachable nodes visited.')
  }

  // ── BFS ──
  // Uses a queue — visits level by level
  async function runBFS() {
    const visited = new Set([0])
    const queue   = [0]
    colorNode(0, COLOR.start)
    setStepMsg('🔭 BFS starts at node A. Using a Queue — go WIDE first!')
    await sleep(speed)

    while (queue.length > 0) {
      const node = queue.shift()  // shift = dequeue from front

      colorNode(node, COLOR.visiting)
      setStepMsg(`🔍 Visiting node ${NODES[node].label}. Adding its neighbours to queue.`)
      await sleep(speed)

      for (const { to } of GRAPH[node]) {
        if (!visited.has(to)) {
          visited.add(to)
          colorEdge(node, to, '#38bdf8')
          colorNode(to, COLOR.visited)
          queue.push(to)
        }
      }

      colorNode(node, COLOR.visited)
      await sleep(speed / 2)
    }
    setStepMsg('✅ BFS complete! Visited nodes level by level.')
  }

  // ── DIJKSTRA ──
  // Finds shortest path from node 0 to all others
  async function runDijkstra() {
    const dist    = {}  // shortest distance to each node
    const visited = new Set()
    const prev    = {}  // to reconstruct path

    NODES.forEach(n => { dist[n.id] = Infinity })
    dist[0] = 0

    colorNode(0, COLOR.start)
    setStepMsg("🗺️ Dijkstra starts at A. Distance to all nodes = ∞, except A = 0")
    await sleep(speed)

    for (let i = 0; i < NODES.length; i++) {
      // Pick unvisited node with smallest distance
      let u = -1
      NODES.forEach(n => {
        if (!visited.has(n.id) && (u === -1 || dist[n.id] < dist[u])) u = n.id
      })

      if (dist[u] === Infinity) break
      visited.add(u)

      colorNode(u, COLOR.visiting)
      setStepMsg(`⚡ Picked node ${NODES[u].label} (dist=${dist[u]}). Checking its neighbours...`)
      await sleep(speed)

      for (const { to, weight } of GRAPH[u]) {
        const newDist = dist[u] + weight
        if (newDist < dist[to]) {
          dist[to] = newDist
          prev[to] = u
          colorEdge(u, to, '#fbbf24')
          colorNode(to, COLOR.visited)
          setStepMsg(`📏 Found shorter path to ${NODES[to].label}: distance = ${newDist}`)
          await sleep(speed)
        }
      }

      colorNode(u, COLOR.visited)
    }

    // Highlight shortest path from 0 to 7 (A to H)
    setStepMsg('🟢 Highlighting shortest path from A to H...')
    await sleep(speed)
    let cur = 7
    while (prev[cur] !== undefined) {
      colorNode(cur, COLOR.path)
      colorEdge(prev[cur], cur, '#4ade80')
      cur = prev[cur]
      await sleep(speed / 2)
    }
    colorNode(0, COLOR.path)
    setStepMsg(`✅ Shortest path A→H found! Total distance = ${dist[7]}`)
  }

  // ── Render ──
  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('graphs')}>
        ← Back to Graph Galaxy
      </button>

      <div style={{ ...styles.title, color: algo.color }}>{algo.name}</div>
      <div style={styles.subtitle}>{algo.explain}</div>

      {/* Controls */}
      <div style={styles.controls}>
        <button style={{ ...styles.btnPlay, background: algo.color }} onClick={handleStart}>
          ▶ Start
        </button>
        <button style={styles.btnReset} onClick={handleReset}>↺ Reset</button>
        <span style={styles.speedLabel}>Speed:</span>
        <select style={styles.speedSelect} value={speed} onChange={e => setSpeed(Number(e.target.value))}>
          <option value={900}>Slow</option>
          <option value={600}>Medium</option>
          <option value={200}>Fast</option>
        </select>
      </div>

      {/* SVG Graph Canvas */}
      <div style={styles.canvasWrap}>
        <svg viewBox="0 0 620 540" style={styles.svg}>

          {/* Draw edges first (so nodes appear on top) */}
          {EDGES.map(([u, v, w]) => {
            const key   = `${Math.min(u,v)}-${Math.max(u,v)}`
            const color = edgeColors[key] || 'rgba(255,255,255,0.15)'
            const nx    = NODES[u], ny = NODES[v]
            const mx    = (nx.x + ny.x) / 2
            const my    = (nx.y + ny.y) / 2
            return (
              <g key={key}>
                <line
                  x1={nx.x} y1={nx.y} x2={ny.x} y2={ny.y}
                  stroke={color} strokeWidth={color === 'rgba(255,255,255,0.15)' ? 1.5 : 3}
                  style={{ transition: 'stroke 0.3s' }}
                />
                {/* Edge weight label */}
                <text x={mx} y={my - 6} fill="rgba(255,255,255,0.5)"
                  fontSize="11" textAnchor="middle">{w}</text>
              </g>
            )
          })}

          {/* Draw nodes */}
          {NODES.map(node => (
            <g key={node.id}>
              <circle
                cx={node.x} cy={node.y} r={26}
                fill={nodeColors[node.id]}
                stroke={nodeColors[node.id] === COLOR.default ? 'rgba(255,255,255,0.2)' : nodeColors[node.id]}
                strokeWidth={3}
                style={{ transition: 'fill 0.3s, stroke 0.3s' }}
              />
              <text
                x={node.x} y={node.y + 5}
                fill="white" fontSize="14" fontWeight="700"
                textAnchor="middle" fontFamily="'Orbitron', sans-serif"
              >
                {node.label}
              </text>
            </g>
          ))}
        </svg>
      </div>

      {/* Step info */}
      <div style={styles.stepInfo}>{stepMsg}</div>

      {/* Legend */}
      <div style={styles.legend}>
        <Dot color={COLOR.start}    label="Start" />
        <Dot color={COLOR.visiting} label="Visiting" />
        <Dot color={COLOR.visited}  label="Visited" />
        {algo.id === 'dijkstra' && <Dot color={COLOR.path} label="Shortest Path" />}
      </div>
    </div>
  )
}

function Dot({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
      <div style={{ width: 12, height: 12, borderRadius: '50%', background: color }} />
      {label}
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
    fontSize: 'clamp(1.3rem, 3vw, 2rem)',
    fontWeight: 700, marginBottom: '0.3rem',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem',
    marginBottom: '1.5rem', textAlign: 'center', maxWidth: '520px',
  },
  controls: {
    display: 'flex', gap: '0.8rem', flexWrap: 'wrap',
    marginBottom: '1.5rem', justifyContent: 'center', alignItems: 'center',
  },
  btnPlay: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.9rem', padding: '0.55rem 1.5rem',
    borderRadius: '8px', border: 'none', color: '#0d0b1e', cursor: 'pointer',
  },
  btnReset: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.9rem', padding: '0.55rem 1.2rem',
    borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.07)', color: 'white', cursor: 'pointer',
  },
  speedLabel: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' },
  speedSelect: {
    background: '#1e1b3a', color: 'white',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '8px', padding: '0.5rem 0.8rem',
    fontSize: '0.85rem', cursor: 'pointer',
  },
  canvasWrap: {
    width: '100%', maxWidth: '660px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '20px', padding: '1rem',
    marginBottom: '1.5rem',
  },
  svg: { width: '100%', height: 'auto' },
  stepInfo: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px', padding: '1rem 2rem',
    textAlign: 'center', maxWidth: '540px', width: '100%',
    minHeight: '56px', fontSize: '0.9rem',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 1.5, marginBottom: '1.5rem',
  },
  legend: {
    display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center',
  },
}
