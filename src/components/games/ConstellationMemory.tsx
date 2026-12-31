import { useEffect, useMemo, useState } from 'react'
import { useBest, useVisible } from './shared'
const STAR_BUTTONS = ['✦', '✧', '★', '✶']

function ConstellationMemoryGame() {
  const visible = useVisible()
  const [sequence, setSequence] = useState<number[]>([])
  const [playerStep, setPlayerStep] = useState(0)
  const [highlighted, setHighlighted] = useState<number | null>(null)
  const [status, setStatus] = useState<'idle' | 'showing' | 'playing' | 'failed'>('idle')
  const [best, recordBest] = useBest('memory-best')

  const [beat, setBeat] = useState(0)
  useEffect(() => {
    if (status !== 'showing' || !visible) return
    const timer = window.setTimeout(() => {
      if (beat >= sequence.length * 2) { setHighlighted(null); setStatus('playing'); return }
      setHighlighted(beat % 2 === 0 ? sequence[Math.floor(beat / 2)] : null)
      setBeat(b => b + 1)
    }, 300)
    return () => clearTimeout(timer)
  }, [beat, status, visible, sequence])
  const playRound = (nextSequence: number[]) => {
    setSequence(nextSequence)
    setStatus('showing')
    setPlayerStep(0)
    setHighlighted(null)
    setBeat(0)
  }

  const start = () => {
    const fresh = [Math.floor(Math.random() * STAR_BUTTONS.length)]
    setSequence(fresh)
    playRound(fresh)
  }

  const onPress = (idx: number) => {
    if (status !== 'playing') return
    if (idx !== sequence[playerStep]) {
      setStatus('failed')
      recordBest(sequence.length - 1)
      return
    }

    const nextStep = playerStep + 1
    if (nextStep === sequence.length) {
      recordBest(sequence.length)
      const extended = [...sequence, Math.floor(Math.random() * STAR_BUTTONS.length)]
      setSequence(extended)
      playRound(extended)
      return
    }

    setPlayerStep(nextStep)
  }

  const caption = useMemo(() => {
    if (status === 'showing') return 'Watch the stars...'
    if (status === 'playing') return `Your turn: step ${playerStep + 1}/${sequence.length}`
    if (status === 'failed') return 'Wrong constellation. Tap start to try again.'
    return 'Memorize and replay the sequence.'
  }, [playerStep, sequence.length, status])

  return (
    <article className="quirky-card">
      <div className="quirky-head">
        <h3 className="quirky-title">Constellation Memory</h3>
        <p className="quirky-sub">Repeat the star rhythm and build a longer sky.</p>
      </div>
      <p className="quirky-caption">{caption}</p>
      <div className="star-grid">
        {STAR_BUTTONS.map((star, idx) => (
          <button
            key={star}
            className={`star-btn${highlighted === idx ? ' is-hot' : ''}`}
            onClick={() => onPress(idx)}
            disabled={status !== 'playing'}
            aria-label={`Star ${idx + 1}`}
          >
            {star}
          </button>
        ))}
      </div>
      <div className="quirky-stats">
        <span>Round: {Math.max(0, sequence.length - (status === 'failed' ? 1 : 0))}</span>
        <span>Best: {best}</span>
      </div>
      <button className="btn btn-brand" onClick={start}>Start Round</button>
    </article>
  )
}


export default ConstellationMemoryGame
