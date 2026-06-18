import { useEffect, useRef, useState } from 'react'
import { useFootball } from '../context/useFootball'
import { NAV_ITEMS } from '../lib/football'

function SiteNav({ activePage = 'overview' }) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const navRef = useRef(null)
  const isOverview = activePage === 'overview'
  const {
    buildHref,
    competition,
    competitions,
    selectCompetition,
  } = useFootball()

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) {
        setIsMenuOpen(false)
      }
    }

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false)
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
        className={`site-nav ${isMenuOpen ? 'menu-open' : ''}`}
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
        <button
          className="nav-menu-toggle"
          type="button"
          aria-controls="primary-menu"
          aria-expanded={isMenuOpen}
          aria-label={
            isMenuOpen ? 'Close navigation menu' : 'Open navigation menu'
          }
          onClick={() => setIsMenuOpen((current) => !current)}
        >
          <span />
          <span />
          <span />
        </button>
        <div className="jump-nav" id="primary-menu">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              className={item.id === activePage ? 'active' : ''}
              href={buildHref(item.id)}
              onClick={() => setIsMenuOpen(false)}
            >
              {item.label}
            </a>
          ))}
        </div>
      </nav>

      <section className="league-picker" aria-label="Select competition">
        <div>
          <p className="eyebrow">Choose your league</p>
          <strong>{competition.name}</strong>
          <span>{competition.country} · {competition.season}</span>
        </div>
        <div className="league-pill-list">
          {competitions.map((item) => (
            <button
              aria-pressed={item.id === competition.id}
              className={item.id === competition.id ? 'active' : ''}
              key={item.id}
              onClick={() => selectCompetition(item.id)}
              type="button"
            >
              {item.name}
            </button>
          ))}
        </div>
      </section>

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
    </>
  )
}

export default SiteNav
