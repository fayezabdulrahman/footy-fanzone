import { useEffect, useMemo, useState } from 'react'
import {
  COMPETITIONS,
  DEFAULT_COMPETITION_ID,
  getCompetition,
} from '../config/competitions'
import { FootballContext } from './footballContext'

const COMPETITION_KEY = 'football-fan-zone-competition-v1'
const VALID_PAGES = new Set([
  'overview',
  'watch',
  'my-team',
  'players',
  'live',
  'results',
  'predictions',
  'squads',
])
const PAGE_ALIASES = {
  dashboard: 'overview',
  'my-world-cup': 'my-team',
}

function readSavedCompetitionId() {
  try {
    const saved = localStorage.getItem(COMPETITION_KEY)
    return COMPETITIONS.some((competition) => competition.id === saved)
      ? saved
      : DEFAULT_COMPETITION_ID
  } catch {
    return DEFAULT_COMPETITION_ID
  }
}

function parseRoute() {
  const parts = window.location.hash
    .replace(/^#\/?/, '')
    .split('/')
    .filter(Boolean)
  const firstPart = parts[0]
  const hasCompetition = COMPETITIONS.some(
    (competition) => competition.id === firstPart,
  )
  const competitionId = hasCompetition ? firstPart : readSavedCompetitionId()
  const requestedPage = hasCompetition ? parts[1] : firstPart
  const page = PAGE_ALIASES[requestedPage] || requestedPage || 'overview'

  return {
    competitionId,
    page: VALID_PAGES.has(page) ? page : 'overview',
  }
}

export function FootballProvider({ children }) {
  const [route, setRoute] = useState(parseRoute)

  useEffect(() => {
    const handleHashChange = () => setRoute(parseRoute())
    window.addEventListener('hashchange', handleHashChange)
    return () => window.removeEventListener('hashchange', handleHashChange)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(COMPETITION_KEY, route.competitionId)
    } catch {
      // The URL remains the source of truth when storage is unavailable.
    }
  }, [route.competitionId])

  useEffect(() => {
    const canonicalHash = `#/${route.competitionId}/${route.page}`
    if (window.location.hash !== canonicalHash) {
      window.history.replaceState(null, '', canonicalHash)
    }
  }, [route])

  const value = useMemo(() => {
    const buildHref = (page, competitionId = route.competitionId) =>
      `#/${competitionId}/${page}`
    const navigate = (page, competitionId = route.competitionId) => {
      window.location.hash = `/${competitionId}/${page}`
    }

    return {
      buildHref,
      competition: getCompetition(route.competitionId),
      competitions: COMPETITIONS,
      navigate,
      page: route.page,
      selectCompetition: (competitionId) =>
        navigate(route.page, competitionId),
    }
  }, [route])

  return (
    <FootballContext.Provider value={value}>
      {children}
    </FootballContext.Provider>
  )
}
