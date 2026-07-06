import { useEffect, useState } from 'react'

const ESPN_BASE = '/api/espn'
const FORM_STATS = [
  { name: 'possessionPct', label: 'Possession', suffix: '%' },
  { name: 'totalShots', label: 'Shots' },
  { name: 'shotsOnTarget', label: 'On target' },
  { name: 'wonCorners', label: 'Corners' },
]

function getTeamStats(team) {
  return Object.fromEntries(
    (team?.statistics || []).map((stat) => [stat.name, stat.displayValue]),
  )
}

function formatStat(value, definition) {
  if (value == null) return '–'
  if (definition.suffix) return `${Math.round(Number(value))}${definition.suffix}`
  return value
}

function formatMatchDate(date) {
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

function TeamFormDetails({ active: isActive, match, teamId }) {
  const [summaryState, setSummaryState] = useState({
    matchId: '',
    summary: null,
    unavailable: false,
  })

  useEffect(() => {
    if (!isActive || !match?.espn_event_id) return undefined

    let requestActive = true

    fetch(
      `${ESPN_BASE}/summary?league=${match.providerCompetitionId}&event=${match.espn_event_id}`,
    )
      .then((response) => {
        if (!response.ok) throw new Error('Summary unavailable')
        return response.json()
      })
      .then((payload) => {
        if (requestActive) {
          setSummaryState({
            matchId: match.id,
            summary: payload,
            unavailable: false,
          })
        }
      })
      .catch(() => {
        if (requestActive) {
          setSummaryState({
            matchId: match.id,
            summary: null,
            unavailable: true,
          })
        }
      })

    return () => {
      requestActive = false
    }
  }, [isActive, match])

  if (!isActive) return null

  if (!match) {
    return (
      <p className="team-form-empty">
        No completed league matches are available for this club yet.
      </p>
    )
  }

  const isCurrentSummary = String(summaryState.matchId) === String(match.id)
  const summary = isCurrentSummary ? summaryState.summary : null
  const unavailable =
    !match.espn_event_id || (isCurrentSummary && summaryState.unavailable)
  const isHomeTeam = String(match.home_team_id) === String(teamId)
  const homeStats = getTeamStats(
    summary?.boxscore?.teams?.find((team) => team.homeAway === 'home'),
  )
  const awayStats = getTeamStats(
    summary?.boxscore?.teams?.find((team) => team.homeAway === 'away'),
  )

  return (
    <div className="team-form-details">
      <div className="team-form-scoreline">
        <div>
          <img src={match.home_team_flag} alt="" />
          <strong>{match.home_team_name_en}</strong>
        </div>
        <p>
          <strong>
            {match.home_score} – {match.away_score}
          </strong>
          <span>Full-time · {formatMatchDate(match.date)}</span>
        </p>
        <div>
          <img src={match.away_team_flag} alt="" />
          <strong>{match.away_team_name_en}</strong>
        </div>
      </div>

      {summary?.boxscore?.teams?.length ? (
        <div
          className="team-form-stats"
          aria-label={`Match statistics for ${match.home_team_name_en} against ${match.away_team_name_en}`}
        >
          {FORM_STATS.map((stat) => (
            <div key={stat.name}>
              <strong className={isHomeTeam ? 'selected-team-stat' : undefined}>
                {formatStat(homeStats[stat.name], stat)}
              </strong>
              <span>{stat.label}</span>
              <strong className={!isHomeTeam ? 'selected-team-stat' : undefined}>
                {formatStat(awayStats[stat.name], stat)}
              </strong>
            </div>
          ))}
        </div>
      ) : (
        <p className="team-form-loading">
          {unavailable
            ? 'Detailed statistics are unavailable for this match.'
            : 'Loading match statistics…'}
        </p>
      )}
    </div>
  )
}

export default TeamFormDetails
