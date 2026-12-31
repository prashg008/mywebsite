import { useState } from 'react'
import { initialBoard, rotate, trace } from './routerLogic'
const glyphs: Record<number, string> = { 3: '└', 6: '┌', 12: '┐', 9: '┘', 5: '│', 10: '─' }
export default function PacketRouter() {
  const [level, setLevel] = useState(0)
  const [cells, setCells] = useState(() => initialBoard(0))
  const [result, setResult] = useState<ReturnType<typeof trace> | null>(null)
  const reset = (next: number) => { setLevel(next); setCells(initialBoard(next)); setResult(null) }
  return <article className="activity"><h3 className="quirky-title">Packet Router</h3><p>Rotate each tile clockwise. Connect the input on the left of row 1 to the output on its right.</p>
    <label>Puzzle <select aria-label="Puzzle" value={level} onChange={e => reset(Number(e.target.value))}>{Array.from({ length: 6 }, (_, i) => <option key={i} value={i}>{i + 1} / 6</option>)}</select></label>
    <p className="workbench-kicker">IN → row 1 → OUT</p>
    <div className="activity-grid router-grid" aria-label="Packet connections">{cells.map((mask, i) => <button key={i} className={result?.visited.includes(i) ? 'is-traced' : ''} aria-label={`Row ${Math.floor(i / 5) + 1}, column ${i % 5 + 1}; connections ${['north', 'east', 'south', 'west'].filter((_, d) => mask & (1 << d)).join(' and ')}. Rotate clockwise`} onClick={() => { setCells(old => old.map((v, j) => j === i ? rotate(v) : v)); setResult(null) }}><span aria-hidden="true">{glyphs[mask]}</span></button>)}</div>
    <div className="activity-actions"><button className="btn btn-brand" onClick={() => setResult(trace(cells))}>Send packet</button><button className="btn btn-sand" onClick={() => reset(level)}>Reset puzzle</button>{result?.success && level < 5 && <button className="btn btn-sand" onClick={() => reset(level + 1)}>Next puzzle</button>}</div>
    <p role="status">{result ? result.success ? level === 5 ? 'Delivered! All six puzzles complete.' : 'Delivered! Ready for the next puzzle.' : `Blocked at row ${Math.floor(result.visited[result.visited.length - 1] / 5) + 1}, column ${result.visited[result.visited.length - 1] % 5 + 1}. Check the highlighted route.` : 'No timer. Take your time.'}</p>
  </article>
}
