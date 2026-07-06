function SettingsIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24">
      <path
        d="M9.7 3.4 10.2 2h3.6l.5 1.4c.2.5.6.9 1.1 1.1l1.4.6c.5.2 1 .2 1.5 0l1.3-.6 2 2-0.6 1.3c-.2.5-.2 1 0 1.5l.6 1.4c.2.5.6.9 1.1 1.1l1.3.5v3.4l-1.3.5c-.5.2-.9.6-1.1 1.1l-.6 1.4c-.2.5-.2 1 0 1.5l.6 1.3-2 2-1.3-.6c-.5-.2-1-.2-1.5 0l-1.4.6c-.5.2-.9.6-1.1 1.1l-.5 1.4h-3.6l-.5-1.4c-.2-.5-.6-.9-1.1-1.1l-1.4-.6c-.5-.2-1-.2-1.5 0l-1.3.6-2-2 .6-1.3c.2-.5.2-1 0-1.5l-.6-1.4c-.2-.5-.6-.9-1.1-1.1L0 15.7v-3.4l1.3-.5c.5-.2.9-.6 1.1-1.1L3 9.3c.2-.5.2-1 0-1.5l-.6-1.3 2-2 1.3.6c.5.2 1 .2 1.5 0l1.4-.6c.5-.2.9-.6 1.1-1.1Z"
        fill="none"
        stroke="currentColor"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.7"
      />
      <circle
        cx="12"
        cy="14"
        fill="none"
        r="3.2"
        stroke="currentColor"
        strokeWidth="1.7"
      />
    </svg>
  )
}

function NavSettingsMenu({
  hideSpoilers = false,
  isOpen,
  lightMode = false,
  onOpenChange,
  onToggleLightMode,
  onToggleSpoilers,
}) {
  return (
    <div className={`nav-settings ${isOpen ? 'is-open' : ''}`}>
      <button
        aria-controls="nav-settings-menu"
        aria-expanded={isOpen}
        aria-label={isOpen ? 'Close settings' : 'Open settings'}
        className="nav-settings-trigger"
        onClick={() => onOpenChange(!isOpen)}
        title="Settings"
        type="button"
      >
        <SettingsIcon />
      </button>

      <section
        aria-label="Settings"
        className="nav-settings-panel"
        id="nav-settings-menu"
      >
        <header>
          <div>
            <p className="eyebrow">Preferences</p>
            <h2>Settings</h2>
          </div>
          <span>On this device</span>
        </header>

        <label className="nav-setting-row">
          <span>
            <strong>Spoiler-free mode</strong>
            <small>Hide live scores, results, and match events.</small>
          </span>
          <span className="spoiler-mode-toggle">
            <input
              checked={hideSpoilers}
              onChange={(event) => onToggleSpoilers?.(event.target.checked)}
              type="checkbox"
            />
            <span aria-hidden="true" />
            <b>{hideSpoilers ? 'On' : 'Off'}</b>
          </span>
        </label>

        <label className="nav-setting-row">
          <span>
            <strong>Light mode</strong>
            <small>Use a brighter matchday theme across every page.</small>
          </span>
          <span className="spoiler-mode-toggle theme-mode-toggle">
            <input
              checked={lightMode}
              onChange={(event) => onToggleLightMode?.(event.target.checked)}
              type="checkbox"
            />
            <span aria-hidden="true" />
            <b>{lightMode ? 'On' : 'Off'}</b>
          </span>
        </label>

        <footer>Preferences are saved on this device.</footer>
      </section>
    </div>
  )
}

export default NavSettingsMenu
