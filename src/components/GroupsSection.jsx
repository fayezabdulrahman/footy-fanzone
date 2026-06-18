import { useFootball } from '../context/useFootball'

function formatGoalDifference(value) {
  return value > 0 ? `+${value}` : value
}

function GroupsSection({ groupTableRows, onSelectTeam }) {
  const table = groupTableRows[0]
  const { navigate } = useFootball()

  return (
    <section className="card group-card" id="groups">
      <div className="section-head">
        <div>
          <p className="eyebrow">League table</p>
          <h2>Current standings</h2>
        </div>
        <p className="muted">
          Final 2025–26 standings
        </p>
      </div>

      <article className="league-table">
        <div className="league-table-head" aria-hidden="true">
          <span>Pos</span>
          <span>Club</span>
          <span>P</span>
          <span>W</span>
          <span>D</span>
          <span>L</span>
          <span>GF</span>
          <span>GA</span>
          <span>GD</span>
          <span>Pts</span>
        </div>

        <div className="league-table-body">
          {table?.teams.map((entry, index) => {
            const pointsPerGame = entry.mp
              ? (entry.pts / entry.mp).toFixed(2)
              : '0.00'

            return (
              <details className="league-table-row" key={entry._id}>
                <summary>
                  <span className="league-position">{index + 1}</span>
                  <span className="team-cell">
                    <img src={entry.team?.flag} alt="" />
                    <strong>{entry.team?.name_en}</strong>
                  </span>
                  <span>{entry.mp}</span>
                  <span>{entry.w}</span>
                  <span>{entry.d}</span>
                  <span>{entry.l}</span>
                  <span>{entry.gf}</span>
                  <span>{entry.ga}</span>
                  <span>{formatGoalDifference(entry.gd)}</span>
                  <strong className="league-points">{entry.pts}</strong>
                </summary>
                <div className="league-row-details">
                  <div>
                    <span>Season status</span>
                    <strong>{entry.note || 'League position confirmed'}</strong>
                  </div>
                  <div>
                    <span>Points per game</span>
                    <strong>{pointsPerGame}</strong>
                  </div>
                  <div>
                    <span>Goals per game</span>
                    <strong>
                      {entry.mp ? (entry.gf / entry.mp).toFixed(2) : '0.00'}
                    </strong>
                  </div>
                  <button
                    onClick={() => {
                      onSelectTeam(entry.team?.id || '')
                      navigate('squads')
                    }}
                    type="button"
                  >
                    View club squad
                  </button>
                </div>
              </details>
            )
          })}
        </div>
      </article>
    </section>
  )
}

export default GroupsSection
