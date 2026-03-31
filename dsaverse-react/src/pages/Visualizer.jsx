// Visualizer.jsx
// Props:
//   navigate — go back to sorting realm
//   algo    — the selected algorithm object { id, name, explain, color, ... }
//
// Key concepts used here:
//   useState  — stores the bars array and animation state
//   useRef    — holds "animating" flag without causing re-render
//   async/await + setTimeout — creates the step-by-step animation delay

import { useState, useRef } from "react"
import { useUser } from "../context/UserContext"
import { completeAlgo } from "../api"

const TOTAL_BARS = 18

// Helper: pause execution for `ms` milliseconds
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

export default function Visualizer({ navigate, algo }) {
  const { username, refreshProgress } = useUser()
  // bars = array of numbers (heights)
  const [bars, setBars]         = useState(() => randomArray())
  // highlights = { comparing:[], swapping:[], sorted:[] }
  const [highlights, setHL]     = useState({ comparing: [], swapping: [], sorted: [] })
  const [stepMsg, setStepMsg]   = useState('Press ▶ Visualize to start!')
  const [speed, setSpeed]       = useState(300)
  const animating               = useRef(false)

  // Generate a new random array
  function randomArray() {
    return Array.from({ length: TOTAL_BARS }, () => Math.floor(Math.random() * 90) + 10)
  }

  const handleGenerate = () => {
    if (animating.current) return
    const arr = randomArray()
    setBars(arr)
    setHL({ comparing: [], swapping: [], sorted: [] })
    setStepMsg('New array generated! Press ▶ Visualize to start.')
  }

  const handleReset = () => {
    if (animating.current) return
    setHL({ comparing: [], swapping: [], sorted: [] })
    setStepMsg('Press ▶ Visualize to start!')
  }

  const handleSort = async () => {
    if (animating.current) return
    animating.current = true

    const arr = [...bars]  // work on a copy

    if (algo.id === 'bubble')    await bubbleSort(arr, speed, setBars, setHL, setStepMsg)
    if (algo.id === 'selection') await selectionSort(arr, speed, setBars, setHL, setStepMsg)
    if (algo.id === 'insertion') await insertionSort(arr, speed, setBars, setHL, setStepMsg)
    if (algo.id === 'merge')     await mergeSortRun(arr, speed, setBars, setHL, setStepMsg)
    if (algo.id === 'quick')     await quickSortRun(arr, speed, setBars, setHL, setStepMsg)

    // ── Save progress to MongoDB via backend ──
    // This runs after the animation finishes
    try {
      await completeAlgo(username, algo.id, 'sorting')
      await refreshProgress()   // update the stars count in the stats bar
    } catch (err) {
      console.error('Could not save progress:', err)
      // Don't crash the app if backend is down — just log it
    }

    animating.current = false
  }

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('sorting')}>
        ← Back to Sorting Realm
      </button>

      <div style={{ ...styles.title, color: algo.color }}>{algo.name}</div>
      <div style={styles.subtitle}>{algo.explain}</div>

      {/* Controls */}
      <div style={styles.controls}>
        <button style={styles.btnGenerate} onClick={handleGenerate}>🎲 New Array</button>
        <button style={{ ...styles.btnPlay, background: algo.color }} onClick={handleSort}>▶ Visualize</button>
        <button style={styles.btnReset} onClick={handleReset}>↺ Reset</button>
        <span style={styles.speedLabel}>Speed:</span>
        <select
          style={styles.speedSelect}
          value={speed}
          onChange={(e) => setSpeed(Number(e.target.value))}
        >
          <option value={700}>Slow</option>
          <option value={300}>Medium</option>
          <option value={80}>Fast</option>
        </select>
      </div>

      {/* Bar Chart */}
      <div style={styles.barContainer}>
        {bars.map((val, i) => {
          let bg = algo.color
          if (highlights.sorted.includes(i))       bg = '#4ade80'
          else if (highlights.swapping.includes(i)) bg = '#f472b6'
          else if (highlights.comparing.includes(i)) bg = '#fbbf24'

          return (
            <div
              key={i}
              style={{
                ...styles.bar,
                height: val * 2.2 + 'px',
                background: bg,
              }}
            />
          )
        })}
      </div>

      {/* Step explanation */}
      <div style={styles.stepInfo}>{stepMsg}</div>

      {/* Legend */}
      <div style={styles.legend}>
        <LegendDot color={algo.color} label="Normal" />
        <LegendDot color="#fbbf24"   label="Comparing" />
        <LegendDot color="#f472b6"   label="Swapping" />
        <LegendDot color="#4ade80"   label="Sorted" />
      </div>
    </div>
  )
}

function LegendDot({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: 'rgba(255,255,255,0.6)' }}>
      <div style={{ width: 12, height: 12, borderRadius: '50%', background: color }} />
      {label}
    </div>
  )
}

// ────────────────────────────────────────────
// SORTING ALGORITHMS
// Each takes: arr, speed, setBars, setHL, setStepMsg
// They mutate `arr` in place and call setBars/setHL to animate
// ────────────────────────────────────────────

async function bubbleSort(arr, speed, setBars, setHL, setMsg) {
  const n = arr.length
  const sorted = []
  for (let i = 0; i < n - 1; i++) {
    for (let j = 0; j < n - i - 1; j++) {
      setHL({ comparing: [j, j + 1], swapping: [], sorted: [...sorted] })
      setMsg(`🔍 Comparing index ${j} (${arr[j]}) and index ${j + 1} (${arr[j + 1]})`)
      await sleep(speed)

      if (arr[j] > arr[j + 1]) {
        ;[arr[j], arr[j + 1]] = [arr[j + 1], arr[j]]
        setBars([...arr])
        setHL({ comparing: [], swapping: [j, j + 1], sorted: [...sorted] })
        setMsg(`🔄 Swapped! ${arr[j]} and ${arr[j + 1]} were out of order`)
        await sleep(speed)
      }
    }
    sorted.push(n - 1 - i)
  }
  sorted.push(0)
  setHL({ comparing: [], swapping: [], sorted })
  setMsg('✅ Done! Array is fully sorted.')
}

async function selectionSort(arr, speed, setBars, setHL, setMsg) {
  const n = arr.length
  for (let i = 0; i < n - 1; i++) {
    let minIdx = i
    for (let j = i + 1; j < n; j++) {
      setHL({ comparing: [minIdx, j], swapping: [], sorted: Array.from({ length: i }, (_, k) => k) })
      setMsg(`🔍 Scanning for minimum from index ${i}. Current min: ${arr[minIdx]}`)
      await sleep(speed)
      if (arr[j] < arr[minIdx]) minIdx = j
    }
    if (minIdx !== i) {
      ;[arr[i], arr[minIdx]] = [arr[minIdx], arr[i]]
      setBars([...arr])
      setHL({ comparing: [], swapping: [i, minIdx], sorted: Array.from({ length: i }, (_, k) => k) })
      setMsg(`🔄 Placed minimum (${arr[i]}) at index ${i}`)
      await sleep(speed)
    }
  }
  setHL({ comparing: [], swapping: [], sorted: arr.map((_, k) => k) })
  setMsg('✅ Done! Array is fully sorted.')
}

async function insertionSort(arr, speed, setBars, setHL, setMsg) {
  const n = arr.length
  for (let i = 1; i < n; i++) {
    let key = arr[i], j = i - 1
    setMsg(`📌 Inserting ${key} into the sorted left portion`)
    while (j >= 0 && arr[j] > key) {
      arr[j + 1] = arr[j]
      setBars([...arr])
      setHL({ comparing: [j, j + 1], swapping: [], sorted: [] })
      setMsg(`↪ Shifting ${arr[j]} right to make room for ${key}`)
      await sleep(speed)
      j--
    }
    arr[j + 1] = key
    setBars([...arr])
    await sleep(speed)
  }
  setHL({ comparing: [], swapping: [], sorted: arr.map((_, k) => k) })
  setMsg('✅ Done! Array is fully sorted.')
}

async function mergeSortRun(arr, speed, setBars, setHL, setMsg) {
  await mergeSort(arr, 0, arr.length - 1, speed, setBars, setHL, setMsg)
  setHL({ comparing: [], swapping: [], sorted: arr.map((_, k) => k) })
  setMsg('✅ Done! Merge Sort complete.')
}
async function mergeSort(arr, l, r, speed, setBars, setHL, setMsg) {
  if (l >= r) return
  const mid = Math.floor((l + r) / 2)
  await mergeSort(arr, l, mid, speed, setBars, setHL, setMsg)
  await mergeSort(arr, mid + 1, r, speed, setBars, setHL, setMsg)
  await merge(arr, l, mid, r, speed, setBars, setHL, setMsg)
}
async function merge(arr, l, mid, r, speed, setBars, setHL, setMsg) {
  const left = arr.slice(l, mid + 1)
  const right = arr.slice(mid + 1, r + 1)
  let i = 0, j = 0, k = l
  while (i < left.length && j < right.length) {
    setHL({ comparing: [k], swapping: [], sorted: [] })
    setMsg(`🔀 Merging: comparing ${left[i]} and ${right[j]}`)
    await sleep(speed)
    arr[k++] = left[i] <= right[j] ? left[i++] : right[j++]
    setBars([...arr])
  }
  while (i < left.length) arr[k++] = left[i++]
  while (j < right.length) arr[k++] = right[j++]
  setBars([...arr])
}

async function quickSortRun(arr, speed, setBars, setHL, setMsg) {
  await quickSort(arr, 0, arr.length - 1, speed, setBars, setHL, setMsg)
  setHL({ comparing: [], swapping: [], sorted: arr.map((_, k) => k) })
  setMsg('✅ Done! Quick Sort complete.')
}
async function quickSort(arr, low, high, speed, setBars, setHL, setMsg) {
  if (low < high) {
    const pi = await partition(arr, low, high, speed, setBars, setHL, setMsg)
    await quickSort(arr, low, pi - 1, speed, setBars, setHL, setMsg)
    await quickSort(arr, pi + 1, high, speed, setBars, setHL, setMsg)
  }
}
async function partition(arr, low, high, speed, setBars, setHL, setMsg) {
  const pivot = arr[high]
  let i = low - 1
  for (let j = low; j < high; j++) {
    setHL({ comparing: [j, high], swapping: [], sorted: [] })
    setMsg(`⚡ Pivot: ${pivot}. Is ${arr[j]} ≤ pivot?`)
    await sleep(speed)
    if (arr[j] <= pivot) {
      i++
      ;[arr[i], arr[j]] = [arr[j], arr[i]]
      setBars([...arr])
      setHL({ comparing: [], swapping: [i, j], sorted: [] })
      await sleep(speed)
    }
  }
  ;[arr[i + 1], arr[high]] = [arr[high], arr[i + 1]]
  setBars([...arr])
  return i + 1
}

// ── Styles ──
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
    fontSize: 'clamp(1.5rem, 4vw, 2rem)',
    fontWeight: 700, marginBottom: '0.3rem',
  },
  subtitle: {
    color: 'rgba(255,255,255,0.5)', fontSize: '0.9rem',
    marginBottom: '2rem', textAlign: 'center', maxWidth: '500px',
  },
  controls: {
    display: 'flex', flexWrap: 'wrap',
    gap: '0.8rem', marginBottom: '2rem',
    justifyContent: 'center', alignItems: 'center',
  },
  btnGenerate: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.85rem', padding: '0.55rem 1.3rem',
    borderRadius: '8px', border: 'none',
    background: '#334155', color: 'white', cursor: 'pointer',
  },
  btnPlay: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.85rem', padding: '0.55rem 1.3rem',
    borderRadius: '8px', border: 'none',
    color: '#0d0b1e', cursor: 'pointer',
  },
  btnReset: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.85rem', padding: '0.55rem 1.3rem',
    borderRadius: '8px',
    border: '1px solid rgba(255,255,255,0.2)',
    background: 'rgba(255,255,255,0.07)', color: 'white', cursor: 'pointer',
  },
  speedLabel: { fontSize: '0.8rem', color: 'rgba(255,255,255,0.5)' },
  speedSelect: {
    background: '#1e1b3a', color: 'white',
    border: '1px solid rgba(255,255,255,0.15)',
    borderRadius: '8px', padding: '0.5rem 0.8rem',
    fontSize: '0.85rem', cursor: 'pointer',
  },
  barContainer: {
    display: 'flex', alignItems: 'flex-end',
    justifyContent: 'center', gap: '4px',
    height: '260px', width: '100%', maxWidth: '700px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: '16px', padding: '1rem',
    marginBottom: '1.5rem',
    border: '1px solid rgba(255,255,255,0.07)',
  },
  bar: {
    flex: 1, maxWidth: '36px',
    borderRadius: '6px 6px 0 0',
    transition: 'height 0.15s ease',
  },
  stepInfo: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px',
    padding: '1rem 2rem',
    textAlign: 'center',
    maxWidth: '500px', width: '100%',
    minHeight: '56px', fontSize: '0.9rem',
    color: 'rgba(255,255,255,0.75)',
    lineHeight: 1.5, marginBottom: '1.5rem',
  },
  legend: {
    display: 'flex', gap: '1.5rem', flexWrap: 'wrap', justifyContent: 'center',
  },
}
