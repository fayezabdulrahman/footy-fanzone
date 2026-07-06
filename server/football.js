const SEASONS = [
  { year: 2026, label: '2026–27' },
  { year: 2025, label: '2025–26' },
  { year: 2024, label: '2024–25' },
]
const DEFAULT_SEASON_YEAR = SEASONS[0].year

const COMPETITIONS = {
  'premier-league': {
    country: 'England',
    espnId: 'eng.1',
    name: 'Premier League',
    season: SEASONS[0].label,
  },
  'la-liga': {
    country: 'Spain',
    espnId: 'esp.1',
    name: 'La Liga',
    season: SEASONS[0].label,
  },
  bundesliga: {
    country: 'Germany',
    espnId: 'ger.1',
    name: 'Bundesliga',
    season: SEASONS[0].label,
  },
  'serie-a': {
    country: 'Italy',
    espnId: 'ita.1',
    name: 'Serie A',
    season: SEASONS[0].label,
  },
  'ligue-1': {
    country: 'France',
    espnId: 'fra.1',
    name: 'Ligue 1',
    season: SEASONS[0].label,
  },
}

const CACHE_TTL_MS = 15 * 60 * 1000
const cache = new Map()
const pending = new Map()

function getSeasonConfig(seasonYear) {
  return (
    SEASONS.find((season) => season.year === Number(seasonYear)) ||
    SEASONS[0]
  )
}

function getScoreboardDateRange(seasonYear) {
  return `${seasonYear}0701-${Number(seasonYear) + 1}0630`
}

function getStat(entry, name) {
  return Number(entry.stats?.find((stat) => stat.name === name)?.value || 0)
}

function normalizePosition(position) {
  const value = position?.abbreviation
  if (value === 'G') return 'GK'
  if (value === 'D') return 'DF'
  if (value === 'M') return 'MF'
  if (value === 'F') return 'FW'
  return 'MF'
}

function normalizeTeam(entry, competitionId) {
  const team = entry.team
  return {
    id: team.id,
    _id: team.id,
    competitionId,
    fifa_code: team.abbreviation,
    flag: team.logos?.[0]?.href || '',
    groups: 'League',
    name_en: team.displayName,
  }
}

function normalizeStanding(entry, teamMap) {
  const teamId = String(entry.team.id)
  return {
    _id: `league-${teamId}`,
    team_id: teamId,
    team: teamMap[teamId],
    mp: getStat(entry, 'gamesPlayed'),
    w: getStat(entry, 'wins'),
    d: getStat(entry, 'ties'),
    l: getStat(entry, 'losses'),
    gf: getStat(entry, 'pointsFor'),
    ga: getStat(entry, 'pointsAgainst'),
    gd: getStat(entry, 'pointDifferential'),
    pts: getStat(entry, 'points'),
    note: entry.note?.description || '',
  }
}

function getCompetitor(event, homeAway) {
  return event.competitions?.[0]?.competitors?.find(
    (competitor) => competitor.homeAway === homeAway,
  )
}

function normalizeGame(event, competition, matchday) {
  const contest = event.competitions?.[0] || {}
  const home = getCompetitor(event, 'home')
  const away = getCompetitor(event, 'away')
  const venue = contest.venue || {}
  const status = event.status?.type || {}

  return {
    id: event.id,
    espn_event_id: event.id,
    providerCompetitionId: competition.espnId,
    competitionName: competition.name,
    date: event.date,
    local_date: event.date,
    home_team_id: home?.team?.id || '',
    away_team_id: away?.team?.id || '',
    home_score: home?.score || '0',
    away_score: away?.score || '0',
    home_team_code: home?.team?.abbreviation || '',
    away_team_code: away?.team?.abbreviation || '',
    home_team_flag: home?.team?.logo || '',
    away_team_flag: away?.team?.logo || '',
    home_team_name_en: home?.team?.displayName || '',
    away_team_name_en: away?.team?.displayName || '',
    stadium_id: venue.id || '',
    stadium_name: venue.fullName || '',
    stadium_city: venue.address?.city || '',
    group: 'League',
    matchday: String(matchday || ''),
    type: 'league',
    finished: status.completed ? 'TRUE' : 'FALSE',
    time_elapsed:
      status.state === 'in' ? 'live' : status.completed ? 'finished' : 'notstarted',
    statusDetail: status.detail || status.description || '',
    scorers: (contest.details || [])
      .filter(
        (detail) =>
          detail.scoringPlay &&
          !detail.ownGoal &&
          detail.athletesInvolved?.[0],
      )
      .map((detail) => {
        const athlete = detail.athletesInvolved[0]
        return {
          id: String(athlete.id),
          name: athlete.displayName || athlete.fullName || athlete.shortName,
          shortName: athlete.shortName || athlete.displayName,
          headshot: athlete.headshot || '',
          teamId: String(detail.team?.id || athlete.team?.id || ''),
        }
      }),
  }
}

function normalizeGames(events, competition) {
  const appearances = new Map()

  return [...events]
    .sort((left, right) => new Date(left.date) - new Date(right.date))
    .map((event) => {
      const homeId = getCompetitor(event, 'home')?.team?.id || ''
      const awayId = getCompetitor(event, 'away')?.team?.id || ''
      const matchday =
        Math.max(appearances.get(homeId) || 0, appearances.get(awayId) || 0) + 1
      appearances.set(homeId, (appearances.get(homeId) || 0) + 1)
      appearances.set(awayId, (appearances.get(awayId) || 0) + 1)
      return normalizeGame(event, competition, matchday)
    })
}

function normalizeStadiums(events) {
  const stadiums = new Map()

  events.forEach((event) => {
    const venue = event.competitions?.[0]?.venue
    if (!venue?.id || stadiums.has(String(venue.id))) return

    stadiums.set(String(venue.id), {
      id: venue.id,
      _id: venue.id,
      fifa_name: venue.fullName,
      name_en: venue.fullName,
      city_en: venue.address?.city || '',
      country_en: venue.address?.country || '',
      capacity: venue.capacity || null,
      region: venue.address?.city || '',
    })
  })

  return [...stadiums.values()]
}

function normalizeSquad(team, roster) {
  return {
    fifaCode: team.fifa_code,
    teamId: String(team.id),
    teamName: team.name_en,
    coach: roster.coach?.displayName || '',
    players: (roster.athletes || []).map((athlete, index) => ({
      id: String(athlete.id),
      number: Number(athlete.jersey) || index + 1,
      playerName: athlete.displayName,
      shirtName: athlete.shortName || athlete.displayName,
      firstNames: athlete.firstName || '',
      lastNames: athlete.lastName || '',
      position: normalizePosition(athlete.position),
      dateOfBirth: athlete.dateOfBirth || '',
      heightCm: athlete.height ? Math.round(athlete.height * 2.54) : 0,
      club: team.name_en,
      nationality: athlete.citizenship || '',
      headshot: athlete.headshot?.href || '',
    })),
  }
}

async function fetchJson(url) {
  const controller = new AbortController()
  const timeout = setTimeout(() => controller.abort(), 15000)

  try {
    const response = await fetch(url, {
      headers: {
        Accept: 'application/json',
        'User-Agent': 'football-fan-zone/1.0',
      },
      signal: controller.signal,
    })
    if (!response.ok) throw new Error(`ESPN returned ${response.status}`)
    return response.json()
  } finally {
    clearTimeout(timeout)
  }
}

async function fetchCompetitionData(competitionId, seasonYear = DEFAULT_SEASON_YEAR) {
  const competition = COMPETITIONS[competitionId]
  if (!competition) throw new Error(`Unsupported competition: ${competitionId}`)
  const season = getSeasonConfig(seasonYear)

  const scoreboardUrl =
    `https://site.api.espn.com/apis/site/v2/sports/soccer/${competition.espnId}` +
    `/scoreboard?dates=${getScoreboardDateRange(season.year)}&limit=500`
  const standingsUrl =
    `https://site.api.espn.com/apis/v2/sports/soccer/${competition.espnId}` +
    `/standings?season=${season.year}&region=us&lang=en&contentorigin=espn&type=0&level=0&sort=rank%3Aasc`

  const [scoreboard, standingsPayload] = await Promise.all([
    fetchJson(scoreboardUrl),
    fetchJson(standingsUrl),
  ])
  const entries = standingsPayload.children?.[0]?.standings?.entries || []
  const teams = entries.map((entry) => normalizeTeam(entry, competitionId))
  const teamMap = Object.fromEntries(teams.map((team) => [String(team.id), team]))
  const standings = entries.map((entry) => normalizeStanding(entry, teamMap))
  const events = scoreboard.events || []
  const rosterResults = await Promise.allSettled(
    teams.map((team) =>
      fetchJson(
        `https://site.api.espn.com/apis/site/v2/sports/soccer/${competition.espnId}/teams/${team.id}/roster`,
      ),
    ),
  )
  const squads = rosterResults.flatMap((result, index) =>
    result.status === 'fulfilled'
      ? [normalizeSquad(teams[index], result.value)]
      : [],
  )

  return {
    competition: {
      id: competitionId,
      ...competition,
      season: season.label,
      seasonYear: season.year,
    },
    games: normalizeGames(events, competition),
    groups: [
      {
        _id: 'league',
        name: 'League',
        teams: standings,
      },
    ],
    squads,
    stadiums: normalizeStadiums(events),
    standings,
    teams,
    updatedAt: new Date().toISOString(),
  }
}

export function getCompetitionConfig(competitionId) {
  return COMPETITIONS[competitionId] || null
}

export function getSeasonOptions() {
  return SEASONS
}

export async function getFootballCompetition(
  competitionId,
  seasonYear = DEFAULT_SEASON_YEAR,
) {
  const season = getSeasonConfig(seasonYear)
  const cacheKey = `${competitionId}:${season.year}`
  const cached = cache.get(cacheKey)
  if (cached && Date.now() < cached.expiresAt) return cached.payload

  if (!pending.has(cacheKey)) {
    pending.set(
      cacheKey,
      fetchCompetitionData(competitionId, season.year)
        .then((payload) => {
          cache.set(cacheKey, {
            expiresAt: Date.now() + CACHE_TTL_MS,
            payload,
          })
          return payload
        })
        .finally(() => pending.delete(cacheKey)),
    )
  }

  try {
    return await pending.get(cacheKey)
  } catch (error) {
    if (cached?.payload) return cached.payload
    throw error
  }
}
