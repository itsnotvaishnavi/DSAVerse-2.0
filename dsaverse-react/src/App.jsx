import { useState } from 'react'
import { UserProvider, useUser } from './context/UserContext'
import Stars from './components/Stars'
import Landing from './pages/Landing'
import Universe from './pages/Universe'
import SortingRealm from './pages/SortingRealm'
import Visualizer from './pages/Visualizer'
import GraphGalaxy from './pages/GraphGalaxy'
import GraphVisualizer from './pages/GraphVisualizer'
import ForestOfRecursion from './pages/ForestOfRecursion'
import RecursionVisualizer from './pages/RecursionVisualizer'
import PuzzlePeaks from './pages/PuzzlePeaks'
import PuzzleVisualizer from './pages/PuzzleVisualizer'
import Leaderboard from './pages/Leaderboard'

export default function App() {
  return (
    <UserProvider>
      <AppInner />
    </UserProvider>
  )
}

function AppInner() {
  const { username } = useUser()
  const [page, setPage]                 = useState('landing')
  const [selectedAlgo, setSelectedAlgo] = useState(null)

  const navigate = (pageName, data = null) => {
    if (data) setSelectedAlgo(data)
    setPage(pageName)
    window.scrollTo(0, 0)
  }

  // Show landing if no username yet
  if (!username) return <><Stars /><Landing navigate={navigate} /></>

  return (
    <>
      <Stars />
      {page === 'landing'             && <Landing             navigate={navigate} />}
      {page === 'universe'            && <Universe            navigate={navigate} />}
      {page === 'leaderboard'         && <Leaderboard         navigate={navigate} />}
      {page === 'sorting'             && <SortingRealm        navigate={navigate} />}
      {page === 'visualizer'          && <Visualizer          navigate={navigate} algo={selectedAlgo} />}
      {page === 'graphs'              && <GraphGalaxy          navigate={navigate} />}
      {page === 'graphvisualizer'     && <GraphVisualizer      navigate={navigate} algo={selectedAlgo} />}
      {page === 'recursion'           && <ForestOfRecursion    navigate={navigate} />}
      {page === 'recursionvisualizer' && <RecursionVisualizer  navigate={navigate} algo={selectedAlgo} />}
      {page === 'puzzles'             && <PuzzlePeaks          navigate={navigate} />}
      {page === 'puzzlevisualizer'    && <PuzzleVisualizer     navigate={navigate} algo={selectedAlgo} />}
    </>
  )
}
