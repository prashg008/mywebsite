import { useEffect, useState } from 'react'
import { readSaved, save, useVisible } from './shared'
import { emptyGarden, rainOn, tend, validGarden } from './gardenLogic'
const stages = ['Empty', 'Seed', 'Sprout', 'Leafy plant', 'Bloom']
export default function TinyEcosystem() {
  const [cells, setCells] = useState(() => readSaved('garden', emptyGarden(), validGarden))
  const [tool, setTool] = useState('Plant')
  const [rain, setRain] = useState(false)
  const [paused, setPaused] = useState(false)
  const [message, setMessage] = useState('Choose a tool and activate a garden cell.')
  const visible = useVisible()
  useEffect(() => { save('garden', cells) }, [cells])
  useEffect(() => {
    if (!rain || paused || !visible) return
    const timer = window.setInterval(() => { setCells(rainOn); setMessage('Gentle rain watered the garden.') }, 3000)
    return () => clearInterval(timer)
  }, [rain, paused, visible])
  return <article className="activity"><h3 className="quirky-title">Tiny Ecosystem</h3><p>Plant a seed, then water it through sprout, leaves, and bloom. Saved on this device when storage is available.</p>
    <div className="activity-actions" role="group" aria-label="Garden tools">{['Plant', 'Water', 'Erase'].map(t => <button className={`btn ${tool === t ? 'btn-brand' : 'btn-sand'}`} key={t} aria-pressed={tool === t} onClick={() => setTool(t)}>{t}</button>)}</div>
    <label><input type="checkbox" checked={rain} onChange={e => setRain(e.target.checked)} /> Gentle rain every three seconds</label>
    <div className="garden-scroll"><div className="activity-grid garden-grid" aria-label="8 by 8 garden">{cells.map((v, i) => <button key={i} disabled={paused} aria-label={`Row ${Math.floor(i / 8) + 1}, column ${i % 8 + 1}: ${stages[v]}. ${tool}`} onClick={() => { const next = tend(cells, i, tool); setCells(next); setMessage(`Row ${Math.floor(i / 8) + 1}, column ${i % 8 + 1}: ${stages[next[i]]}.`) }}><span aria-hidden="true">{['·', '●', '🌱', '🌿', '🌼'][v]}</span></button>)}</div></div>
    <div className="activity-actions"><button className="btn btn-sand" aria-pressed={paused} onClick={() => setPaused(p => !p)}>{paused ? 'Resume garden' : 'Pause garden'}</button><button className="btn btn-sand" onClick={() => { setCells(emptyGarden()); setRain(false); setPaused(false); setMessage('Garden reset.') }}>Reset garden</button></div><p role="status">{paused ? 'Garden paused.' : !visible ? 'Garden paused while this tab is hidden.' : message}</p>
  </article>
}
