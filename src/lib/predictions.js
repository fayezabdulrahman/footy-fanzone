import { numberValue } from './football'

const BASE_FIELD_RATING = 1500

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value))
}

function buildStatsMap(groupTableRows) {
  return Object.fromEntries(
    groupTableRows.flatMap((group) =>
      group.teams.map((entry) => [String(entry.team_id), entry]),
    ),
  )
}

function getLiveFormScore(stats) {
  const matchesPlayed = numberValue(stats?.mp)

  if (matchesPlayed === 0) {
    return {
      matchesPlayed: 0,
      liveFormScore: 0.5,
    }
  }

  const pointsPerMatch = numberValue(stats.pts) / Math.max(matchesPlayed, 1)
  const goalDiffPerMatch = numberValue(stats.gd) / Math.max(matchesPlayed, 1)
  const goalsForPerMatch = numberValue(stats.gf) / Math.max(matchesPlayed, 1)
  const cleanSheetRate =
    (numberValue(stats.ga) === 0 ? matchesPlayed : Math.max(0, matchesPlayed - 1)) /
    Math.max(matchesPlayed, 1)

  const liveFormScore = clamp(
    pointsPerMatch / 3 * 0.52 +
      ((goalDiffPerMatch + 2) / 4) * 0.24 +
      Math.min(goalsForPerMatch / 3, 1) * 0.14 +
      cleanSheetRate * 0.1,
    0,
    1,
  )

  return {
    matchesPlayed,
    liveFormScore,
  }
}

function getStrengthRating({ liveFormScore, positionScore, stats }) {
  const matchesPlayed = numberValue(stats?.mp)
  const pointsPerMatch = numberValue(stats?.pts) / Math.max(matchesPlayed, 1)
  const goalDiffPerMatch = numberValue(stats?.gd) / Math.max(matchesPlayed, 1)
  const attackPerMatch = numberValue(stats?.gf) / Math.max(matchesPlayed, 1)
  const performanceScore = clamp(
    pointsPerMatch / 3 * 0.55 +
      ((goalDiffPerMatch + 2) / 4) * 0.25 +
      Math.min(attackPerMatch / 3, 1) * 0.2,
    0,
    1,
  )
  const blendedScore =
    performanceScore * 0.58 + positionScore * 0.27 + liveFormScore * 0.15

  return {
    performanceScore,
    blendedScore,
    rating: BASE_FIELD_RATING + blendedScore * 420,
  }
}

export function buildPredictionRows(teams, groupTableRows) {
  const statsMap = buildStatsMap(groupTableRows)
  const tableSize = Math.max(teams.length, 1)

  const rows = teams.map((team) => {
    const stats = statsMap[String(team.id)] || null
    const { matchesPlayed, liveFormScore } = getLiveFormScore(stats)
    const tablePosition =
      groupTableRows[0]?.teams.findIndex(
        (entry) => String(entry.team_id) === String(team.id),
      ) + 1 || tableSize
    const positionScore = (tableSize - tablePosition + 1) / tableSize
    const strength = getStrengthRating({
      liveFormScore,
      positionScore,
      stats,
    })

    return {
      team,
      fifaRank: tablePosition,
      qualifierForm: Math.round(strength.performanceScore * 100),
      matchesPlayed,
      liveFormScore,
      strengthRating: strength.rating,
      blendedScore: strength.blendedScore,
    }
  })

  const probabilityPool = rows.reduce(
    (sum, row) => sum + Math.exp((row.strengthRating - BASE_FIELD_RATING) / 70),
    0,
  )

  return rows
    .map((row) => ({
      ...row,
      titleProbability:
        Math.exp((row.strengthRating - BASE_FIELD_RATING) / 70) / probabilityPool,
    }))
    .sort((left, right) => right.titleProbability - left.titleProbability)
}
