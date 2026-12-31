import { useState } from 'react'

const PAGE_SIZE = 100

// Closed branches don't mount descendants. Wide arrays and objects are revealed in batches.
export default function JsonTree({ value, label = 'root', depth = 0 }: { value: unknown; label?: string; depth?: number }) {
  const [open, setOpen] = useState(depth === 0)
  const [limit, setLimit] = useState(PAGE_SIZE)
  if (value === null || typeof value !== 'object') return <div className="tree-leaf"><span className="tree-key">{JSON.stringify(label)}</span>: <span className={`tree-value tree-value--${value === null ? 'null' : typeof value}`}>{JSON.stringify(value)}</span></div>
  const keys = Object.keys(value)
  const array = Array.isArray(value)
  return <details open={open} onToggle={event => setOpen(event.currentTarget.open)}>
    <summary><span className="tree-key">{label}</span> <span className="tree-count">{array ? `[${keys.length} items]` : `{${keys.length} keys}`}</span></summary>
    {open && <div className="tree-children">{keys.slice(0, limit).map(key => <JsonTree key={key} label={key} value={(value as Record<string, unknown>)[key]} depth={depth + 1} />)}{keys.length > limit && <button type="button" className="tree-more" onClick={() => setLimit(n => n + PAGE_SIZE)}>Show next {Math.min(PAGE_SIZE, keys.length - limit)} of {keys.length - limit} remaining</button>}{keys.length === 0 && <span className="tree-count">{array ? 'Empty array' : 'Empty object'}</span>}</div>}
  </details>
}
