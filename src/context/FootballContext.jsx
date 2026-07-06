import { useEffect, useMemo, useState } from 'react'
import {
  COMPETITIONS,
  DEFAULT_COMPETITION_ID,
  DEFAULT_SEASON_YEAR,
  SEASONS,
  getCompetition,
  getSeason,
  getSeasonBySlug,
} from '../config/competitions'
import { FootballContext } from './footballContext'

const COMPETITION_KEY = 'football-fan-zone-competition-v1'
const SEASON_KEY = 'football-fan-zone-season-v1'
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

function readSavedSeasonYear() {
  try {
    const saved = Number(localStorage.getItem(SEASON_KEY))
    return SEASONS.some((season) => season.year === saved)
      ? saved
      : DEFAULT_SEASON_YEAR
  } catch {
    return DEFAULT_SEASON_YEAR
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
  const season = hasCompetition
    ? getSeasonBySlug(parts[1]) || getSeason(readSavedSeasonYear())
    : getSeason(readSavedSeasonYear())
  const requestedPage = hasCompetition
    ? season.slug === parts[1]
      ? parts[2]
      : parts[1]
    : firstPart
  const page = PAGE_ALIASES[requestedPage] || requestedPage || 'overview'

  return {
    competitionId,
    page: VALID_PAGES.has(page) ? page : 'overview',
    seasonYear: season.year,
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
    try {
      localStorage.setItem(SEASON_KEY, String(route.seasonYear))
    } catch {
      // The URL remains the source of truth when storage is unavailable.
    }
  }, [route.seasonYear])

  useEffect(() => {
    const season = getSeason(route.seasonYear)
    const canonicalHash = `#/${route.competitionId}/${season.slug}/${route.page}`
    if (window.location.hash !== canonicalHash) {
      window.history.replaceState(null, '', canonicalHash)
    }
  }, [route])

  const value = useMemo(() => {
    const season = getSeason(route.seasonYear)
    const buildHref = (
      page,
      competitionId = route.competitionId,
      seasonYear = route.seasonYear,
    ) => `#/${competitionId}/${getSeason(seasonYear).slug}/${page}`
    const navigate = (
      page,
      competitionId = route.competitionId,
      seasonYear = route.seasonYear,
    ) => {
      window.location.hash = `/${competitionId}/${getSeason(seasonYear).slug}/${page}`
    }
    const competition = {
      ...getCompetition(route.competitionId),
      season: season.label,
      seasonYear: season.year,
    }

    return {
      buildHref,
      competition,
      competitions: COMPETITIONS,
      navigate,
      page: route.page,
      season,
      seasons: SEASONS,
      selectCompetition: (competitionId) =>
        navigate(route.page, competitionId, route.seasonYear),
      selectSeason: (seasonYear) =>
        navigate(route.page, route.competitionId, Number(seasonYear)),
    }
  }, [route])

  return (
    <FootballContext.Provider value={value}>
      {children}
    </FootballContext.Provider>
  )
}
