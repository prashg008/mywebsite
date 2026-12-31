import { useEffect, useRef, useState } from 'react'
import { applyChoice, initialIncident, outcome, scenarios } from './incidentLogic'
export default function IncidentSimulator() {
  const promptRef = useRef<HTMLHeadingElement>(null)
  const [scenario, setScenario] = useState(0)
  const [step, setStep] = useState(0)
  const [metrics, setMetrics] = useState(initialIncident)
  const reset = (index = scenario) => { setScenario(index); setStep(0); setMetrics(initialIncident()) }
  useEffect(() => { if (step > 0) promptRef.current?.focus() }, [step])
  const story = scenarios[scenario]
  return <article className="activity"><h3 className="quirky-title">Incident Simulator</h3><p>Five decisions. Balance service reliability, team energy, and time. These are fictional stories for play.</p>
    <label>Scenario <select aria-label="Scenario" value={scenario} onChange={e => reset(Number(e.target.value))}>{scenarios.map((s, i) => <option key={s.name} value={i}>{s.name}</option>)}</select></label><p>{story.intro}</p>
    <div className="incident-metrics" aria-label="Incident metrics"><span>Reliability <strong>{metrics.reliability}%</strong></span><span>Team energy <strong>{metrics.energy}%</strong></span><span>Elapsed <strong>{metrics.minutes} min</strong></span></div>
    {step < 5 ? <><h4 ref={promptRef} tabIndex={-1}>Decision {step + 1} / 5</h4><p role="status">{story.decisions[step].prompt}</p><div className="incident-choices">{story.decisions[step].choices.map((c, i) => <button className="btn btn-sand" key={`${step}-${i}`} onClick={() => { setMetrics(m => applyChoice(m, c)); setStep(s => s + 1) }}>{c.text}</button>)}</div></> : <p ref={promptRef} tabIndex={-1} role="status">{outcome(metrics)} Final reliability {metrics.reliability}%, team energy {metrics.energy}%, elapsed {metrics.minutes} minutes.</p>}
    <button className="btn btn-brand" onClick={() => reset()}>{step === 5 ? 'Replay scenario' : 'Restart scenario'}</button>
  </article>
}
