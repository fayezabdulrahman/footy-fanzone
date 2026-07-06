import { startTransition, useEffect, useRef, useState } from 'react'
import { Analytics } from '@vercel/analytics/react'
import './App.css'
import FixturesSection from './components/FixturesSection'
import GroupsSection from './components/GroupsSection'
import HeroSection from './components/HeroSection'
import LiveMatchPage from './components/LiveMatchPage'
import LeagueLeadersPanel from './components/LeagueLeadersPanel'
import LoadingState from './components/LoadingState'
import MyTeamPage from './components/MyTeamPage'
import PlayerWatchlistPage from './components/PlayerWatchlistPage'
import PredictorSection from './components/PredictorSection'
import SquadSection from './components/SquadSection'
import SiteNav from './components/SiteNav'
import TeamSnapshotCard from './components/TeamSnapshotCard'
import WhatToWatchPage from './components/WhatToWatchPage'
import { useFootball } from './context/useFootball'
import { buildPredictionRows } from './lib/predictions'
import { buildLeagueLeaders } from './lib/leagueLeaders'
import { buildMatchImplications } from './lib/qualification'
import {
  buildSquadShape,
  fetchJson,
  getPlayerAge,
  getStadiumTimeZone,
  getTeamFormation,
  isMatchInPlay,
  normalizePosition,
  parseMatchDate,
} from './lib/football'

function normalizeGames(games) {
  return games
    .map((game) => ({
      ...game,
      date: game.date
        ? new Date(game.date)
        : parseMatchDate(
            game.local_date,
            getStadiumTimeZone(game.stadium_id),
          ),
    }))
    .filter((game) => game.date && !Number.isNaN(game.date.getTime()))
    .sort((left, right) => left.date - right.date)
}

const DASHBOARD_CACHE_KEY = 'football-fan-zone-dashboard-v3'
const SPOILER_FREE_KEY = 'football-fan-zone-spoiler-free-v1'
const LIGHT_MODE_KEY = 'football-fan-zone-light-mode-v1'

function readSpoilerFreePreference() {
  try {
    return localStorage.getItem(SPOILER_FREE_KEY) === 'true'
  } catch {
    return false
  }
}

function readLightModePreference() {
  try {
    return localStorage.getItem(LIGHT_MODE_KEY) === 'true'
  } catch {
    return false
  }
}

function readCachedDashboard(competitionId) {
  try {
    const cached = JSON.parse(
      localStorage.getItem(`${DASHBOARD_CACHE_KEY}:${competitionId}`),
    )
    if (!cached?.games?.length || !cached?.teams?.length) return null

    return {
      groups: cached.groups || [],
      games: normalizeGames(cached.games),
      squads: cached.squads || [],
      stadiums: cached.stadiums || [],
      standings: cached.standings || [],
      teams: cached.teams || [],
    }
  } catch {
    return null
  }
}

function getFootballApiPath(competitionId, seasonYear) {
  return `/api/football/${competitionId}?season=${seasonYear}`
}

function getStaticFootballPath(competitionId, seasonYear) {
  return `/data/football/${competitionId}-${seasonYear}.json`
}

async function fetchFootballDashboard(competitionId, seasonYear, options) {
  try {
    return await fetchJson(getFootballApiPath(competitionId, seasonYear), options)
  } catch (apiError) {
    try {
      return await fetchJson(getStaticFootballPath(competitionId, seasonYear), options)
    } catch {
      throw apiError
    }
  }
}

function App() {
  const { competition, navigate, page } = useFootball()
  const [initialDashboard] = useState(() =>
      readCachedDashboard(`${competition.id}:${competition.seasonYear}`),
  )
  const [dashboard, setDashboard] = useState(
    initialDashboard || {
      groups: [],
      games: [],
      squads: [],
      stadiums: [],
      standings: [],
      teams: [],
    },
  )
  const [loading, setLoading] = useState(!initialDashboard)
  const [error, setError] = useState('')
  const [dataWarning, setDataWarning] = useState('')
  const [hideSpoilers, setHideSpoilers] = useState(readSpoilerFreePreference)
  const [lightMode, setLightMode] = useState(readLightModePreference)
  const hasDashboardData = useRef(Boolean(initialDashboard))
  const [currentTime, setCurrentTime] = useState(() => Date.now())
  const [selectedMatchId, setSelectedMatchId] = useState('')
  const [selectedCompletedMatchId, setSelectedCompletedMatchId] = useState('')
  const [selectedTeamId, setSelectedTeamId] = useState('')

  useEffect(() => {
    let active = true
    let gamesRefreshTimer
    const cacheKey = `${competition.id}:${competition.seasonYear}`
    const cachedDashboard = readCachedDashboard(cacheKey)

    hasDashboardData.current = Boolean(cachedDashboard)
    queueMicrotask(() => {
      if (!active) return

      setSelectedMatchId('')
      setSelectedCompletedMatchId('')
      setSelectedTeamId('')
      if (cachedDashboard) {
        setDashboard(cachedDashboard)
        setLoading(false)
      } else {
        setDashboard({
          groups: [],
          games: [],
          squads: [],
          stadiums: [],
          standings: [],
          teams: [],
        })
        setLoading(true)
      }
    })

    async function loadDashboard(isInitialLoad = false) {
      try {
        setError('')
        const payload = await fetchFootballDashboard(
          competition.id,
          competition.seasonYear,
          { timeoutMs: 12000 },
        )
        if (!active) return

        const nextDashboard = {
          games: normalizeGames(payload.games || []),
          teams: payload.teams || [],
          stadiums: payload.stadiums || [],
          groups: payload.groups || [],
          squads: payload.squads || [],
          standings: payload.standings || [],
        }
        if (!nextDashboard.games.length || !nextDashboard.teams.length) {
          throw new Error('The league feed returned incomplete data')
        }

        setDashboard(nextDashboard)
        localStorage.setItem(
          `${DASHBOARD_CACHE_KEY}:${competition.id}:${competition.seasonYear}`,
          JSON.stringify({
            ...nextDashboard,
            games: payload.games,
            updatedAt: payload.updatedAt,
          }),
        )
        hasDashboardData.current = true
        setDataWarning('')
      } catch {
        if (!active) return
        if (hasDashboardData.current) {
          setDataWarning(
            'The data providers are responding slowly. Showing the latest available data.',
          )
        } else {
          setError(
            'The live data feed could not be reached right now. Try again in a moment.',
          )
        }
      } finally {
        if (active && isInitialLoad) setLoading(false)
      }
    }

    async function refreshGames(keepPollingOnFailure = false) {
      try {
        const gamesResponse = await fetchFootballDashboard(
          competition.id,
          competition.seasonYear,
          { timeoutMs: 12000 },
        )
        if (!active) return

        const normalizedGames = normalizeGames(gamesResponse.games || [])
        const nextMatch = normalizedGames.find(
          (game) => String(game.finished).toLowerCase() !== 'true',
        )
        const hasLiveMatch = normalizedGames.some(
          (game) => String(game.time_elapsed).toLowerCase() === 'live',
        )

        setDashboard((current) => ({
          ...current,
          games: normalizedGames.length ? normalizedGames : current.games,
          groups: gamesResponse.groups || current.groups,
          squads: gamesResponse.squads || current.squads,
          stadiums: gamesResponse.stadiums || current.stadiums,
          standings: gamesResponse.standings || current.standings,
          teams: gamesResponse.teams || current.teams,
        }))
        localStorage.setItem(
          `${DASHBOARD_CACHE_KEY}:${competition.id}:${competition.seasonYear}`,
          JSON.stringify(gamesResponse),
        )
        setDataWarning('')

        if (nextMatch) {
          setSelectedMatchId((current) => current || nextMatch.id)
          setSelectedTeamId((current) => current || nextMatch.home_team_id)
        }

        if (hasLiveMatch && active) {
          gamesRefreshTimer = window.setTimeout(
            () => refreshGames(true),
            5000,
          )
        }
      } catch {
        if (active) {
          setDataWarning(
            keepPollingOnFailure
              ? 'Live match updates are delayed. Retrying while the match is in play.'
              : 'Match data could not be refreshed. Refresh the page to try again.',
          )

          if (keepPollingOnFailure) {
            gamesRefreshTimer = window.setTimeout(
              () => refreshGames(true),
              5000,
            )
          }
        }
      }
    }

    loadDashboard(true).then(() => {
      if (active) refreshGames()
    })

    return () => {
      active = false
      window.clearTimeout(gamesRefreshTimer)
    }
  }, [competition.id, competition.seasonYear])

  useEffect(() => {
    const clockTimer = window.setInterval(() => {
      setCurrentTime(Date.now())
    }, 30_000)

    return () => window.clearInterval(clockTimer)
  }, [])

  useEffect(() => {
    try {
      localStorage.setItem(SPOILER_FREE_KEY, String(hideSpoilers))
    } catch {
      // Preference persistence is optional when storage is unavailable.
    }
  }, [hideSpoilers])

  useEffect(() => {
    document.documentElement.dataset.theme = lightMode ? 'light' : 'dark'
    try {
      localStorage.setItem(LIGHT_MODE_KEY, String(lightMode))
    } catch {
      // Preference persistence is optional when storage is unavailable.
    }
  }, [lightMode])

  if (loading) {
    return <LoadingState />
  }

  if (error) {
    return <LoadingState error={error} />
  }

  const handleSelectMatch = (fixture) => {
    startTransition(() => {
      setSelectedMatchId(fixture.id)
      setSelectedTeamId(fixture.home_team_id)
    })
  }

  const handleSelectTeam = (teamId) => {
    startTransition(() => {
      setSelectedTeamId(teamId)
    })
  }

  const handleSelectCompletedMatch = (fixture) => {
    startTransition(() => {
      setSelectedCompletedMatchId(fixture.id)
    })
  }

  const handleOpenLatestResult = (fixture) => {
    setSelectedCompletedMatchId(fixture.id)
    navigate('results')
  }

  const handleOpenWatchMatch = (fixture) => {
    handleSelectMatch(fixture)
    navigate('overview')
  }

  const teamMap = Object.fromEntries(
    dashboard.teams.map((team) => [String(team.id), team]),
  )
  const stadiumMap = Object.fromEntries(
    dashboard.stadiums.map((stadium) => [String(stadium.id), stadium]),
  )
  const confirmedSquadMap = Object.fromEntries(
    dashboard.squads.map((squad) => [String(squad.teamId), squad]),
  )

  const upcomingFixtures = dashboard.games.filter((game) => {
    if (String(game.finished).toLowerCase() === 'true') return false
    return isMatchInPlay(game) || game.date.getTime() > currentTime
  })
  const completedMatches = dashboard.games
    .filter((game) => String(game.finished).toLowerCase() === 'true')
    .sort((left, right) => right.date - left.date)
  const latestCompletedMatch = completedMatches[0] || null
  const completedMatchIds = new Set(
    dashboard.games
      .filter((game) => String(game.finished).toLowerCase() === 'true')
      .map((game) => String(game.id)),
  )
  const selectedMatch =
    upcomingFixtures.find((game) => game.id === selectedMatchId) ||
    upcomingFixtures[0] ||
    null
  const activeLiveMatch =
    dashboard.games.find(
      (game) =>
        !completedMatchIds.has(String(game.id)) &&
        isMatchInPlay(game),
    ) || null
  const spotlightMatch = activeLiveMatch || selectedMatch || latestCompletedMatch
  const selectedCompletedMatch =
    completedMatches.find((game) => game.id === selectedCompletedMatchId) ||
    completedMatches[0] ||
    null

  const selectedTeam =
    teamMap[String(selectedTeamId)] ||
    teamMap[String(selectedMatch?.home_team_id)] ||
    dashboard.teams[0] ||
    null

  const selectedStadium = selectedMatch
    ? stadiumMap[String(selectedMatch.stadium_id)]
    : null
  const confirmedSquad = selectedTeam
    ? confirmedSquadMap[String(selectedTeam.id)] || null
    : null

  const groupTableRows = dashboard.groups
  const spotlightImplications = buildMatchImplications(
    spotlightMatch,
    groupTableRows,
    dashboard.games,
    teamMap,
  )
  const activeLiveImplications = buildMatchImplications(
    activeLiveMatch,
    groupTableRows,
    dashboard.games,
    teamMap,
  )
  const selectedCompletedImplications = buildMatchImplications(
    selectedCompletedMatch,
    groupTableRows,
    dashboard.games,
    teamMap,
  )

  const predictionRows = buildPredictionRows(
    dashboard.teams,
    groupTableRows,
  ).map((row) => ({
    ...row,
    group: row.team.groups,
  }))
  const championPick = predictionRows[0]
  const leagueLeaders = buildLeagueLeaders(
    dashboard.games,
    dashboard.squads,
    dashboard.teams,
  )
  const totalMatchesPlayed = predictionRows.reduce(
    (sum, item) => sum + item.matchesPlayed,
    0,
  )
  const predictionMode =
    totalMatchesPlayed > 0
      ? 'The model compares league position, points per match, goal difference, scoring rate, and current results.'
      : 'Predictions will appear when league results are available.'
  const predictionProfiles = Object.fromEntries(
    predictionRows.map((row) => [
      row.team.fifa_code,
      { fifaRank: row.fifaRank, qualifierForm: row.qualifierForm },
    ]),
  )

  const teamFormation = getTeamFormation(selectedTeam)
  const confirmedPlayers = confirmedSquad?.players || []
  const squadShape = buildSquadShape(confirmedPlayers, teamFormation)

  const getTeamSnapshot = (teamId, fallbackTeam) => {
    const team = teamMap[String(teamId)] || fallbackTeam
    const squad = team ? confirmedSquadMap[String(team.id)] || null : null
    const players = squad?.players || []
    const formation = getTeamFormation(team)
    const shape = buildSquadShape(players, formation)
    const counts = players.reduce(
      (result, player) => {
        result[normalizePosition(player.position)] += 1
        return result
      },
      { GK: 0, DF: 0, MF: 0, FW: 0 },
    )

    return {
      team,
      confirmedSquad: squad,
      confirmedPlayers: players,
      formation,
      starters: shape.starters,
      positionCounts: counts,
      averageAge: players.length
        ? (
            players.reduce(
              (sum, player) =>
                sum + getPlayerAge(player.dateOfBirth),
              0,
            ) / players.length
          ).toFixed(1)
        : null,
      averageHeight: players.length
        ? Math.round(
            players.reduce((sum, player) => sum + player.heightCm, 0) /
              players.length,
          )
        : null,
      clubsRepresented: new Set(
        players.map((player) => player.club).filter(Boolean),
      ).size,
    }
  }

  const fixtureTeamSnapshots = selectedMatch
    ? [
        getTeamSnapshot(selectedMatch.home_team_id, {
          id: selectedMatch.home_team_id,
          fifa_code: selectedMatch.home_team_code,
          flag: selectedMatch.home_team_flag,
          groups: selectedMatch.group,
          name_en: selectedMatch.home_team_name_en,
        }),
        getTeamSnapshot(selectedMatch.away_team_id, {
          id: selectedMatch.away_team_id,
          fifa_code: selectedMatch.away_team_code,
          flag: selectedMatch.away_team_flag,
          groups: selectedMatch.group,
          name_en: selectedMatch.away_team_name_en,
        }),
      ]
    : []

  if (page === 'live') {
    return (
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <LiveMatchPage
          key={activeLiveMatch?.id || 'live-empty'}
          groups={groupTableRows}
          hideSpoilers={hideSpoilers}
          implications={activeLiveImplications}
          lightMode={lightMode}
          match={activeLiveMatch}
          onBack={() => {
            navigate('overview')
          }}
          onToggleLightMode={setLightMode}
          onToggleSpoilers={setHideSpoilers}
          stadium={stadiumMap[String(activeLiveMatch?.stadium_id)]}
          teamMap={teamMap}
        />
        <Analytics />
      </div>
    )
  }

  if (page === 'watch') {
    return (
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <WhatToWatchPage
          games={dashboard.games}
          groupTableRows={groupTableRows}
          hideSpoilers={hideSpoilers}
          lightMode={lightMode}
          onOpenMatch={handleOpenWatchMatch}
          onToggleLightMode={setLightMode}
          onToggleSpoilers={setHideSpoilers}
          predictionProfiles={predictionProfiles}
          stadiumMap={stadiumMap}
          teamMap={teamMap}
        />
        <Analytics />
      </div>
    )
  }

  if (page === 'results') {
    return (
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <LiveMatchPage
          activePage="results"
          groups={groupTableRows}
          historical
          hideSpoilers={hideSpoilers}
          implications={selectedCompletedImplications}
          key={selectedCompletedMatch?.id || 'results-empty'}
          lightMode={lightMode}
          match={selectedCompletedMatch}
          matchOptions={completedMatches}
          onBack={() => {
            navigate('overview')
          }}
          onSelectMatch={handleSelectCompletedMatch}
          onToggleLightMode={setLightMode}
          onToggleSpoilers={setHideSpoilers}
          stadium={stadiumMap[String(selectedCompletedMatch?.stadium_id)]}
          teamMap={teamMap}
        />
        <Analytics />
      </div>
    )
  }

  if (page === 'my-team') {
    return (
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <MyTeamPage
          games={dashboard.games}
          hideSpoilers={hideSpoilers}
          lightMode={lightMode}
          onToggleLightMode={setLightMode}
          onToggleSpoilers={setHideSpoilers}
          stadiumMap={stadiumMap}
          teams={dashboard.teams}
        />
        <Analytics />
      </div>
    )
  }

  if (page === 'players') {
    return (
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <PlayerWatchlistPage
          games={dashboard.games}
          hideSpoilers={hideSpoilers}
          lightMode={lightMode}
          onToggleLightMode={setLightMode}
          onToggleSpoilers={setHideSpoilers}
          squads={dashboard.squads}
          teams={dashboard.teams}
        />
        <Analytics />
      </div>
    )
  }

  if (page === 'predictions' || page === 'squads') {
    return (
      <div className="page-shell">
        <div className="ambient ambient-left" />
        <div className="ambient ambient-right" />
        <main className="detail-page">
          <SiteNav
            activePage={page}
            hideSpoilers={hideSpoilers}
            lightMode={lightMode}
            onToggleLightMode={setLightMode}
            onToggleSpoilers={setHideSpoilers}
          />
          <header className="detail-page-header">
            <div>
              <p className="eyebrow">
                {competition.name} · {competition.season}
              </p>
              <h1>
                {page === 'predictions'
                  ? 'League Prediction'
                  : 'Club Squads'}
              </h1>
            </div>
          </header>

          {page === 'predictions' ? (
            <PredictorSection
              championPick={championPick}
              predictionMode={predictionMode}
              predictionRows={predictionRows}
            />
          ) : (
            <SquadSection
              confirmedSquad={confirmedSquad}
              dashboardTeams={dashboard.teams}
              onSelectTeam={handleSelectTeam}
              selectedTeam={selectedTeam}
              squadShape={squadShape}
              teamFormation={teamFormation}
            />
          )}
        </main>
        <Analytics />
      </div>
    )
  }

  return (
    <div className="page-shell">
      <div className="ambient ambient-left" />
      <div className="ambient ambient-right" />

      <HeroSection
        latestCompletedMatch={latestCompletedMatch}
        latestCompletedStadium={
          stadiumMap[String(latestCompletedMatch?.stadium_id)]
        }
        hideSpoilers={hideSpoilers}
        lightMode={lightMode}
        onOpenLatestResult={handleOpenLatestResult}
        onToggleLightMode={setLightMode}
        onToggleSpoilers={setHideSpoilers}
        spotlightImplications={spotlightImplications}
        spotlightMatch={spotlightMatch}
        spotlightStadium={stadiumMap[String(spotlightMatch?.stadium_id)]}
        teamMap={teamMap}
      />

      <main className="dashboard">
        {dataWarning && <p className="data-warning">{dataWarning}</p>}
        <section className="feature-grid">
          <FixturesSection
            hideSpoilers={hideSpoilers}
            upcomingFixtures={upcomingFixtures}
            selectedMatch={selectedMatch}
            selectedStadium={selectedStadium}
            stadiumMap={stadiumMap}
            teamMap={teamMap}
            onSelectMatch={handleSelectMatch}
          />
          <TeamSnapshotCard
            selectedMatch={selectedMatch}
            teamSnapshots={fixtureTeamSnapshots}
          />
        </section>

        <LeagueLeadersPanel leaders={leagueLeaders} />

        <GroupsSection
          games={dashboard.games}
          groupTableRows={groupTableRows}
          onSelectTeam={handleSelectTeam}
        />
      </main>
      <Analytics />
    </div>
  )
}

export default App
