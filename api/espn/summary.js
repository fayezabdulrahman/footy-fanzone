import { proxyJson } from '../../server/proxy.js'

export default async function handler(req, res) {
  if (!req.query.event || !req.query.league) {
    res.status(400).json({ error: 'An event id and league are required.' })
    return
  }

  const query = new URLSearchParams({ event: req.query.event })

  await proxyJson({
    cacheSeconds: 2,
    req,
    res,
    staleIfErrorSeconds: 30,
    staleWhileRevalidateSeconds: 0,
    targetUrl: `https://site.api.espn.com/apis/site/v2/sports/soccer/${req.query.league}/summary?${query}`,
    timeoutMs: 10000,
  })
}
