function LoadingState({ error }) {
  return (
    <main className="loading-screen" role="status" aria-live="polite">
      <div className="loading-content">
        <div className={`pulse-orb ${error ? 'error' : ''}`} />
        <p>{error || 'Loading Football Fan Zone...'}</p>
      </div>
    </main>
  )
}

export default LoadingState
