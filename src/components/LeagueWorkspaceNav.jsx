import { useEffect, useState } from 'react'
import { useFootball } from '../context/useFootball'

const PENDING_SECTION_KEY = 'football-fan-zone-pending-league-section'

const LEAGUE_NAV_ITEMS = [
  { id: 'overview', label: 'Overview', page: 'overview' },
  { id: 'fixtures', label: 'Fixtures', page: 'overview', sectionId: 'fixtures' },
  { id: 'table', label: 'Table', page: 'overview', sectionId: 'groups' },
  {
    id: 'leaders',
    label: 'Leaders',
    page: 'overview',
    sectionId: 'league-leaders',
  },
  { id: 'players', label: 'Players', page: 'players' },
  { id: 'squads', label: 'Squads', page: 'squads' },
]

function LeagueWorkspaceNav({ activePage }) {
  const { buildHref, competition, navigate } = useFootball()
  const [activeSection, setActiveSection] = useState('overview')
  const activeItem =
    activePage === 'overview' ? activeSection : activePage

  useEffect(() => {
    if (activePage !== 'overview') return

    const pendingSection = sessionStorage.getItem(PENDING_SECTION_KEY)
    if (!pendingSection) return

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(pendingSection)
      if (!target) return

      target.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
      sessionStorage.removeItem(PENDING_SECTION_KEY)
      setActiveSection(
        LEAGUE_NAV_ITEMS.find((item) => item.sectionId === pendingSection)?.id ||
          'overview',
      )
    })

    return () => window.cancelAnimationFrame(frame)
  }, [activePage])

  const handleNavClick = (event, item) => {
    event.preventDefault()

    if (!item.sectionId) {
      setActiveSection(item.id)

      if (activePage === item.page) {
        document.getElementById(item.id)?.scrollIntoView({
          behavior: 'smooth',
          block: 'start',
        })
        return
      }

      navigate(item.page)
      return
    }

    setActiveSection(item.id)

    if (activePage === 'overview') {
      document.getElementById(item.sectionId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      })
      return
    }

    sessionStorage.setItem(PENDING_SECTION_KEY, item.sectionId)
    navigate('overview')
  }

  return (
    <nav className="league-workspace-nav" aria-label={`${competition.name} navigation`}>
      <div className="league-workspace-identity">
        <span className="league-workspace-logo">
          <img alt="" src={competition.logo} />
        </span>
        <span>
          <strong>{competition.name}</strong>
          <small>{competition.season}</small>
        </span>
      </div>

      <div className="league-workspace-links">
        {LEAGUE_NAV_ITEMS.map((item) => (
          <a
            className={activeItem === item.id ? 'active' : ''}
            href={buildHref(item.page)}
            key={item.id}
            onClick={(event) => handleNavClick(event, item)}
          >
            {item.label}
          </a>
        ))}
      </div>
    </nav>
  )
}

export default LeagueWorkspaceNav
