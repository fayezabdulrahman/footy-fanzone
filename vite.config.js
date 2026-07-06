import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import {
  getCompetitionConfig,
  getFootballCompetition,
} from './server/football.js'
import { getMatchOdds, getOddsForWindow } from './server/odds.js'

function localFootballApi() {
  return {
    name: 'local-football-api',
    configureServer(server) {
      server.middlewares.use('/api/football', async (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed.' }))
          return
        }

        const competitionId = req.url
          ?.split('?')[0]
          .split('/')
          .filter(Boolean)[0]
        const requestUrl = new URL(req.url || '/', 'http://localhost')
        const seasonYear = Number(requestUrl.searchParams.get('season'))
        if (!getCompetitionConfig(competitionId)) {
          res.statusCode = 404
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Competition not found.' }))
          return
        }

        try {
          const payload = await getFootballCompetition(competitionId, seasonYear)
          res.statusCode = 200
          res.setHeader('Cache-Control', 'no-store')
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(payload))
        } catch (error) {
          console.error('Local football request failed', error)
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: 'League data is temporarily unavailable.',
            }),
          )
        }
      })
    },
  }
}

function localOddsApi() {
  return {
    name: 'local-odds-api',
    configureServer(server) {
      server.middlewares.use('/api/odds/match', async (req, res) => {
        if (req.method !== 'GET') {
          res.statusCode = 405
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Method not allowed.' }))
          return
        }

        const requestUrl = new URL(req.url || '/', 'http://localhost')
        const home = requestUrl.searchParams.get('home')
        const away = requestUrl.searchParams.get('away')
        const league = requestUrl.searchParams.get('league')

        if (!home || !away || !league) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: 'Home, away, and league are required.',
            }),
          )
          return
        }

        try {
          const payload = await getMatchOdds({
            away,
            commenceTime: requestUrl.searchParams.get('commenceTime'),
            home,
            isLive: requestUrl.searchParams.get('live') === 'true',
            league,
          })
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              ...payload,
              snapshotPhase:
                requestUrl.searchParams.get('phase') || 'prematch',
            }),
          )
        } catch (error) {
          console.error('Local odds request failed', error)
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(
            JSON.stringify({
              error: 'The odds provider is temporarily unavailable.',
              odds: null,
            }),
          )
        }
      })
    },
  }
}

function localOddsDayApi() {
  return {
    name: 'local-odds-day-api',
    configureServer(server) {
      server.middlewares.use('/api/odds/day', async (req, res) => {
        const requestUrl = new URL(req.url || '/', 'http://localhost')
        const from = requestUrl.searchParams.get('from')
        const league = requestUrl.searchParams.get('league')
        const to = requestUrl.searchParams.get('to')

        if (!from || !to || !league) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'A valid odds window is required.' }))
          return
        }

        try {
          const payload = await getOddsForWindow({ from, league, to })
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(payload))
        } catch (error) {
          console.error('Local matchday odds request failed', error)
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ events: [] }))
        }
      })
    },
  }
}

function localEspnApi() {
  return {
    name: 'local-espn-api',
    configureServer(server) {
      server.middlewares.use('/api/espn', async (req, res) => {
        const requestUrl = new URL(req.url || '/', 'http://localhost')
        const resource = requestUrl.pathname.split('/').filter(Boolean)[0]
        const league = requestUrl.searchParams.get('league')

        if (!league || !['scoreboard', 'summary'].includes(resource)) {
          res.statusCode = 400
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'A valid league and resource are required.' }))
          return
        }

        const query = new URLSearchParams()
        if (resource === 'scoreboard' && requestUrl.searchParams.get('dates')) {
          query.set('dates', requestUrl.searchParams.get('dates'))
        }
        if (resource === 'summary' && requestUrl.searchParams.get('event')) {
          query.set('event', requestUrl.searchParams.get('event'))
        }

        try {
          const response = await fetch(
            `https://site.api.espn.com/apis/site/v2/sports/soccer/${league}/${resource}?${query}`,
            { headers: { Accept: 'application/json' } },
          )
          if (!response.ok) throw new Error(`ESPN returned ${response.status}`)
          res.statusCode = 200
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify(await response.json()))
        } catch (error) {
          console.error('Local ESPN request failed', error)
          res.statusCode = 502
          res.setHeader('Content-Type', 'application/json')
          res.end(JSON.stringify({ error: 'Match details are temporarily unavailable.' }))
        }
      })
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, '.', '')
  globalThis.process.env.ODDS_API_KEY ||= env.ODDS_API_KEY

  return {
    plugins: [
      react(),
      localFootballApi(),
      localEspnApi(),
      localOddsApi(),
      localOddsDayApi(),
    ],
    server: {
      port: 5001,
      strictPort: true,
      proxy: {
        '/api/sportsdb': {
          target: 'https://www.thesportsdb.com/api/v1/json/123',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/sportsdb/, ''),
        },
      },
    },
    preview: {
      port: 5001,
      strictPort: true,
    },
  }
})
