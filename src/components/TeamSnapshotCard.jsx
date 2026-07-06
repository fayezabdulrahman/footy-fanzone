function TeamSnapshotCard({
  selectedMatch,
  teamSnapshots,
}) {
  const hasFixture = Boolean(selectedMatch && teamSnapshots.length)

  return (
    <article className="card confirmed-card fixture-snapshot">
      <div className="section-head">
        <div>
          <p className="eyebrow">Fixture snapshot</p>
          <h2>
            {selectedMatch
              ? `${selectedMatch.home_team_name_en} vs ${selectedMatch.away_team_name_en}`
              : 'Selected fixture'}
          </h2>
        </div>
      </div>

      {hasFixture ? (
        <div className="fixture-squad-grid">
          {teamSnapshots.map(({ team }) => (
            <section className="snapshot-team" key={team?.id || team?.name_en}>
              <header className="snapshot-team-head">
                <div className="team-badge">
                  {team?.flag ? (
                    <img src={team?.flag} alt="" />
                  ) : null}
                  <div>
                    <strong>{team?.name_en || 'Team TBC'}</strong>
                    <span>{team?.groups || 'League fixture'}</span>
                  </div>
                </div>
              </header>
            </section>
          ))}
        </div>
      ) : (
        <p className="roster-note">
          Select an upcoming fixture to see both teams here.
        </p>
      )}
    </article>
  )
}

export default TeamSnapshotCard
