import { useEffect, useState } from 'react'
import { useBest, useVisible } from './shared'
import { choosePixel, gridSize, pixelChoice } from './pixelLogic'
export default function PixelDetective() {
  const [timed, setTimed] = useState(false)
  const [pattern, setPattern] = useState(false)
  const [round, setRound] = useState(0)
  const [score, setScore] = useState(0)
  const [target, setTarget] = useState(() => choosePixel(0))
  const [remaining, setRemaining] = useState(30)
  const [state, setState] = useState<'idle' | 'playing' | 'done'>('idle')
  const [message, setMessage] = useState('Choose a mode, then start.')
  const [best, record] = useBest(`pixels-${timed ? 'timed' : 'relaxed'}-${pattern ? 'pattern' : 'color'}`)
  const visible = useVisible()
  useEffect(() => {
    if (!timed || state !== 'playing' || !visible) return
    const timer = window.setInterval(() => setRemaining(t => Math.max(0, t - 1)), 1000)
    return () => clearInterval(timer)
  }, [timed, state, visible])
  useEffect(() => { if (state === 'playing' && timed && remaining === 0) { setState('done'); setMessage('Time is up. Play again to try ten rounds.') } }, [remaining, timed, state])
  const start = () => { setRound(0); setScore(0); setTarget(choosePixel(0)); setRemaining(30); setState('playing'); setMessage('Find the different tile.') }
  const pick = (i: number) => {
    if (i !== target) { setMessage('Try another tile.'); return }
    const next = pixelChoice(round, score, true)
    setScore(next.score); record(next.score)
    if (next.complete) { setState('done'); setMessage('All ten found! Well spotted.'); return }
    setRound(next.round); setTarget(choosePixel(next.round)); setMessage(`Correct! Round ${next.round + 1}.`)
  }
  return <article className="activity"><h3 className="quirky-title">Pixel Detective</h3><p>Find the different shade, or use symbols in pattern mode. Ten rounds, growing from 2 × 2 to 5 × 5.</p>
    <fieldset disabled={state === 'playing'}><legend>Play options</legend><label><input type="checkbox" checked={timed} onChange={e => setTimed(e.target.checked)} /> 30-second challenge</label><label><input type="checkbox" checked={pattern} onChange={e => setPattern(e.target.checked)} /> Pattern mode (find ◆ among ●)</label></fieldset>
    <p>Found: {score}/10 · {timed ? `${remaining}s remaining` : 'Relaxed · no timer'} · Best: {best}</p>
    {state === 'playing' && <div className="activity-grid pixel-grid" style={{ gridTemplateColumns: `repeat(${gridSize(round)}, minmax(44px, 1fr))` }} aria-label={`Round ${round + 1}`}>{Array.from({ length: gridSize(round) ** 2 }, (_, i) => <button key={i} className={pattern ? 'pattern-tile' : i === target ? 'pixel-different' : 'pixel-normal'} aria-label={`Tile ${i + 1}${pattern ? i === target ? ', diamond' : ', circle' : ''}`} onClick={() => pick(i)}>{pattern ? i === target ? '◆' : '●' : ''}</button>)}</div>}
    <p role="status">{!visible && state === 'playing' ? 'Paused while this tab is hidden.' : message}</p><button className="btn btn-brand" onClick={start}>{state === 'idle' ? 'Start detective' : 'Play again'}</button>{state === 'playing' && <button className="btn btn-sand" onClick={() => { setState('idle'); setMessage('Choose a mode, then start.') }}>End round</button>}
  </article>
}
