import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import App from './App'
import './styles/globals.css'

const rootElement = document.getElementById('csm-tesing-root')

if (rootElement) {
  createRoot(rootElement).render(
    <StrictMode>
      <MemoryRouter initialEntries={['/users']} initialIndex={0}>
        <App />
      </MemoryRouter>
    </StrictMode>,
  )
}
