import { proxyJson } from '../../server/proxy.js'

export default async function handler(req, res) {
  if (!req.query.league) {
    res.status(400).json({ error: 'A league is required.' })
    return
  }

  const query = new URLSearchParams()

  if (req.query.dates) query.set('dates', req.query.dates)

  await proxyJson({
    cacheSeconds: 2,
    req,
    res,
    staleIfErrorSeconds: 30,
    staleWhileRevalidateSeconds: 0,
    targetUrl: `https://site.api.espn.com/apis/site/v2/sports/soccer/${req.query.league}/scoreboard?${query}`,
    timeoutMs: 10000,
  })
}
