import { useFootball } from '../context/useFootball'

function TeamBadge({ team }) {
  return <img alt="" loading="lazy" src={team?.flag} />
}

function RankingList({ children, title, subtitle }) {
  return (
    <article className="leader-category">
      <header>
        <div>
          <h3>{title}</h3>
          <span>{subtitle}</span>
        </div>
      </header>
      <div className="leader-ranking">{children}</div>
    </article>
  )
}

function LeagueLeadersPanel({ leaders }) {
  const { buildHref } = useFootball()

  return (
    <section className="card league-leaders-card" id="league-leaders">
      <div className="section-head">
        <div>
          <p className="eyebrow">Season leaders</p>
          <h2>Who is setting the pace?</h2>
        </div>
        <a className="leaders-player-link" href={buildHref('players')}>
          Explore players <span aria-hidden="true">→</span>
        </a>
      </div>

      <div className="league-leaders-grid">
        <RankingList title="Top scorers" subtitle="Goals">
          {leaders.scorers.length ? (
            leaders.scorers.map((player, index) => (
              <div className="leader-row" key={player.id}>
                <span className="leader-rank">{index + 1}</span>
                <span className="leader-avatar">
                  {player.headshot ? (
                    <img alt="" loading="lazy" src={player.headshot} />
                  ) : (
                    <TeamBadge team={player.team} />
                  )}
                </span>
                <span className="leader-name">
                  <strong>{player.shortName || player.name}</strong>
                  <small>{player.team?.name_en || 'League player'}</small>
                </span>
                <b>{player.goals}</b>
              </div>
            ))
          ) : (
            <p className="leader-empty">Scorer data will appear after recorded goals.</p>
          )}
        </RankingList>

        <RankingList title="Clean sheets" subtitle="Matches">
          {leaders.cleanSheets.map((entry, index) => (
            <div className="leader-row" key={entry.id}>
              <span className="leader-rank">{index + 1}</span>
              <span className="leader-avatar"><TeamBadge team={entry.team} /></span>
              <span className="leader-name"><strong>{entry.name}</strong><small>Best defences</small></span>
              <b>{entry.cleanSheets}</b>
            </div>
          ))}
        </RankingList>

        <RankingList title="Strongest attacks" subtitle="Goals scored">
          {leaders.attacks.map((entry, index) => (
            <div className="leader-row" key={entry.id}>
              <span className="leader-rank">{index + 1}</span>
              <span className="leader-avatar"><TeamBadge team={entry.team} /></span>
              <span className="leader-name"><strong>{entry.name}</strong><small>League total</small></span>
              <b>{entry.goals}</b>
            </div>
          ))}
        </RankingList>

        <RankingList title="Best recent form" subtitle="Last five">
          {leaders.form.map((entry, index) => (
            <div className="leader-row leader-form-row" key={entry.id}>
              <span className="leader-rank">{index + 1}</span>
              <span className="leader-avatar"><TeamBadge team={entry.team} /></span>
              <span className="leader-name"><strong>{entry.name}</strong><small>{entry.formPoints} points</small></span>
              <span className="leader-form" aria-label={`${entry.name} recent form`}>
                {entry.recentResults.map((result, resultIndex) => (
                  <i className={`form-${result.toLowerCase()}`} key={`${entry.id}-${resultIndex}`}>
                    {result}
                  </i>
                ))}
              </span>
            </div>
          ))}
        </RankingList>
      </div>
    </section>
  )
}

export default LeagueLeadersPanel
