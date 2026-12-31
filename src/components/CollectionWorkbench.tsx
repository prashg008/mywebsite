import { useEffect, useId, useRef, useState, type ComponentType, type ReactNode } from 'react'

import { ActivitySkeleton } from './LoadingSkeleton'

type Entry = { id: string; name: string; description: string } & ({ content: ReactNode; load?: never } | { content?: never; load: () => Promise<{ default: ComponentType }> })

function Activity({ entry }: { entry: Entry }) {
  const [component, setComponent] = useState<ComponentType | null>(null)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    let active = true
    if (entry.load) {
      entry.load().then(module => { if (active) setComponent(() => module.default) }, () => { if (active) setFailed(true) })
    }
    return () => { active = false }
  }, [entry, attempt])
  if (!entry.load) return entry.content
  if (failed) return <div role="alert"><p>This activity could not load. Check your connection and try again.</p><button className="btn btn-brand" onClick={() => { setFailed(false); setAttempt(n => n + 1) }}>Retry loading</button></div>
  const Loaded = component
  return Loaded ? <Loaded /> : <ActivitySkeleton name={entry.name} />
}
export default function CollectionWorkbench({ label, entries }: { label: string; entries: Entry[] }) {
  const [selected, setSelected] = useState(entries[0].id)
  const [catalogOpen, setCatalogOpen] = useState(false)
  const catalogId = useId()
  const toggleRef = useRef<HTMLButtonElement>(null)
  const entry = entries.find(item => item.id === selected) ?? entries[0]
  return <div className={`workbench collection-workbench workspace-workbench ${catalogOpen ? 'catalog-open' : ''}`}>
    <div className="workspace-bar"><button ref={toggleRef} type="button" className="catalog-toggle" aria-expanded={catalogOpen} aria-controls={catalogId} onClick={() => setCatalogOpen(open => !open)}>{catalogOpen ? `Hide ${label.toLowerCase()}` : `Browse ${label.toLowerCase()}`}</button><span>{entry.name}</span></div>
    <aside className="workbench-sidebar" id={catalogId} aria-label={`${label} catalog`}>
      <div className="workbench-sidebar-heading"><div><p className="workbench-kicker">The collection</p><h2>{label}</h2></div><span>{entries.length} to explore</span></div>
      <nav className="workbench-list" aria-label={`${label} collection`}>{entries.map(item => <button type="button" key={item.id} className={item.id === selected ? 'is-active' : ''} aria-pressed={item.id === selected} onClick={() => { setSelected(item.id); setCatalogOpen(false); toggleRef.current?.focus() }}><span>{item.name}</span><span aria-hidden="true">→</span></button>)}</nav>
      <p className="collection-sidebar-note">{entry.description}</p>
    </aside>
    <div className="workbench-main collection-stage" key={entry.id}><p className="workbench-kicker">{label} / {String(entries.indexOf(entry) + 1).padStart(2, '0')}</p><Activity entry={entry} /></div>
  </div>
}
