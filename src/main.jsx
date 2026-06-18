import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import CompetitionApp from './CompetitionApp.jsx'
import { SpeedInsights } from '@vercel/speed-insights/react'
import { FootballProvider } from './context/FootballContext.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FootballProvider>
      <CompetitionApp />
    </FootballProvider>
    <SpeedInsights />
  </StrictMode>,
)
