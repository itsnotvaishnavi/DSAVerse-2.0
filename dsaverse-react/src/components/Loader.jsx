// components/Loader.jsx
// Simple centered spinner shown while fetching progress from backend
// Used in Universe.jsx while progress data is loading

export default function Loader({ message = 'Loading...' }) {
  return (
    <div style={styles.wrap}>
      <div style={styles.spinner} />
      <p style={styles.msg}>{message}</p>

      <style>{`
        @keyframes spin {
          to { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  )
}

const styles = {
  wrap: {
    position: 'relative', zIndex: 1,
    minHeight: '100vh',
    display: 'flex', flexDirection: 'column',
    alignItems: 'center', justifyContent: 'center', gap: '1rem',
  },
  spinner: {
    width: '48px', height: '48px',
    border: '4px solid rgba(255,255,255,0.1)',
    borderTop: '4px solid #00f5d4',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  msg: {
    color: 'rgba(255,255,255,0.4)',
    fontFamily: "'Exo 2', sans-serif", fontSize: '0.9rem',
  },
}
