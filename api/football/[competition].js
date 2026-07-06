import {
  getCompetitionConfig,
  getFootballCompetition,
} from '../../server/football.js'

export default async function handler(req, res) {
  const competitionId = req.query.competition
  const seasonYear = Number(req.query.season)
  if (!getCompetitionConfig(competitionId)) {
    res.status(404).json({ error: 'Competition not found.' })
    return
  }

  try {
    const payload = await getFootballCompetition(competitionId, seasonYear)
    const hasLiveMatch = payload.games.some(
      (game) => String(game.time_elapsed).toLowerCase() === 'live',
    )
    res.setHeader(
      'Cache-Control',
      hasLiveMatch
        ? 'public, s-maxage=5, stale-if-error=30'
        : 'public, s-maxage=900, stale-while-revalidate=3600, stale-if-error=86400',
    )
    res.status(200).json(payload)
  } catch (error) {
    console.error('Football competition request failed', {
      competitionId,
      message: error?.message,
    })
    res.status(502).json({ error: 'League data is temporarily unavailable.' })
  }
}
