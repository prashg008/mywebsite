import { Link } from 'react-router-dom'

const sections = [
  { route: '/tools', number: '01', name: 'Dev Tools', label: 'Utilities', description: 'Format, convert, validate, and inspect. A workspace for everyday development tasks.', detail: 'Data · Code · Encoding' },
  { route: '/games', number: '02', name: 'Games', label: 'Arcade', description: 'Puzzles, pixel hunts, a tiny garden, and fictional outages. Seven ways to take a short break.', detail: '7 browser games' },
  { route: '/jokes', number: '03', name: 'Jokes', label: 'Humor', description: 'A fresh excuse, a developer joke, or something to share while the build runs.', detail: 'Generate · Copy · Share' },
]

export default function ExplorePage() {
  return (
    <main className="explore-page workspace-page">
      <header className="explore-header section-alternate">
        <div className="container workspace-page-container">
          <p className="section-overline" style={{ color: 'var(--text-secondary-on-alt)' }}>The collection</p>
          <h1 className="explore-title">Explore</h1>
          <p className="explore-sub">Useful tools. Small distractions. Pick a place to start.</p>
          <nav className="page-crumbs" aria-label="Breadcrumb"><Link to="/" className="page-crumb-link">Home</Link><span className="page-crumb-sep">/</span><span className="page-crumb-current" aria-current="page">Explore</span></nav>
        </div>
      </header>
      <section className="explore-worlds section-primary" aria-label="Explore collections">
        <div className="container workspace-page-container explore-directory">
          <aside className="explore-directory-intro">
            <p className="workbench-kicker">Browse</p>
            <h2>A little of everything.</h2>
            <p>Built for the moments between writing code and waiting for it to work.</p>
            <span className="workbench-local">3 collections</span>
          </aside>
          <div className="explore-directory-list">
            {sections.map(section => <Link key={section.route} to={section.route} className="explore-entry">
              <span className="explore-entry-number" aria-hidden="true">{section.number}</span>
              <div><p className="workbench-kicker">{section.label}</p><h2>{section.name}</h2><p className="explore-entry-description">{section.description}</p><span className="explore-entry-detail">{section.detail}</span></div>
              <span className="explore-entry-arrow" aria-hidden="true">↗</span>
            </Link>)}
          </div>
        </div>
      </section>
    </main>
  )
}
