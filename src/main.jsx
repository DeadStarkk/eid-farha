import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import ErrorBoundary from './components/shared/ErrorBoundary.jsx'
import Home from './components/Home.jsx'
import HostScreen from './components/HostScreen.jsx'
import PlayerScreen from './components/PlayerScreen.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/host" element={<ErrorBoundary><HostScreen /></ErrorBoundary>} />
          <Route path="/player" element={<ErrorBoundary><PlayerScreen /></ErrorBoundary>} />
        </Routes>
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
)
