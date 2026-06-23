import { Routes, Route } from 'react-router-dom'

function App() {
  return (
    <Routes>
      <Route
        path="*"
        element={
          <main
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              minHeight: '100vh',
              padding: '2rem',
            }}
          >
            <div style={{ textAlign: 'center', maxWidth: 420 }}>
              <h1>VoiceStack Onboarding Portal</h1>
              <p style={{ color: 'var(--ink-500)', marginTop: '0.75rem' }}>
                Phase 0 complete — atomic scaffold is ready. Tell me which component to
                build first.
              </p>
            </div>
          </main>
        }
      />
    </Routes>
  )
}

export default App
