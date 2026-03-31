// pages/PuzzleVisualizer.jsx
// Interactive grid maze — user can draw walls, then watch DFS/BFS/Dijkstra solve it
//
// Key concepts:
//   - Grid = 2D array of cells, each cell has a type: 'empty'|'wall'|'start'|'end'
//   - Pathfinding runs on the grid as a graph (each cell = node, neighbours = edges)
//   - useState for grid state, useRef for animation control
//   - Click to toggle walls, then press Solve to animate

import { useState, useRef, useCallback } from 'react'
import { useUser } from '../context/UserContext'
import { completeAlgo } from '../api'

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

const ROWS = 15
const COLS = 20

// Cell types
const EMPTY   = 'empty'
const WALL    = 'wall'
const START   = 'start'
const END     = 'end'
const VISITED = 'visited'
const PATH    = 'path'

// Cell colors
const CELL_COLORS = {
  empty:   '#1e1b3a',
  wall:    '#0d0b1e',
  start:   '#4ade80',
  end:     '#f472b6',
  visited: '#312e81',
  path:    '#fbbf24',
}

// Build fresh empty grid, with start at top-left and end at bottom-right
function makeGrid() {
  const grid = Array.from({ length: ROWS }, (_, r) =>
    Array.from({ length: COLS }, (_, c) => ({
      type: EMPTY,
      row: r, col: c,
      cost: 1,   // for Dijkstra — all cells cost 1 by default
    }))
  )
  grid[1][1].type       = START
  grid[ROWS-2][COLS-2].type = END
  return grid
}

// Add some default walls to make it interesting
function addDefaultWalls(grid) {
  const walls = [
    [1,5],[2,5],[3,5],[4,5],[5,5],
    [5,5],[5,6],[5,7],[5,8],
    [3,10],[4,10],[5,10],[6,10],[7,10],[8,10],
    [8,10],[8,11],[8,12],[8,13],
    [10,3],[10,4],[10,5],[10,6],[10,7],
    [2,14],[3,14],[4,14],[5,14],[6,14],
    [12,8],[12,9],[12,10],[12,11],[12,12],[12,13],
    [7,16],[8,16],[9,16],[10,16],[11,16],
  ]
  const g = grid.map(row => row.map(cell => ({ ...cell })))
  walls.forEach(([r, c]) => {
    if (g[r]?.[c] && g[r][c].type === EMPTY) g[r][c].type = WALL
  })
  return g
}

export default function PuzzleVisualizer({ navigate, algo }) {
  const { username, refreshProgress } = useUser()

  const [grid, setGrid]         = useState(() => addDefaultWalls(makeGrid()))
  const [stepMsg, setStepMsg]   = useState('Click cells to add/remove walls, then press Solve!')
  const [speed, setSpeed]       = useState(30)
  const [mode, setMode]         = useState('wall')  // 'wall' | 'start' | 'end'
  const animating               = useRef(false)
  const isDrawing               = useRef(false)

  // Get flat list of cells for rendering
  const flatGrid = grid.flat()

  // ── Cell click — toggle wall / set start / set end ──
  const handleCellClick = (r, c) => {
    if (animating.current) return
    setGrid(prev => {
      const g = prev.map(row => row.map(cell => ({ ...cell })))
      const cell = g[r][c]

      if (mode === 'wall') {
        if (cell.type === EMPTY)   cell.type = WALL
        else if (cell.type === WALL) cell.type = EMPTY
      } else if (mode === 'start') {
        // Remove old start
        g.flat().forEach(c2 => { if (c2.type === START) c2.type = EMPTY })
        cell.type = START
      } else if (mode === 'end') {
        g.flat().forEach(c2 => { if (c2.type === END) c2.type = EMPTY })
        cell.type = END
      }
      return g
    })
  }

  // Mouse drag for drawing walls
  const handleMouseEnter = (r, c) => {
    if (!isDrawing.current || animating.current || mode !== 'wall') return
    setGrid(prev => {
      const g = prev.map(row => row.map(cell => ({ ...cell })))
      if (g[r][c].type === EMPTY) g[r][c].type = WALL
      return g
    })
  }

  // ── Reset only visited/path cells (keep walls) ──
  const resetPaths = (g) =>
    g.map(row => row.map(cell => ({
      ...cell,
      type: cell.type === VISITED || cell.type === PATH ? EMPTY : cell.type,
    })))

  const handleReset = () => {
    if (animating.current) return
    setGrid(prev => resetPaths(prev))
    setStepMsg('Click cells to add/remove walls, then press Solve!')
  }

  const handleClearAll = () => {
    if (animating.current) return
    setGrid(addDefaultWalls(makeGrid()))
    setStepMsg('Grid reset! Click cells to add/remove walls.')
  }

  // ── Update a single cell color during animation ──
  const colorCell = (r, c, type) => {
    setGrid(prev => {
      const g = prev.map(row => row.map(cell => ({ ...cell })))
      if (g[r][c].type !== START && g[r][c].type !== END) {
        g[r][c].type = type
      }
      return g
    })
  }

  // ── Get valid neighbours (up, down, left, right) ──
  const getNeighbours = useCallback((g, r, c) => {
    const dirs = [[-1,0],[1,0],[0,-1],[0,1]]
    return dirs
      .map(([dr, dc]) => [r + dr, c + dc])
      .filter(([nr, nc]) =>
        nr >= 0 && nr < ROWS && nc >= 0 && nc < COLS &&
        g[nr][nc].type !== WALL
      )
  }, [])

  // ── Find start and end positions ──
  const findStartEnd = (g) => {
    let start = null, end = null
    g.flat().forEach(cell => {
      if (cell.type === START) start = [cell.row, cell.col]
      if (cell.type === END)   end   = [cell.row, cell.col]
    })
    return { start, end }
  }

  // ── Trace path back from end to start using cameFrom map ──
  const tracePath = async (cameFrom, end) => {
    const path = []
    let cur = `${end[0]}-${end[1]}`
    while (cameFrom[cur]) {
      const [r, c] = cur.split('-').map(Number)
      path.push([r, c])
      cur = cameFrom[cur]
    }
    // Animate path in reverse
    for (const [r, c] of path.reverse()) {
      colorCell(r, c, PATH)
      await sleep(40)
    }
    return path.length
  }

  // ── SOLVE ──
  const handleSolve = async () => {
    if (animating.current) return
    animating.current = true

    // Clear previous paths first
    setGrid(prev => resetPaths(prev))
    await sleep(100)

    // Get fresh grid snapshot
    setGrid(prev => {
      const g = prev
      runAlgo(g)   // kick off async algo with current grid
      return prev
    })
  }

  const runAlgo = async (g) => {
    const { start, end } = findStartEnd(g)
    if (!start || !end) {
      setStepMsg('⚠️ Please set a start (green) and end (pink) cell!')
      animating.current = false
      return
    }

    let found = false
    if (algo.id === 'maze-dfs')      found = await runDFS(g, start, end)
    if (algo.id === 'maze-bfs')      found = await runBFS(g, start, end)
    if (algo.id === 'weighted-grid') found = await runDijkstra(g, start, end)

    if (found) {
      setStepMsg('✅ Path found! Yellow = shortest path.')
      try {
        await completeAlgo(username, algo.id, 'puzzles')
        await refreshProgress()
      } catch (err) { console.error(err) }
    } else {
      setStepMsg('❌ No path found! Try removing some walls.')
    }

    animating.current = false
  }

  // ── DFS ──
  async function runDFS(g, start, end) {
    const visited  = new Set()
    const cameFrom = {}
    const stack    = [start]

    while (stack.length > 0) {
      const [r, c] = stack.pop()
      const key = `${r}-${c}`
      if (visited.has(key)) continue
      visited.add(key)

      colorCell(r, c, VISITED)
      setStepMsg(`🌊 DFS exploring (${r}, ${c})... Stack size: ${stack.length}`)
      await sleep(speed)

      if (r === end[0] && c === end[1]) {
        await tracePath(cameFrom, end)
        return true
      }

      for (const [nr, nc] of getNeighbours(g, r, c)) {
        const nkey = `${nr}-${nc}`
        if (!visited.has(nkey)) {
          cameFrom[nkey] = key
          stack.push([nr, nc])
        }
      }
    }
    return false
  }

  // ── BFS ──
  async function runBFS(g, start, end) {
    const visited  = new Set([`${start[0]}-${start[1]}`])
    const cameFrom = {}
    const queue    = [start]

    while (queue.length > 0) {
      const [r, c] = queue.shift()

      colorCell(r, c, VISITED)
      setStepMsg(`🔭 BFS exploring (${r}, ${c})... Queue size: ${queue.length}`)
      await sleep(speed)

      if (r === end[0] && c === end[1]) {
        await tracePath(cameFrom, end)
        return true
      }

      for (const [nr, nc] of getNeighbours(g, r, c)) {
        const nkey = `${nr}-${nc}`
        if (!visited.has(nkey)) {
          visited.add(nkey)
          cameFrom[nkey] = `${r}-${c}`
          queue.push([nr, nc])
        }
      }
    }
    return false
  }

  // ── DIJKSTRA on grid ──
  async function runDijkstra(g, start, end) {
    const dist     = {}
    const cameFrom = {}
    const visited  = new Set()

    g.flat().forEach(cell => { dist[`${cell.row}-${cell.col}`] = Infinity })
    dist[`${start[0]}-${start[1]}`] = 0

    const unvisited = g.flat()
      .filter(cell => cell.type !== WALL)
      .map(cell => `${cell.row}-${cell.col}`)

    while (unvisited.length > 0) {
      // Pick unvisited with smallest dist
      unvisited.sort((a, b) => dist[a] - dist[b])
      const cur = unvisited.shift()
      if (dist[cur] === Infinity) break

      visited.add(cur)
      const [r, c] = cur.split('-').map(Number)

      colorCell(r, c, VISITED)
      setStepMsg(`🗺️ Dijkstra at (${r}, ${c}), cost = ${dist[cur]}`)
      await sleep(speed)

      if (r === end[0] && c === end[1]) {
        await tracePath(cameFrom, end)
        return true
      }

      for (const [nr, nc] of getNeighbours(g, r, c)) {
        const nkey = `${nr}-${nc}`
        if (!visited.has(nkey)) {
          const newDist = dist[cur] + g[nr][nc].cost
          if (newDist < dist[nkey]) {
            dist[nkey] = newDist
            cameFrom[nkey] = cur
          }
        }
      }
    }
    return false
  }

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('puzzles')}>
        ← Back to Puzzle Peaks
      </button>

      <div style={{ ...styles.title, color: algo.color }}>{algo.icon} {algo.name}</div>
      <div style={styles.subtitle}>{algo.explain}</div>

      {/* Controls */}
      <div style={styles.controls}>
        {/* Mode selector */}
        <div style={styles.modeGroup}>
          {['wall', 'start', 'end'].map(m => (
            <button
              key={m}
              style={{
                ...styles.modeBtn,
                background: mode === m ? algo.color : 'rgba(255,255,255,0.07)',
                color: mode === m ? '#0d0b1e' : 'white',
              }}
              onClick={() => setMode(m)}
            >
              {m === 'wall' ? '🧱 Wall' : m === 'start' ? '🟢 Start' : '🎯 End'}
            </button>
          ))}
        </div>

        <button style={{ ...styles.btnSolve, background: algo.color }} onClick={handleSolve}>
          ▶ Solve
        </button>
        <button style={styles.btnReset} onClick={handleReset}>↺ Clear Paths</button>
        <button style={styles.btnReset} onClick={handleClearAll}>🗑 Reset Grid</button>

        <span style={styles.speedLabel}>Speed:</span>
        <select style={styles.speedSelect} value={speed} onChange={e => setSpeed(Number(e.target.value))}>
          <option value={80}>Slow</option>
          <option value={30}>Medium</option>
          <option value={5}>Fast</option>
        </select>
      </div>

      {/* Grid */}
      <div
        style={styles.gridWrap}
        onMouseDown={() => { isDrawing.current = true }}
        onMouseUp={() => { isDrawing.current = false }}
        onMouseLeave={() => { isDrawing.current = false }}
      >
        <div style={{ ...styles.gridInner, gridTemplateColumns: `repeat(${COLS}, 1fr)` }}>
          {flatGrid.map(cell => (
            <div
              key={`${cell.row}-${cell.col}`}
              style={{
                ...styles.cell,
                background: CELL_COLORS[cell.type],
                border: cell.type === WALL
                  ? '1px solid #0d0b1e'
                  : '1px solid rgba(255,255,255,0.04)',
                transform: cell.type === PATH ? 'scale(0.85)' : 'scale(1)',
                transition: 'background 0.15s, transform 0.15s',
              }}
              onClick={() => handleCellClick(cell.row, cell.col)}
              onMouseEnter={() => handleMouseEnter(cell.row, cell.col)}
            />
          ))}
        </div>
      </div>

      {/* Step info */}
      <div style={styles.stepInfo}>{stepMsg}</div>

      {/* Legend */}
      <div style={styles.legend}>
        {Object.entries({ Start: '#4ade80', End: '#f472b6', Wall: '#0d0b1e', Visited: '#312e81', Path: '#fbbf24' }).map(([label, color]) => (
          <div key={label} style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
            <div style={{ width: 14, height: 14, borderRadius: '3px', background: color, border: '1px solid rgba(255,255,255,0.2)' }} />
            {label}
          </div>
        ))}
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
    fontSize: 'clamp(1.3rem, 3vw, 2rem)',
    fontWeight: 700, marginBottom: '0.3rem',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)', fontSize: '0.88rem',
    marginBottom: '1.5rem', textAlign: 'center', maxWidth: '520px',
  },
  controls: {
    display: 'flex', gap: '0.6rem', flexWrap: 'wrap',
    marginBottom: '1rem', justifyContent: 'center', alignItems: 'center',
  },
  modeGroup: { display: 'flex', gap: '0.4rem' },
  modeBtn: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.8rem', padding: '0.45rem 0.9rem',
    borderRadius: '8px', border: 'none', cursor: 'pointer',
    transition: 'background 0.2s',
  },
  btnSolve: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.9rem', padding: '0.55rem 1.5rem',
    borderRadius: '8px', border: 'none', color: '#0d0b1e', cursor: 'pointer',
  },
  btnReset: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.8rem', padding: '0.45rem 0.9rem',
    borderRadius: '8px', border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.07)', color: 'white', cursor: 'pointer',
  },
  speedLabel: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' },
  speedSelect: {
    background: '#1e1b3a', color: 'white',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '8px', padding: '0.45rem 0.7rem',
    fontSize: '0.82rem', cursor: 'pointer',
  },
  gridWrap: {
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '16px', padding: '0.8rem',
    marginBottom: '1.5rem', userSelect: 'none',
    width: '100%', maxWidth: '700px',
  },
  gridInner: {
    display: 'grid', gap: '2px',
  },
  cell: {
    aspectRatio: '1', borderRadius: '3px', cursor: 'pointer',
  },
  stepInfo: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px', padding: '0.8rem 1.5rem',
    textAlign: 'center', maxWidth: '600px', width: '100%',
    minHeight: '50px', fontSize: '0.88rem',
    color: 'rgba(255,255,255,0.75)', lineHeight: 1.5, marginBottom: '1rem',
  },
  legend: {
    display: 'flex', gap: '1.2rem', flexWrap: 'wrap', justifyContent: 'center',
  },
}
