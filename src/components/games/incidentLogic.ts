export type Choice = { text: string; reliability: number; energy: number; minutes: number }
type Decision = { prompt: string; choices: Choice[] }
const choice = (text: string, reliability: number, energy: number, minutes: number): Choice => ({ text, reliability, energy, minutes })
export const scenarios: { name: string; intro: string; decisions: Decision[] }[] = [
  { name: 'The sleepy cache', intro: 'Fictional service: Lantern Books. Readers see stale catalog pages after a release.', decisions: [
    { prompt: 'The first alert arrives. What comes first?', choices: [choice('Compare errors with the release timeline', 12, -3, 5), choice('Restart every service', -12, -14, 8)] },
    { prompt: 'A new cache rule appears in the release. Your next move?', choices: [choice('Disable the rule for a small slice of traffic', 15, -4, 7), choice('Flush the entire cache immediately', -8, -12, 3), choice('Ask a teammate to review the evidence', 8, 5, 8)] },
    { prompt: 'Support asks for an update.', choices: [choice('Share impact, mitigation, and next update time', 8, 8, 4), choice('Wait until the incident is over', -6, -8, 1)] },
    { prompt: 'The canary is healthy. How do you proceed?', choices: [choice('Expand the mitigation while watching errors', 18, -5, 8), choice('Declare recovery from the first good request', -14, -5, 1)] },
    { prompt: 'Traffic has settled. What closes the incident?', choices: [choice('Verify recovery and assign a cache regression test', 15, 5, 10), choice('Skip the handoff and rush the next release', -10, -15, 2)] },
  ] },
  { name: 'Queue at midnight', intro: 'Fictional service: Paper Kite. A delivery queue is growing faster than workers can drain it.', decisions: [
    { prompt: 'Which signal do you inspect?', choices: [choice('Queue age, worker errors, and arrival rate', 12, -4, 5), choice('Only the dashboard color', -10, -8, 2)] },
    { prompt: 'A partner endpoint is slow. What helps?', choices: [choice('Cap retries and isolate that partner', 18, -5, 8), choice('Double retries for every job', -16, -12, 3)] },
    { prompt: 'The on-call engineer is exhausted.', choices: [choice('Bring in a rested responder with a short handoff', 8, 20, 7), choice('Ask them to keep working alone', -5, -25, 1)] },
    { prompt: 'Some jobs are duplicated. What next?', choices: [choice('Check idempotency before replaying a small batch', 16, -5, 10), choice('Replay the entire queue at once', -18, -12, 3), choice('Pause replay and preserve the jobs for review', 7, 2, 12)] },
    { prompt: 'Queue age is falling. How do you finish?', choices: [choice('Watch the oldest jobs and document remaining risk', 14, 5, 12), choice('Close as soon as workers look busy', -10, -8, 2)] },
  ] },
  { name: 'The crowded launch', intro: 'Fictional service: Moss Museum. A virtual exhibit launches and the reservation service struggles.', decisions: [
    { prompt: 'Requests surge. What do you do?', choices: [choice('Measure the bottleneck and enable a waiting room', 15, -4, 6), choice('Increase every limit without checking capacity', -14, -10, 3)] },
    { prompt: 'The database pool is saturated.', choices: [choice('Reduce concurrency and shed optional requests', 16, -5, 7), choice('Add more clients to the same database', -15, -12, 4)] },
    { prompt: 'Visitors need guidance.', choices: [choice('Publish a clear update and a retry window', 10, 8, 5), choice('Promise immediate recovery without evidence', -10, -10, 1)] },
    { prompt: 'A risky optimization might help.', choices: [choice('Use a tested fallback with a rollback path', 15, -4, 8), choice('Patch production without review', -15, -15, 3), choice('Keep the waiting room while testing the change', 8, 3, 12)] },
    { prompt: 'Reservations are working again.', choices: [choice('Restore traffic gradually and schedule a capacity review', 16, 5, 12), choice('Remove all limits immediately', -16, -10, 2)] },
  ] },
]
export const initialIncident = () => ({ reliability: 45, energy: 65, minutes: 0 })
export type Metrics = ReturnType<typeof initialIncident>
export function applyChoice(state: Metrics, choice: Choice): Metrics { return { reliability: Math.max(0, Math.min(100, state.reliability + choice.reliability)), energy: Math.max(0, Math.min(100, state.energy + choice.energy)), minutes: state.minutes + choice.minutes } }
export function outcome(state: Metrics) { return state.reliability >= 75 && state.energy >= 35 ? 'Steady recovery. The service is stable and the team has room to learn.' : state.reliability >= 50 ? 'Partial recovery. Follow-up work and a rested handoff will help the service settle.' : 'A fragile finish. Regroup with fresh responders and revisit the mitigation before closing.' }
