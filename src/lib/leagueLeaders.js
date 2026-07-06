function rankEntries(entries, valueKey) {
  return [...entries].sort(
    (left, right) =>
      right[valueKey] - left[valueKey] ||
      left.name.localeCompare(right.name),
  )
}

function getCompletedGames(games) {
  return games.filter(
    (game) => String(game.finished).toLowerCase() === 'true',
  )
}

function buildScorerLeaders(games, squads, teamMap) {
  const playersById = new Map()

  squads.forEach((squad) => {
    squad.players.forEach((player) => {
      playersById.set(String(player.id), player)
    })
  })

  const totals = new Map()
  getCompletedGames(games).forEach((game) => {
    ;(game.scorers || []).forEach((scorer) => {
      const current = totals.get(String(scorer.id)) || {
        id: String(scorer.id),
        name: scorer.name,
        shortName: scorer.shortName,
        headshot: scorer.headshot,
        teamId: String(scorer.teamId),
        goals: 0,
      }
      current.goals += 1
      if (!current.headshot && scorer.headshot) current.headshot = scorer.headshot
      totals.set(current.id, current)
    })
  })

  return rankEntries(
    [...totals.values()].map((entry) => {
      const squadPlayer = playersById.get(entry.id)
      return {
        ...entry,
        headshot: entry.headshot || squadPlayer?.headshot || '',
        name: entry.name || squadPlayer?.playerName || 'Unknown player',
        team: teamMap[entry.teamId] || null,
      }
    }),
    'goals',
  ).slice(0, 3)
}

function buildTeamMetrics(games, teams) {
  const metrics = new Map(
    teams.map((team) => [
      String(team.id),
      {
        id: String(team.id),
        name: team.name_en,
        team,
        cleanSheets: 0,
        formPoints: 0,
        goals: 0,
        recentResults: [],
      },
    ]),
  )

  getCompletedGames(games)
    .sort((left, right) => left.date - right.date)
    .forEach((game) => {
      const home = metrics.get(String(game.home_team_id))
      const away = metrics.get(String(game.away_team_id))
      if (!home || !away) return

      const homeScore = Number(game.home_score) || 0
      const awayScore = Number(game.away_score) || 0
      home.goals += homeScore
      away.goals += awayScore
      if (awayScore === 0) home.cleanSheets += 1
      if (homeScore === 0) away.cleanSheets += 1

      const homeResult = homeScore > awayScore ? 'W' : homeScore === awayScore ? 'D' : 'L'
      const awayResult = awayScore > homeScore ? 'W' : homeScore === awayScore ? 'D' : 'L'
      home.recentResults.push(homeResult)
      away.recentResults.push(awayResult)
    })

  return [...metrics.values()].map((entry) => {
    const recentResults = entry.recentResults.slice(-5)
    return {
      ...entry,
      recentResults,
      formPoints: recentResults.reduce(
        (total, result) => total + (result === 'W' ? 3 : result === 'D' ? 1 : 0),
        0,
      ),
    }
  })
}

export function buildLeagueLeaders(games, squads, teams) {
  const teamMap = Object.fromEntries(
    teams.map((team) => [String(team.id), team]),
  )
  const teamMetrics = buildTeamMetrics(games, teams)

  return {
    scorers: buildScorerLeaders(games, squads, teamMap),
    cleanSheets: rankEntries(teamMetrics, 'cleanSheets').slice(0, 3),
    attacks: rankEntries(teamMetrics, 'goals').slice(0, 3),
    form: rankEntries(teamMetrics, 'formPoints').slice(0, 3),
  }
}
