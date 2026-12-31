function Placeholder({ className = '' }: { className?: string }) {
  return <div className={`skeleton-block ${className}`} />
}

export function ActivitySkeleton({ name }: { name: string }) {
  return <div className="activity-skeleton" role="status" aria-busy="true">
    <span className="visually-hidden">Loading {name}</span>
    <div aria-hidden="true">
      <Placeholder className="skeleton-title" />
      <Placeholder className="skeleton-description" />
      <Placeholder className="skeleton-activity-board" />
      <div className="skeleton-actions"><Placeholder className="skeleton-button" /><Placeholder className="skeleton-button" /></div>
    </div>
  </div>
}

export default function PageSkeleton({ pathname }: { pathname: string }) {
  const tools = pathname === '/tools'
  const explore = pathname === '/explore'
  const title = tools ? 'Dev Tools' : explore ? 'Explore' : pathname === '/jokes' ? 'Jokes' : 'Quirky Games'
  return <main className="explore-page workspace-page page-skeleton" aria-busy="true">
    <div role="status"><span className="visually-hidden">Loading {title}</span></div>
    <div aria-hidden="true">
      <div className="explore-header section-alternate">
        <div className="container workspace-page-container">
          <h1 className="explore-title">{title}</h1>
          <Placeholder className="skeleton-page-description" />
          <Placeholder className="skeleton-breadcrumb" />
        </div>
      </div>
      <div className="explore-worlds section-primary">
        <div className="container workspace-page-container">
          {explore ? <div className="explore-directory">
            <div className="explore-directory-intro"><Placeholder className="skeleton-title" /><Placeholder className="skeleton-description" /><Placeholder className="skeleton-description" /></div>
            <div className="explore-directory-list">{[0, 1, 2].map(i => <div className="skeleton-directory-entry" key={i}><Placeholder className="skeleton-title" /><Placeholder className="skeleton-description" /><Placeholder className="skeleton-description" /></div>)}</div>
          </div> : <>
            <div className="workspace-bar skeleton-workspace-bar"><Placeholder className="skeleton-button" /><Placeholder className="skeleton-current" /></div>
            <div className="skeleton-workspace">
              <Placeholder className="skeleton-kicker" />
              <Placeholder className="skeleton-title" />
              <Placeholder className="skeleton-description" />
              {tools ? <><div className="skeleton-actions"><Placeholder className="skeleton-button" /><Placeholder className="skeleton-button" /><Placeholder className="skeleton-button" /></div><div className="skeleton-editor-panels"><Placeholder /><Placeholder /></div></> : <><Placeholder className="skeleton-activity-board" /><div className="skeleton-actions"><Placeholder className="skeleton-button" /><Placeholder className="skeleton-button" /></div></>}
            </div>
          </>}
        </div>
      </div>
    </div>
  </main>
}
