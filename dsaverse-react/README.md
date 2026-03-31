# 🌌 DSAverse — Full Stack MERN Project

> A gamified, interactive platform to explore and master Data Structures & Algorithms through themed realms, animated visualizations, and puzzles.

---

## 🖥️ Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18 + Vite                   |
| Backend   | Node.js + Express                 |
| Database  | MongoDB + Mongoose                |
| Styling   | Plain CSS-in-JS (inline styles)   |
| State     | React Context API (no Redux)      |

---

## 📁 Project Structure

```
dsaverse/
├── dsaverse-backend/
│   ├── server.js                 ← entry point
│   ├── db.js                     ← MongoDB connection
│   ├── models/Progress.js        ← Mongoose schema
│   ├── routes/progressRoutes.js  ← URL definitions
│   ├── controllers/progressController.js
│   └── middleware/errorHandler.js
│
└── dsaverse-react/
    └── src/
        ├── App.jsx               ← page router
        ├── api.js                ← all fetch() calls
        ├── context/UserContext.jsx
        ├── components/
        │   ├── Stars.jsx
        │   └── Loader.jsx
        └── pages/
            ├── Landing.jsx
            ├── Universe.jsx
            ├── Leaderboard.jsx
            ├── SortingRealm.jsx + Visualizer.jsx
            ├── GraphGalaxy.jsx + GraphVisualizer.jsx
            ├── ForestOfRecursion.jsx + RecursionVisualizer.jsx
            └── PuzzlePeaks.jsx + PuzzleVisualizer.jsx
```

---

## 🚀 How to Run

### Backend
```bash
cd dsaverse-backend
npm install
cp .env.example .env    # paste your MongoDB Atlas URI
npm run dev             # http://localhost:5000
```

### Frontend
```bash
cd dsaverse-react
npm install
npm run dev             # http://localhost:5173
```

> Get a free MongoDB URI at https://cloud.mongodb.com

---

## 🌍 API Routes

| Method | Endpoint | What it does |
|--------|----------|--------------|
| GET | `/api/health` | Server check |
| GET | `/api/progress/:username` | Get user progress |
| POST | `/api/progress/algo` | Complete algo, earn 5 stars |
| GET | `/api/progress/leaderboard` | Top 10 users |

---

## 🎮 Realms & Algorithms

| Realm | Algorithms |
|-------|-----------|
| 🍬 Sorting Realm | Bubble, Selection, Insertion, Merge, Quick Sort |
| 🌐 Graph Galaxy | DFS, BFS, Dijkstra |
| 🌲 Forest of Recursion | Fibonacci, Factorial, Tower of Hanoi, Climbing Stairs |
| 🗻 Puzzle Peaks | Maze DFS, Maze BFS, Weighted Grid |

---

## 🧠 Key Concepts to Explain

**React**
- `useState` — page routing, bar heights, grid cells, animation state
- `useEffect` — fetch progress when username changes
- `useRef` — animation flag that doesn't cause re-renders
- `Context API` — global username + progress (no Redux needed)
- `async/await + sleep()` — powers all step-by-step animations

**Node/Express**
- MVC pattern: Models → Controllers → Routes
- Middleware: `cors()`, `express.json()`, custom error handler
- Mongoose: `findOne`, `save`, `sort`, `limit`, `select`

**Algorithms**
- DFS = stack (LIFO) | BFS = queue (FIFO) — one difference, whole new algo
- Graph = adjacency list `{ id: [{ to, weight }] }`
- Maze = grid where each cell is a node, neighbours = 4 directions
- Recursion visualizer pre-computes all steps then replays with delay

---

## 👤 Author

Built by **Vaishnavi** as a personal MERN stack project.
