# Football Platform Roadmap: Top 10 Feature Specifications

This document defines the top 10 football-specific features to evolve the current World Cup-focused fan site into a reusable football companion platform for leagues and competitions such as the Premier League, La Liga, Bundesliga, Serie A, Ligue 1, UEFA Champions League, Europa League, MLS, and future international tournaments.

The goal is not to build a generic sports website. The product should feel like a dedicated football companion: fixtures, tables, form, players, squads, transfers, predictions, storylines, and match context.

---

## Product Direction

### Long-term vision

Build a multi-competition football platform where users can:

- follow leagues, clubs, national teams, and players
- understand what each match means
- see upcoming fixtures, results, standings, and form
- compare players and teams
- track transfers, injuries, suspensions, and lineups
- receive personalised football insights
- interact through predictions, ratings, share cards, and fan features

### Suggested core navigation

```txt
Home / Today
Competitions
Teams
Players
Matches
Transfers
Predictions
News / Briefings
Profile / Favourites
```

### Suggested route structure

```txt
/
/today
/competitions
/competitions/:competitionSlug
/competitions/:competitionSlug/table
/competitions/:competitionSlug/fixtures
/competitions/:competitionSlug/stats
/teams/:teamSlug
/players/:playerSlug
/matches/:matchSlug
/transfers
/compare/players
/lineup-builder
/storylines
```

---

# 1. Personalised Football Dashboard

## Summary

A personalised homepage that shows the user the most relevant football content based on their favourite teams, leagues, players, and competitions.

This should become the main landing experience after the World Cup. Instead of only showing general fixtures, the dashboard should answer:

> What is happening in football today that matters to me?

## Inspiration

- FotMob personalised feeds
- OneFootball team/player following
- LiveScore / Flashscore match centre layouts

## User value

Users do not want to manually filter through every league every day. They want a page that prioritises:

- their favourite teams
- live matches
- upcoming matches
- relevant league table changes
- important injuries or suspensions
- major transfers
- key storylines

## MVP scope

Allow users to favourite:

- teams
- leagues/competitions
- players

Then build a dashboard with these sections:

1. Live now
2. My teams today
3. Upcoming fixtures
4. Latest results
5. Table impact
6. Player updates
7. Transfer updates
8. Recommended matches to watch

## Suggested components

```txt
PersonalisedDashboard
FavouriteTeamCard
TodayMatchStrip
LiveMatchCard
UpcomingFixtureCard
TeamFormMiniCard
PlayerUpdateCard
TransferUpdateCard
RecommendedMatchCard
```

## Data needed

- User favourite teams
- User favourite leagues
- User favourite players
- Fixtures by date
- Match status and scores
- Team standings
- Player updates
- Transfers/news, if available

## Acceptance criteria

- User can select and persist favourite teams/leagues/players.
- Dashboard changes based on favourites.
- Live matches are clearly marked.
- Favourite team matches appear above unrelated matches.
- Empty state encourages users to choose favourite teams/leagues.
- Works for both international competitions and domestic leagues.

## Stretch ideas

- Local storage first, account sync later.
- Daily AI-generated briefing.
- Push/email notifications.
- “Why this match matters” card attached to relevant fixtures.

---

# 2. Form Table + Home/Away Form

## Summary

A form-focused table that shows how clubs are performing recently, not just their overall league position.

Traditional league tables are useful, but football fans often ask:

- Who is in form?
- Who is struggling?
- Who is strong at home?
- Who is poor away?
- Who has improved recently?

## Inspiration

- Flashscore form views
- SofaScore team form indicators
- Football statistics sites that show recent match sequences

## User value

A team in 12th may be the best team in the league over the last five games. A team in 3rd may be collapsing. Form tables help fans understand momentum.

## MVP scope

Add a form table for each league/competition with filters:

- last 5 matches
- last 10 matches
- home only
- away only
- all matches

Display:

- position
- team
- played
- wins
- draws
- losses
- goals for
- goals against
- goal difference
- points
- form icons/results

## Suggested components

```txt
FormTable
FormFilterTabs
TeamFormRow
FormBadge
HomeAwayToggle
RecentResultsStrip
```

## Data needed

- Match results
- Team IDs
- Competition IDs
- Home/away indicator
- Match dates
- Goals scored/conceded

## Acceptance criteria

- User can switch between overall, home, and away form.
- User can switch between last 5 and last 10 matches.
- Rows are sorted by points, then goal difference, then goals scored.
- Form icons clearly show W/D/L.
- Clicking a team opens the team page.

## Stretch ideas

- Filter form since a specific date.
- Filter form since a manager change.
- Filter form against top-half or bottom-half teams.
- Show “hot/cold” badges.

---

# 3. Match Preview with H2H + Recent Form

## Summary

A rich pre-match page that gives users context before kickoff.

Every fixture should have a dedicated preview page that explains:

- who is playing
- current form
- head-to-head record
- table position
- recent results
- key players
- injuries/suspensions
- predicted lineups
- what the match means

## Inspiration

- Flashscore match previews
- 365Scores match insights
- SofaScore match details
- WhoScored previews

## User value

Fans want to understand the story before a match, not just see the kickoff time.

## MVP scope

For each match page, include:

1. Match header
2. Kickoff time and venue
3. Competition and round
4. Team form comparison
5. Head-to-head record
6. League table context
7. Top scorers for each team
8. Match importance rating
9. “What this match means” explanation

## Suggested components

```txt
MatchPreviewPage
MatchHeader
TeamVsTeamBlock
KickoffInfoCard
HeadToHeadCard
RecentFormComparison
TableContextCard
KeyPlayersCard
MatchImportanceMeter
MatchMeaningCard
```

## Data needed

- Fixture metadata
- Team records
- Team recent matches
- Historical H2H results
- League table
- Player stats
- Venue data

## Acceptance criteria

- Each fixture links to a preview page before kickoff.
- H2H section shows recent meetings.
- Form comparison is easy to read visually.
- Page works even when some data is missing.
- Page turns into a live/post-match page once the match starts or ends.

## Stretch ideas

- Predicted lineups.
- Tactical key battle.
- Fan poll: “Who wins?”
- Shareable preview card.

---

# 4. Player Comparison Tool

## Summary

A tool that lets users compare two players side by side across football-specific metrics.

Example comparisons:

- Bukayo Saka vs Mohamed Salah
- Erling Haaland vs Kylian Mbappé
- Jude Bellingham vs Jamal Musiala
- Declan Rice vs Rodri

## Inspiration

- FBref player comparison/scouting reports
- SofaScore player profiles
- WhoScored player statistics

## User value

Player debates are central to football culture. A comparison tool creates engagement, shareability, and repeat usage.

## MVP scope

Allow user to select two players and compare:

- age
- nationality
- club
- position
- appearances
- minutes
- goals
- assists
- goals per 90
- assists per 90
- shots
- pass accuracy
- chances created
- yellow/red cards

Include competition and season filters.

## Suggested components

```txt
PlayerComparePage
PlayerSearchInput
PlayerCompareHeader
StatComparisonRow
ComparisonRadarChart
Per90Toggle
SeasonFilter
CompetitionFilter
ShareComparisonButton
```

## Data needed

- Player profiles
- Player season stats
- Player competition stats
- Team/club details
- Position metadata

## Acceptance criteria

- User can search and select two players.
- Comparison updates immediately.
- Per-90 toggle is available.
- Better value is visually highlighted where appropriate.
- Comparison can be shared as a card/image.

## Stretch ideas

- Compare up to four players.
- Similar players suggestions.
- Percentile rankings by position.
- Age-adjusted comparison.

---

# 5. Transfer Centre

## Summary

A dedicated transfer hub for confirmed deals, rumours, free agents, contract expiries, and squad impact.

When the World Cup ends and domestic football resumes, transfers become one of the biggest sources of football engagement.

## Inspiration

- Transfermarkt
- OneFootball transfer news
- Sky Sports transfer centre style pages

## User value

Fans constantly check transfer updates. A transfer centre gives users a reason to return even when matches are not being played.

## MVP scope

Create a transfer page with:

- confirmed transfers
- rumours
- loans
- free agents
- contract expiring soon
- club filter
- league filter
- position filter
- transfer fee, where available
- transfer status badge

## Suggested components

```txt
TransferCentrePage
TransferList
TransferCard
TransferStatusBadge
ClubTransferSummary
TransferFilters
ContractExpiryTable
FreeAgentsList
```

## Data needed

- Player profile
- From club
- To club
- Transfer type
- Transfer fee
- Date
- Status: rumour, advanced, confirmed, loan, free transfer
- Contract expiry data, if available

## Acceptance criteria

- Transfers can be filtered by club, league, position, and status.
- Confirmed transfers are visually distinct from rumours.
- Clicking a player opens the player page.
- Clicking a club opens the team page.
- Works during and outside transfer windows.

## Stretch ideas

- “What this transfer means” explanation.
- Net spend by club.
- Squad depth before/after transfer.
- Rumour reliability score.
- Transfer timeline per player.

---

# 6. Squad / Lineup Builder

## Summary

An interactive tool that lets users build and share football lineups.

Users should be able to create:

- predicted XI
- best XI
- transfer-window XI
- injury crisis XI
- next season XI
- combined XI
- national team XI

## Inspiration

- FotMob lineup builder
- Social media football lineup graphics
- Fantasy football team selection UI

## User value

Football fans love debating lineups. This feature is highly shareable and can work across clubs, national teams, and fantasy-style content.

## MVP scope

Allow users to:

- choose a team
- choose a formation
- drag players into positions
- add substitutes
- name the lineup
- generate a shareable image/card

## Suggested components

```txt
LineupBuilderPage
FormationSelector
PitchView
PlayerPool
PlayerPositionSlot
SubstitutesBench
LineupTitleInput
ShareLineupButton
```

## Data needed

- Team squads
- Player names
- Player positions
- Player shirt numbers, if available
- Player images, if available

## Acceptance criteria

- User can select a formation.
- User can place players into position slots.
- User can reset or edit the lineup.
- User can create a shareable lineup card.
- Works for both clubs and national teams.

## Stretch ideas

- Drag and drop support.
- Community voting on lineups.
- Compare user lineup vs actual lineup.
- “Unavailable players” warning.
- Tactical notes per player.

---

# 7. Fan Player Ratings

## Summary

A fan-driven player rating system for matches.

After or during a match, users can rate each player out of 10 and compare their ratings with the wider community.

## Inspiration

- SofaScore player ratings
- WhoScored player ratings
- Newspaper post-match player ratings
- Fan voting apps

## User value

Fans enjoy judging performances and debating who played well. This feature creates interaction after every match.

## MVP scope

For each completed or live match:

- show players from both teams
- allow rating from 1 to 10
- show average community rating
- show number of votes
- highlight fan player of the match

## Suggested components

```txt
FanRatingsPanel
PlayerRatingRow
RatingSlider
CommunityAverageBadge
FanMOTMCard
RatingSubmissionState
```

## Data needed

- Match lineups
- Player IDs
- Team IDs
- User rating submissions
- Aggregated average rating
- Vote count

## Acceptance criteria

- User can rate players once per match.
- Average rating updates after submission.
- Top-rated player is highlighted.
- Ratings can be viewed after the match.
- User can edit their rating within a defined time window, if desired.

## Stretch ideas

- Require login for public leaderboard.
- Compare fan rating vs algorithmic rating.
- Add manager/referee ratings.
- Share “Fan Player of the Match” card.

---

# 8. TV / Streaming Guide

## Summary

A football-specific “where to watch” feature that tells users which broadcaster or streaming platform is showing a match in their region.

This pairs especially well with spoiler-free mode and favourites.

## Inspiration

- FotMob TV schedules
- Flashscore app “where to watch” style information
- Official broadcaster pages

## User value

Fans often know when a match is happening but not where they can legally watch it.

## MVP scope

For each match, show:

- broadcaster/platform
- country/region selector
- kickoff time in user timezone
- reminder button
- spoiler-free option

## Suggested components

```txt
WhereToWatchCard
CountrySelector
BroadcasterLogoList
StreamingPlatformBadge
KickoffTimezoneDisplay
SetReminderButton
SpoilerFreeToggle
```

## Data needed

- Fixture data
- Broadcaster rights by country/region
- Streaming platform links
- User country/locale
- Timezone

## Acceptance criteria

- User can select a country/region.
- Match pages show available broadcasters if known.
- If broadcaster data is unavailable, show a helpful empty state.
- Times display in local timezone.
- Feature works across leagues, not only the World Cup.

## Stretch ideas

- Affiliate links where legally and commercially appropriate.
- “Notify me when broadcaster is confirmed.”
- Filter fixture list by matches available on user’s subscriptions.
- Calendar export with broadcaster included.

---

# 9. Injury and Suspension Tracker

## Summary

A team and league-level tracker for unavailable players.

For domestic football, injuries and suspensions are important for fans, fantasy players, and match previews.

## Inspiration

- OneFootball news layer
- Fantasy Premier League injury flags
- Club injury reports
- Match preview availability sections

## User value

Before a match, fans want to know who is missing and how that affects the team.

## MVP scope

For each team page, show:

- injured players
- suspended players
- expected return date
- injury type/reason
- status: out, doubtful, questionable, suspended, returning

For each match page, show:

- unavailable players for both teams
- possible impact on lineup

## Suggested components

```txt
AvailabilityTracker
InjuryList
SuspensionList
UnavailablePlayerCard
ExpectedReturnBadge
TeamAvailabilitySummary
MatchAvailabilityComparison
```

## Data needed

- Player ID
- Team ID
- Injury/suspension status
- Reason/type
- Expected return date
- Source or last updated date

## Acceptance criteria

- Team pages show unavailable players.
- Match previews show missing players for both teams.
- Status badges are clear.
- Data includes a last-updated timestamp.
- Missing data does not break the UI.

## Stretch ideas

- Injury impact score.
- “Unavailable XI” visualisation.
- Fantasy relevance badge.
- Return timeline calendar.

---

# 10. Season Storyline Tracker

## Summary

A football-specific feature that explains the major narratives in each league.

This is a potential differentiator because many score apps show data but do not clearly explain the bigger picture.

## Storyline examples

- Title race
- Top-four race
- European qualification race
- Relegation battle
- Golden Boot race
- Assist race
- Clean sheet race
- Manager under pressure
- Longest unbeaten run
- Longest winless run
- Fixture congestion
- Games in hand

## Inspiration

- League tables
- Sports journalism storylines
- Match importance models
- Fan discussion topics

## User value

Fans want to understand what matters across a season, especially near the end of the campaign.

## MVP scope

For each league, create a Storylines page with cards such as:

- Title Race
- Top Four Race
- Relegation Battle
- Golden Boot
- Form Team
- Crisis Team
- Big Match This Week

Each card should explain:

- teams/players involved
- current situation
- upcoming matches that could change it
- why it matters

## Suggested components

```txt
StorylinesPage
StorylineCard
TitleRaceCard
RelegationBattleCard
TopFourRaceCard
GoldenBootCard
UpcomingImpactMatches
StorylineExplanation
```

## Data needed

- League table
- Fixtures
- Results
- Player scoring stats
- Team form
- Points gaps
- Games remaining
- Qualification/relegation rules

## Acceptance criteria

- Each league has a storylines section.
- Storyline cards update based on table/results.
- Cards link to relevant teams, players, and matches.
- Explanations are written in plain English.
- Works at different points in the season, not only at the end.

## Stretch ideas

- AI-generated storyline summaries.
- “What can happen this weekend?” page.
- Shareable storyline cards.
- Alerts when a title/relegation scenario changes.

---

# Recommended Build Order

## Phase 1: Multi-league foundation

Build these first because they create the base for everything else:

1. Personalised Football Dashboard
2. Form Table + Home/Away Form
3. Match Preview with H2H + Recent Form
4. Injury and Suspension Tracker

## Phase 2: Engagement and shareability

Build these once the core data model is stable:

5. Fan Player Ratings
6. Squad / Lineup Builder
7. Player Comparison Tool

## Phase 3: Retention and monetisation-ready features

Build these after the platform has repeat users:

8. Transfer Centre
9. TV / Streaming Guide
10. Season Storyline Tracker

---

# Suggested Data Model Concepts

These entities should support most of the above features.

```txt
Competition
Season
Team
Player
Match
Venue
Standing
FormRecord
PlayerStat
TeamStat
Transfer
Injury
Suspension
UserFavourite
UserPrediction
UserRating
Storyline
Broadcaster
```

## Example TypeScript-style interfaces

```ts
interface Competition {
  id: string;
  name: string;
  slug: string;
  country?: string;
  type: 'league' | 'cup' | 'international';
}

interface Team {
  id: string;
  name: string;
  slug: string;
  shortName?: string;
  logoUrl?: string;
  country?: string;
  competitionIds: string[];
}

interface Player {
  id: string;
  name: string;
  slug: string;
  teamId?: string;
  nationality?: string;
  position?: string;
  dateOfBirth?: string;
  imageUrl?: string;
}

interface Match {
  id: string;
  slug: string;
  competitionId: string;
  seasonId: string;
  homeTeamId: string;
  awayTeamId: string;
  kickoffUtc: string;
  status: 'scheduled' | 'live' | 'finished' | 'postponed' | 'cancelled';
  homeScore?: number;
  awayScore?: number;
  venueId?: string;
  round?: string;
}

interface UserFavourite {
  id: string;
  userId?: string;
  entityType: 'team' | 'player' | 'competition';
  entityId: string;
}

interface UserRating {
  id: string;
  matchId: string;
  playerId: string;
  userId?: string;
  rating: number;
  createdAt: string;
}
```

---

# Agentic AI Build Instructions

When implementing these features, follow these rules:

1. Reuse existing components where possible.
2. Keep football concepts generic enough to support both international tournaments and domestic leagues.
3. Avoid hardcoding World Cup-only assumptions into shared components.
4. Design routes around competitions, teams, players, and matches.
5. Make every feature work with incomplete data.
6. Add useful empty states.
7. Prefer modular components that can be reused across World Cup, Premier League, La Liga, Bundesliga, Serie A, Ligue 1, Champions League, and other competitions.
8. Store user preferences locally first if authentication is not available.
9. Keep shareable cards visually consistent with the existing product style.
10. Ensure mobile layouts are prioritised because football score apps are heavily mobile-first.

---

# Highest Priority Next Feature

The best next feature to build is:

## Personalised Football Dashboard

Reason:

It becomes the core experience for both World Cup mode and future league mode. Once the user can favourite teams, leagues, and players, every other feature becomes more useful:

- match previews can prioritise favourite teams
- transfer centre can show relevant rumours
- injury tracker can highlight favourite clubs
- TV guide can show only matches the user cares about
- storylines can focus on leagues the user follows
- notifications can be personalised

