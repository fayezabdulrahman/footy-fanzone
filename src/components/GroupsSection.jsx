import { useState } from 'react'
import { useFootball } from '../context/useFootball'
import TeamFormDetails from './TeamFormDetails'

function formatGoalDifference(value) {
  return value > 0 ? `+${value}` : value
}

function getTeamForm(games, teamId) {
  return games
    .filter(
      (game) =>
        String(game.finished).toLowerCase() === 'true' &&
        [game.home_team_id, game.away_team_id].some(
          (id) => String(id) === String(teamId),
        ),
    )
    .sort((left, right) => left.date - right.date)
    .slice(-5)
    .map((match) => {
      const isHomeTeam = String(match.home_team_id) === String(teamId)
      const teamScore = Number(
        isHomeTeam ? match.home_score : match.away_score,
      )
      const opponentScore = Number(
        isHomeTeam ? match.away_score : match.home_score,
      )
      const opponent = isHomeTeam
        ? match.away_team_name_en
        : match.home_team_name_en
      const team = isHomeTeam
        ? match.home_team_name_en
        : match.away_team_name_en
      const result =
        teamScore > opponentScore ? 'W' : teamScore < opponentScore ? 'L' : 'D'
      const date = new Intl.DateTimeFormat(undefined, {
        day: 'numeric',
        month: 'short',
      }).format(match.date)

      return {
        match,
        opponent,
        opponentScore,
        result,
        team,
        teamScore,
        label: `${date}: ${result} vs ${opponent}, ${match.home_team_name_en} ${match.home_score}–${match.away_score} ${match.away_team_name_en}`,
        date,
      }
    })
}

function GroupsSection({ games, groupTableRows, onSelectTeam }) {
  const table = groupTableRows[0]
  const { competition, navigate } = useFootball()
  const [openTeams, setOpenTeams] = useState({})
  const [selectedFormMatches, setSelectedFormMatches] = useState({})

  return (
    <section className="card group-card" id="groups">
      <div className="section-head">
        <div>
          <p className="eyebrow">League table</p>
          <h2>Current standings</h2>
        </div>
        <p className="muted">{competition.season} standings</p>
      </div>

      <article className="league-table">
        <div className="league-table-head" aria-hidden="true">
          <span>Pos</span>
          <span>Club</span>
          <span>P</span>
          <span>W</span>
          <span>D</span>
          <span>L</span>
          <span>GF</span>
          <span>GA</span>
          <span>GD</span>
          <span>Pts</span>
          <span>Form</span>
        </div>

        <div className="league-table-body">
          {table?.teams.map((entry, index) => {
            const pointsPerGame = entry.mp
              ? (entry.pts / entry.mp).toFixed(2)
              : '0.00'
            const teamId = entry.team?.id || entry.team_id
            const form = getTeamForm(games, teamId)
            const selectedFormMatch =
              form.find(
                ({ match }) =>
                  String(match.id) ===
                  String(selectedFormMatches[String(teamId)]),
              )?.match ||
              form.at(-1)?.match ||
              null

            return (
              <details
                className="league-table-row"
                key={entry._id}
                onToggle={(event) => {
                  const open = event.currentTarget.open
                  setOpenTeams((current) => ({
                    ...current,
                    [String(teamId)]: open,
                  }))
                }}
              >
                <summary>
                  <span className="league-position">{index + 1}</span>
                  <span className="team-cell">
                    <img src={entry.team?.flag} alt="" />
                    <strong>{entry.team?.name_en}</strong>
                  </span>
                  <span>{entry.mp}</span>
                  <span>{entry.w}</span>
                  <span>{entry.d}</span>
                  <span>{entry.l}</span>
                  <span>{entry.gf}</span>
                  <span>{entry.ga}</span>
                  <span>{formatGoalDifference(entry.gd)}</span>
                  <strong className="league-points">{entry.pts}</strong>
                  <span
                    className="team-form"
                    aria-label={`Last ${form.length} results for ${entry.team?.name_en}`}
                  >
                    {form.map(
                      ({
                        date,
                        label,
                        match,
                        opponent,
                        opponentScore,
                        result,
                        team,
                        teamScore,
                      }) => (
                        <span className="form-result-wrap" key={match.id}>
                          <button
                            aria-describedby={`form-popover-${match.id}-${teamId}`}
                            aria-label={`${label}. Show match statistics`}
                            className={`form-result form-${result.toLowerCase()}`}
                            onClick={(event) => {
                              event.preventDefault()
                              event.stopPropagation()
                              setSelectedFormMatches((current) => ({
                                ...current,
                                [String(teamId)]: match.id,
                              }))
                              event.currentTarget.closest('details').open = true
                              event.currentTarget.blur()
                            }}
                            type="button"
                          >
                            {result}
                          </button>
                          <span
                            className="form-popover"
                            id={`form-popover-${match.id}-${teamId}`}
                            role="tooltip"
                          >
                            <span>{date}</span>
                            <strong>
                              {team} vs {opponent}
                            </strong>
                            <b>
                              {teamScore} – {opponentScore}
                            </b>
                          </span>
                        </span>
                      ),
                    )}
                  </span>
                </summary>
                <div className="league-row-details">
                  <div className="league-row-overview">
                    <div>
                      <span>Season status</span>
                      <strong>{entry.note || 'League position confirmed'}</strong>
                    </div>
                    <div>
                      <span>Points per game</span>
                      <strong>{pointsPerGame}</strong>
                    </div>
                    <div>
                      <span>Goals per game</span>
                      <strong>
                        {entry.mp ? (entry.gf / entry.mp).toFixed(2) : '0.00'}
                      </strong>
                    </div>
                    <button
                      onClick={() => {
                        onSelectTeam(entry.team?.id || '')
                        navigate('squads')
                      }}
                      type="button"
                    >
                      View club squad
                    </button>
                  </div>
                  <TeamFormDetails
                    active={Boolean(openTeams[String(teamId)])}
                    match={selectedFormMatch}
                    teamId={teamId}
                  />
                </div>
              </details>
            )
          })}
        </div>
      </article>
    </section>
  )
}

export default GroupsSection
