import { useEffect, useRef, useState } from 'react'
import { useFootball } from '../context/useFootball'
import { NAV_ITEMS } from '../lib/football'
import { FEATURES } from '../config/features'
import LeagueWorkspaceNav from './LeagueWorkspaceNav'
import NavSettingsMenu from './NavSettingsMenu'

function SiteNav({
  activePage = 'overview',
  hideSpoilers = false,
  lightMode = false,
  onToggleLightMode,
  onToggleSpoilers,
}) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const navRef = useRef(null)
  const isOverview = activePage === 'overview'
  const {
    buildHref,
    competition,
    competitions,
    selectCompetition,
    selectSeason,
    seasons,
  } = useFootball()

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) {
        setIsMenuOpen(false)
        setIsSettingsOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
        setIsSettingsOpen(false)
      }
    }

    document.addEventListener('pointerdown', handlePointerDown)
    document.addEventListener('keydown', handleKeyDown)

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown)
      document.removeEventListener('keydown', handleKeyDown)
    }
  }, [])

  return (
    <>
      <nav
        className={`site-nav ${isMenuOpen ? 'menu-open' : ''} ${
          isSettingsOpen ? 'settings-open' : ''
        }`}
        aria-label="Primary navigation"
        ref={navRef}
      >
        <a
          className="site-brand"
          href={buildHref('overview')}
          onClick={() => setIsMenuOpen(false)}
        >
          <p className="eyebrow">Football companion</p>
          <h1>Football Fan Zone</h1>
        </a>
        <div className="nav-actions">
          <div className="jump-nav" id="primary-menu">
            {NAV_ITEMS.map((item) => (
              <a
                key={item.id}
                className={item.id === activePage ? 'active' : ''}
                href={buildHref(item.id)}
                onClick={() => {
                  setIsMenuOpen(false)
                  setIsSettingsOpen(false)
                }}
              >
                {item.label}
              </a>
            ))}
          </div>
          <NavSettingsMenu
            hideSpoilers={hideSpoilers}
            isOpen={isSettingsOpen}
            lightMode={lightMode}
            onOpenChange={(nextOpen) => {
              setIsSettingsOpen(nextOpen)
              if (nextOpen) setIsMenuOpen(false)
            }}
            onToggleLightMode={onToggleLightMode}
            onToggleSpoilers={onToggleSpoilers}
          />
          <button
            className="nav-menu-toggle"
            type="button"
            aria-controls="primary-menu"
            aria-expanded={isMenuOpen}
            aria-label={
              isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
            }
            onClick={() => {
              setIsMenuOpen((current) => !current)
              setIsSettingsOpen(false)
            }}
          >
            <span />
            <span />
            <span />
          </button>
        </div>
      </nav>

      <aside className="league-picker" aria-label="Top leagues">
        <div className="league-picker-heading">
          <div>
            <p className="eyebrow">Browse football</p>
            <h2>Top leagues</h2>
          </div>
          <span>{competitions.length}</span>
        </div>
        <div className="league-pill-list">
          {competitions.map((item) => (
            <button
              aria-pressed={item.id === competition.id}
              aria-label={`Switch to ${item.name}`}
              className={item.id === competition.id ? 'active' : ''}
              key={item.id}
              onClick={() => selectCompetition(item.id)}
              type="button"
            >
              <span
                aria-hidden="true"
                className={`league-badge league-badge-${item.id}`}
              >
                <img
                  alt=""
                  loading="lazy"
                  onError={(event) => {
                    event.currentTarget.hidden = true
                  }}
                  src={item.logo}
                />
                <span className="league-badge-fallback">{item.badge}</span>
              </span>
              <span className="league-name">
                <strong>{item.shortName || item.name}</strong>
                <small>{item.country}</small>
              </span>
              <span aria-hidden="true" className="league-arrow">›</span>
            </button>
          ))}
        </div>
        <label className="league-current">
          <span>Season</span>
          <select
            aria-label="Select season"
            onChange={(event) => selectSeason(event.target.value)}
            value={competition.seasonYear}
          >
            {seasons.map((season) => (
              <option key={season.year} value={season.year}>
                {season.label}
              </option>
            ))}
          </select>
        </label>
      </aside>

      <div className={`page-context${isOverview ? ' is-overview' : ''}`}>
        <div className="mobile-page-title">
          <p className="eyebrow">
            {competition.name} · {competition.season}
          </p>
          <p>Football Fan Zone</p>
        </div>
        {!isOverview && (
          <a
            className="back-link page-overview-link"
            href={buildHref('overview')}
          >
            Back to overview
          </a>
        )}
      </div>

      {FEATURES.leagueWorkspaceNav && (
        <LeagueWorkspaceNav activePage={activePage} />
      )}
    </>
  )
}

export default SiteNav
