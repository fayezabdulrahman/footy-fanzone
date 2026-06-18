export const DEFAULT_COMPETITION_ID = 'premier-league'

export const COMPETITIONS = [
  {
    id: 'premier-league',
    name: 'Premier League',
    country: 'England',
    season: '2025–26',
    providerCompetitionId: 'eng.1',
  },
  {
    id: 'la-liga',
    name: 'La Liga',
    country: 'Spain',
    season: '2025–26',
    providerCompetitionId: 'esp.1',
  },
  {
    id: 'bundesliga',
    name: 'Bundesliga',
    country: 'Germany',
    season: '2025–26',
    providerCompetitionId: 'ger.1',
  },
  {
    id: 'serie-a',
    name: 'Serie A',
    country: 'Italy',
    season: '2025–26',
    providerCompetitionId: 'ita.1',
  },
  {
    id: 'ligue-1',
    name: 'Ligue 1',
    country: 'France',
    season: '2025–26',
    providerCompetitionId: 'fra.1',
  },
]

export function getCompetition(competitionId) {
  return (
    COMPETITIONS.find((competition) => competition.id === competitionId) ||
    COMPETITIONS[0]
  )
}
