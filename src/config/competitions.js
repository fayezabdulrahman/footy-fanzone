export const DEFAULT_COMPETITION_ID = 'premier-league'
export const DEFAULT_SEASON_YEAR = 2026
export const SEASONS = [
  { year: 2026, label: '2026–27', slug: '2026-27' },
  { year: 2025, label: '2025–26', slug: '2025-26' },
  { year: 2024, label: '2024–25', slug: '2024-25' },
]
export const CURRENT_SEASON_LABEL = SEASONS[0].label

export const COMPETITIONS = [
  {
    id: 'premier-league',
    name: 'Premier League',
    shortName: 'Premier League',
    badge: 'PL',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/23.png',
    country: 'England',
    season: CURRENT_SEASON_LABEL,
    providerCompetitionId: 'eng.1',
  },
  {
    id: 'la-liga',
    name: 'La Liga',
    shortName: 'La Liga',
    badge: 'LL',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/15.png',
    country: 'Spain',
    season: CURRENT_SEASON_LABEL,
    providerCompetitionId: 'esp.1',
  },
  {
    id: 'bundesliga',
    name: 'Bundesliga',
    shortName: 'Bundesliga',
    badge: 'BL',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/10.png',
    country: 'Germany',
    season: CURRENT_SEASON_LABEL,
    providerCompetitionId: 'ger.1',
  },
  {
    id: 'serie-a',
    name: 'Serie A',
    shortName: 'Serie A',
    badge: 'SA',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/12.png',
    country: 'Italy',
    season: CURRENT_SEASON_LABEL,
    providerCompetitionId: 'ita.1',
  },
  {
    id: 'ligue-1',
    name: 'Ligue 1',
    shortName: 'Ligue 1',
    badge: 'L1',
    logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500-dark/9.png',
    country: 'France',
    season: CURRENT_SEASON_LABEL,
    providerCompetitionId: 'fra.1',
  },
]

export function getCompetition(competitionId) {
  const competition =
    COMPETITIONS.find((competition) => competition.id === competitionId) ||
    COMPETITIONS[0]
  return competition
}

export function getSeason(seasonYear) {
  return (
    SEASONS.find((season) => season.year === Number(seasonYear)) ||
    SEASONS[0]
  )
}

export function getSeasonBySlug(seasonSlug) {
  return SEASONS.find((season) => season.slug === seasonSlug) || null
}
