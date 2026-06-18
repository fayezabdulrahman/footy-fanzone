# Football Fan Zone

A responsive football companion for following major European leagues. The app
retains the established visual system and feature-rich match experience while
using league-specific fixtures, results, tables, clubs, players, and squads.

## Supported competitions

- Premier League
- La Liga
- Bundesliga
- Serie A
- Ligue 1

The current data season is 2025–26. Competition and page state are represented
in bookmarkable routes:

```text
#/premier-league/overview
#/la-liga/results
#/bundesliga/squads
```

## Features

- Persistent competition selector
- League overview and official table
- Full season fixture and results archive
- Live and completed match detail with statistics, lineups, and timelines
- Club squads and projected formations
- Device-local favourite clubs and player watchlists
- Calendar export and browser kickoff reminders
- Spoiler-free browsing
- Match context and league-position implications
- Explainable league-title estimates based on season performance
- Responsive desktop and mobile layouts

## Data

The server normalizes ESPN football feeds into competition-neutral models:

- Scoreboards provide fixtures, results, clubs, badges, venues, and status.
- Standings provide official league tables.
- Team rosters provide current club players.
- Match summaries provide lineups, timelines, and match statistics.

Provider requests are made server-side and cached per competition. Browser
components consume the normalized Football Fan Zone API rather than raw
provider responses.

## Local development

This project requires Node.js 20.19 or newer.

```bash
npm install
npm run dev
```

The Vite development server and preview server are configured for port `5000`.
If macOS AirPlay Receiver occupies that port, disable AirPlay Receiver in
System Settings before starting the app.

Optional betting odds require a server-side key:

```bash
ODDS_API_KEY=your_key_here
```

## Scripts

```bash
npm run dev
npm run lint
npm run build
npm run preview
```

## Privacy

Favourite clubs, reminder settings, spoiler preferences, cached league data,
and player watchlists remain on the user’s device. No account is required.
