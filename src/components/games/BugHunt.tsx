import { useEffect, useState } from 'react'
import { useVisible } from './shared'
function BugHuntGame() {
  const visible = useVisible()
  const [timeLeft, setTimeLeft] = useState(20)
  const [score, setScore] = useState(0)
  const [activeCell, setActiveCell] = useState(0)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running || !visible) return
    if (timeLeft <= 0) {
      setRunning(false)
      return
    }

    const timer = window.setInterval(() => setTimeLeft((t) => t - 1), 1000)
    const mover = window.setInterval(() => setActiveCell(Math.floor(Math.random() * 9)), 650)

    return () => {
      window.clearInterval(timer)
      window.clearInterval(mover)
    }
  }, [running, timeLeft, visible])

  const start = () => {
    setScore(0)
    setTimeLeft(20)
    setActiveCell(Math.floor(Math.random() * 9))
    setRunning(true)
  }

  return (
    <article className="quirky-card">
      <div className="quirky-head">
        <h3 className="quirky-title">Bug Hunt</h3>
        <p className="quirky-sub">Click the bug before it escapes to production.</p>
      </div>
      <div className="bug-grid" role="grid" aria-label="Bug hunt grid">
        {Array.from({ length: 9 }).map((_, idx) => (
          <button
            key={idx}
            className="bug-cell"
            onClick={() => {
              if (running && idx === activeCell) {
                setScore((s) => s + 1)
                setActiveCell(Math.floor(Math.random() * 9))
              }
            }}
          >
            {running && idx === activeCell ? '🐞' : '·'}
          </button>
        ))}
      </div>
      <div className="quirky-stats">
        <span>Score: {score}</span>
        <span>Time: {Math.max(0, timeLeft)}s</span>
      </div>
      <button className="btn btn-brand" onClick={start}>{running ? 'Restart' : 'Start Hunt'}</button>
    </article>
  )
}


export default BugHuntGame
