import CollectionWorkbench from './CollectionWorkbench'

const entries = [
  { id: 'coffee', name: 'Coffee Catcher', description: 'Catch falling coffee. Use the arrow controls to move your cup.', load: () => import('./games/CoffeeCatcher') },
  { id: 'memory', name: 'Constellation Memory', description: 'Watch the stars, then repeat the sequence.', load: () => import('./games/ConstellationMemory') },
  { id: 'bugs', name: 'Bug Hunt', description: 'Find the bug before the timer runs out.', load: () => import('./games/BugHunt') },
  { id: 'router', name: 'Packet Router', description: 'Rotate connections and deliver a packet through six puzzles.', load: () => import('./games/PacketRouter') },
  { id: 'pixels', name: 'Pixel Detective', description: 'Spot the odd tile in ten rounds. Color or pattern, relaxed or timed.', load: () => import('./games/PixelDetective') },
  { id: 'garden', name: 'Tiny Ecosystem', description: 'Plant and water a little garden. Your garden stays on this device.', load: () => import('./games/TinyEcosystem') },
  { id: 'incident', name: 'Incident Simulator', description: 'Make the call in three fictional outages.', load: () => import('./games/IncidentSimulator') },
]
export default function QuirkyGames() { return <CollectionWorkbench label="Games" entries={entries} /> }
