// pages/RecursionVisualizer.jsx
// Visualizes recursion step by step
//
// Key idea: we pre-compute all the "steps" first (each step = one function call),
// then animate through them one by one using setInterval-style async loop.
//
// Each algo has:
//   generateSteps(input) → array of step objects
//   A custom render component to display the current state

import { useState, useRef } from 'react'
import { useUser } from '../context/UserContext'
import { completeAlgo } from '../api'

const sleep = (ms) => new Promise(r => setTimeout(r, ms))

export default function RecursionVisualizer({ navigate, algo }) {
  const { username, refreshProgress } = useUser()

  const [input, setInput]     = useState(algo.id === 'hanoi' ? 3 : 6)
  const [steps, setSteps]     = useState([])
  const [current, setCurrent] = useState(-1)   // index into steps array
  const [running, setRunning] = useState(false)
  const [speed, setSpeed]     = useState(500)
  const animating             = useRef(false)

  const currentStep = steps[current] || null

  const handleStart = async () => {
    if (animating.current) return
    animating.current = true
    setRunning(true)

    // Generate all steps first
    const allSteps = generateSteps(algo.id, input)
    setSteps(allSteps)
    setCurrent(-1)

    // Animate through steps
    for (let i = 0; i < allSteps.length; i++) {
      if (!animating.current) break
      setCurrent(i)
      await sleep(speed)
    }

    // Save progress
    try {
      await completeAlgo(username, algo.id, 'recursion')
      await refreshProgress()
    } catch (err) {
      console.error('Could not save progress:', err)
    }

    setRunning(false)
    animating.current = false
  }

  const handleStop = () => {
    animating.current = false
    setRunning(false)
  }

  const handleReset = () => {
    animating.current = false
    setRunning(false)
    setSteps([])
    setCurrent(-1)
  }

  return (
    <div style={styles.page}>
      <button style={styles.backBtn} onClick={() => navigate('recursion')}>
        ← Back to Forest
      </button>

      <div style={{ ...styles.title, color: algo.color }}>
        {algo.icon} {algo.name}
      </div>
      <div style={styles.subtitle}>{algo.explain}</div>

      {/* Input + Controls */}
      <div style={styles.controls}>
        {/* Input number */}
        <div style={styles.inputWrap}>
          <label style={styles.inputLabel}>
            {algo.id === 'hanoi' ? 'Disks' : 'n'} =
          </label>
          <input
            type="number"
            min={1}
            max={algo.id === 'hanoi' ? 5 : 10}
            value={input}
            onChange={e => setInput(Number(e.target.value))}
            style={styles.numInput}
            disabled={running}
          />
        </div>

        {!running
          ? <button style={{ ...styles.btnPlay, background: algo.color }} onClick={handleStart}>▶ Start</button>
          : <button style={styles.btnStop} onClick={handleStop}>⏹ Stop</button>
        }
        <button style={styles.btnReset} onClick={handleReset} disabled={running}>↺ Reset</button>

        <span style={styles.speedLabel}>Speed:</span>
        <select style={styles.speedSelect} value={speed} onChange={e => setSpeed(Number(e.target.value))} disabled={running}>
          <option value={900}>Slow</option>
          <option value={500}>Medium</option>
          <option value={150}>Fast</option>
        </select>
      </div>

      {/* Step counter */}
      {steps.length > 0 && (
        <div style={styles.stepCounter}>
          Step {Math.max(0, current + 1)} / {steps.length}
        </div>
      )}

      {/* Visualizer — different for each algo */}
      <div style={styles.vizArea}>
        {algo.id === 'fibonacci' && <FibViz step={currentStep} n={input} />}
        {algo.id === 'factorial' && <FactorialViz step={currentStep} n={input} />}
        {algo.id === 'hanoi'     && <HanoiViz step={currentStep} n={input} />}
        {algo.id === 'climbing'  && <ClimbingViz step={currentStep} n={input} />}
      </div>

      {/* Step description */}
      <div style={styles.stepInfo}>
        {currentStep ? currentStep.msg : `Press ▶ Start to begin! (n = ${input})`}
      </div>

      {/* Call stack display */}
      {currentStep?.stack && currentStep.stack.length > 0 && (
        <div style={styles.stackWrap}>
          <div style={styles.stackTitle}>📚 Call Stack</div>
          <div style={styles.stackList}>
            {[...currentStep.stack].reverse().map((s, i) => (
              <div key={i} style={{
                ...styles.stackFrame,
                background: i === 0 ? algo.color : 'rgba(255,255,255,0.05)',
                color: i === 0 ? '#0d0b1e' : 'rgba(255,255,255,0.8)',
                fontWeight: i === 0 ? 700 : 400,
              }}>
                {s}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────
// STEP GENERATORS
// Each returns an array of step objects: { msg, stack, ...extraData }
// ─────────────────────────────────────────────

function generateSteps(algoId, n) {
  const steps = []
  if (algoId === 'fibonacci') fibSteps(n, [], steps)
  if (algoId === 'factorial') factSteps(n, [], steps)
  if (algoId === 'hanoi')     hanoiSteps(n, 'A', 'C', 'B', [], steps)
  if (algoId === 'climbing')  climbSteps(n, [], steps)
  return steps
}

// ── Fibonacci ──
function fibSteps(n, stack, steps) {
  if (n <= 0) return 0
  stack = [...stack, `fib(${n})`]
  steps.push({ msg: `📞 Calling fib(${n})`, stack, n, type: 'call' })
  if (n <= 1) {
    steps.push({ msg: `✅ Base case: fib(${n}) = ${n}`, stack, n, type: 'return', value: n })
    return n
  }
  const a = fibSteps(n - 1, stack, steps)
  const b = fibSteps(n - 2, stack, steps)
  const result = a + b
  steps.push({ msg: `🔁 fib(${n}) = fib(${n-1}) + fib(${n-2}) = ${a} + ${b} = ${result}`, stack, n, type: 'return', value: result })
  return result
}

// ── Factorial ──
function factSteps(n, stack, steps) {
  stack = [...stack, `fact(${n})`]
  steps.push({ msg: `📞 Calling factorial(${n})`, stack, n, type: 'call' })
  if (n <= 1) {
    steps.push({ msg: `✅ Base case: factorial(1) = 1`, stack, n, type: 'return', value: 1 })
    return 1
  }
  const sub = factSteps(n - 1, stack, steps)
  const result = n * sub
  steps.push({ msg: `🔁 factorial(${n}) = ${n} × factorial(${n-1}) = ${n} × ${sub} = ${result}`, stack, n, type: 'return', value: result })
  return result
}

// ── Tower of Hanoi ──
// pegs: A=source, C=target, B=auxiliary
function hanoiSteps(n, from, to, aux, stack, steps, moves = []) {
  if (n === 0) return moves
  stack = [...stack, `hanoi(${n}, ${from}→${to})`]
  steps.push({
    msg: `📞 Move ${n} disks from ${from} to ${to} (via ${aux})`,
    stack, n, from, to, aux, moves: [...moves], type: 'call'
  })
  hanoiSteps(n - 1, from, aux, to, stack, steps, moves)
  moves.push({ disk: n, from, to })
  steps.push({
    msg: `🔄 Move disk ${n} from peg ${from} → peg ${to}`,
    stack, n, from, to, moves: [...moves], type: 'move'
  })
  hanoiSteps(n - 1, aux, to, from, stack, steps, moves)
  return moves
}

// ── Climbing Stairs ──
function climbSteps(n, stack, steps, memo = {}) {
  if (n in memo) return memo[n]
  stack = [...stack, `climb(${n})`]
  steps.push({ msg: `📞 How many ways to climb ${n} stairs?`, stack, n, type: 'call' })
  if (n <= 1) {
    steps.push({ msg: `✅ Base case: climb(${n}) = 1 way`, stack, n, type: 'return', value: 1 })
    return 1
  }
  const a = climbSteps(n - 1, stack, steps, memo)
  const b = climbSteps(n - 2, stack, steps, memo)
  const result = a + b
  memo[n] = result
  steps.push({ msg: `🔁 climb(${n}) = climb(${n-1}) + climb(${n-2}) = ${a} + ${b} = ${result}`, stack, n, type: 'return', value: result })
  return result
}

// ─────────────────────────────────────────────
// RENDER COMPONENTS — one per algo
// ─────────────────────────────────────────────

// ── Fibonacci: show a simple number tree ──
function FibViz({ step, n }) {
  if (!step) return <Placeholder text={`Will compute fib(${n})`} />
  return (
    <div style={vizBox}>
      <div style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Current call</div>
      <div style={{ fontSize: '2.5rem', fontFamily: "'Orbitron',sans-serif", color: '#4ade80' }}>
        fib({step.n})
      </div>
      {step.type === 'return' && (
        <div style={{ fontSize: '1.2rem', color: '#fbbf24', marginTop: '0.5rem' }}>
          = {step.value}
        </div>
      )}
    </div>
  )
}

// ── Factorial: show unwinding stack visually ──
function FactorialViz({ step, n }) {
  if (!step) return <Placeholder text={`Will compute ${n}!`} />
  return (
    <div style={vizBox}>
      <div style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Current call</div>
      <div style={{ fontSize: '2.5rem', fontFamily: "'Orbitron',sans-serif", color: '#a78bfa' }}>
        {step.n}!
      </div>
      {step.type === 'return' && (
        <div style={{ fontSize: '1.2rem', color: '#fbbf24', marginTop: '0.5rem' }}>
          = {step.value}
        </div>
      )}
    </div>
  )
}

// ── Hanoi: show 3 pegs with disks ──
function HanoiViz({ step, n }) {
  if (!step) return <Placeholder text={`Will solve Tower of Hanoi with ${n} disks`} />

  // Build peg state from moves so far
  const pegs = { A: [], B: [], C: [] }
  // Start: all disks on A (largest at bottom = largest number)
  for (let i = n; i >= 1; i--) pegs.A.push(i)
  // Apply each move
  if (step.moves) {
    // Re-init
    pegs.A = []; pegs.B = []; pegs.C = []
    for (let i = n; i >= 1; i--) pegs.A.push(i)
    step.moves.forEach(({ disk, from, to }) => {
      pegs[from] = pegs[from].filter(d => d !== disk)
      pegs[to].push(disk)
    })
  }

  const maxW = 120
  const colors = ['#f472b6','#fbbf24','#4ade80','#38bdf8','#a78bfa']

  return (
    <div style={{ ...vizBox, flexDirection: 'row', gap: '2rem', flexWrap: 'wrap' }}>
      {['A', 'B', 'C'].map(peg => (
        <div key={peg} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.3rem' }}>
          <div style={{ fontSize: '0.8rem', color: 'rgba(255,255,255,0.4)', marginBottom: '0.3rem' }}>Peg {peg}</div>
          {/* Empty slots */}
          {Array.from({ length: n - pegs[peg].length }).map((_, i) => (
            <div key={i} style={{ height: '22px', width: '20px' }} />
          ))}
          {/* Disks from top */}
          {[...pegs[peg]].reverse().map(disk => (
            <div key={disk} style={{
              height: '22px',
              width: `${(disk / n) * maxW + 30}px`,
              background: colors[(disk - 1) % colors.length],
              borderRadius: '4px',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '0.75rem', fontWeight: 700, color: '#0d0b1e',
            }}>{disk}</div>
          ))}
          {/* Peg pole */}
          <div style={{ width: '4px', height: '10px', background: 'rgba(255,255,255,0.3)', borderRadius: '2px' }} />
        </div>
      ))}
    </div>
  )
}

// ── Climbing Stairs: show staircase ──
function ClimbingViz({ step, n }) {
  if (!step) return <Placeholder text={`Ways to climb ${n} stairs`} />
  return (
    <div style={vizBox}>
      <div style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.5)', marginBottom: '0.5rem' }}>Solving for</div>
      <div style={{ fontSize: '2.5rem', fontFamily: "'Orbitron',sans-serif", color: '#fbbf24' }}>
        climb({step.n})
      </div>
      {step.type === 'return' && (
        <div style={{ fontSize: '1.2rem', color: '#4ade80', marginTop: '0.5rem' }}>
          {step.value} ways
        </div>
      )}
    </div>
  )
}

function Placeholder({ text }) {
  return (
    <div style={{ ...vizBox, color: 'rgba(255,255,255,0.3)', fontSize: '0.9rem' }}>
      {text}
    </div>
  )
}

// Shared viz box style
const vizBox = {
  display: 'flex', flexDirection: 'column',
  alignItems: 'center', justifyContent: 'center',
  minHeight: '140px', width: '100%',
}

// ─────────────────────────────────────────────
// STYLES
// ─────────────────────────────────────────────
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
    marginBottom: '1.5rem', textAlign: 'center', maxWidth: '500px',
  },
  controls: {
    display: 'flex', gap: '0.8rem', flexWrap: 'wrap',
    marginBottom: '1rem', justifyContent: 'center', alignItems: 'center',
  },
  inputWrap: { display: 'flex', alignItems: 'center', gap: '0.5rem' },
  inputLabel: { fontSize: '0.9rem', color: 'rgba(255,255,255,0.6)' },
  numInput: {
    width: '60px', background: '#1e1b3a', color: 'white',
    border: '1px solid rgba(255,255,255,0.2)', borderRadius: '8px',
    padding: '0.5rem', fontSize: '1rem', textAlign: 'center',
  },
  btnPlay: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.9rem', padding: '0.55rem 1.5rem',
    borderRadius: '8px', border: 'none', color: '#0d0b1e', cursor: 'pointer',
  },
  btnStop: {
    fontFamily: "'Exo 2', sans-serif", fontWeight: 600,
    fontSize: '0.9rem', padding: '0.55rem 1.5rem',
    borderRadius: '8px', border: 'none',
    background: '#ef4444', color: 'white', cursor: 'pointer',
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
  stepCounter: {
    fontSize: '0.8rem', color: 'rgba(255,255,255,0.35)',
    marginBottom: '0.8rem',
  },
  vizArea: {
    width: '100%', maxWidth: '600px',
    background: 'rgba(255,255,255,0.03)',
    border: '1px solid rgba(255,255,255,0.07)',
    borderRadius: '20px', padding: '2rem',
    marginBottom: '1.5rem',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
  },
  stepInfo: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: '12px', padding: '1rem 2rem',
    textAlign: 'center', maxWidth: '560px', width: '100%',
    minHeight: '56px', fontSize: '0.9rem',
    color: 'rgba(255,255,255,0.75)', lineHeight: 1.5, marginBottom: '1.5rem',
  },
  stackWrap: {
    width: '100%', maxWidth: '400px',
  },
  stackTitle: {
    fontSize: '0.85rem', color: 'rgba(255,255,255,0.4)',
    marginBottom: '0.5rem', textAlign: 'center',
  },
  stackList: {
    display: 'flex', flexDirection: 'column', gap: '4px',
  },
  stackFrame: {
    padding: '0.4rem 1rem',
    borderRadius: '6px',
    fontSize: '0.82rem',
    textAlign: 'center',
    fontFamily: "'Exo 2', monospace",
  },
}
