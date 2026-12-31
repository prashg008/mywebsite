import { test } from 'node:test'
import assert from 'node:assert/strict'
import { paths, solution, initialBoard, rotate, trace } from '../src/components/games/routerLogic.ts'
import { gridSize, pixelChoice } from '../src/components/games/pixelLogic.ts'
import { emptyGarden, validGarden, tend, rainOn } from '../src/components/games/gardenLogic.ts'
import { scenarios, applyChoice, initialIncident, outcome } from '../src/components/games/incidentLogic.ts'

test('every handcrafted puzzle is connected, solvable by rotation, and resets deterministically', () => {
  paths.forEach((path, level) => {
    const solved = solution(path)
    assert.equal(trace(solved).success, true)
    assert.deepEqual(trace(solved).visited, path)
    const board = initialBoard(level)
    const original = [...board]
    assert.equal(trace(board).success, false)
    board.forEach((mask, i) => {
      const rotations = [mask]
      for (let n = 0; n < 3; n++) rotations.push(rotate(rotations.at(-1)))
      assert.ok(rotations.includes(solved[i]))
      assert.equal(rotate(rotations.at(-1)), mask)
    })
    board[0] = rotate(board[0])
    assert.deepEqual(initialBoard(level), original)
  })
  assert.equal(trace(Array(25).fill(5)).success, false)
})
test('pixel rounds grow to 5x5, score only correct choices, and end at ten', () => {
  let round = 0, score = 0
  assert.deepEqual(Array.from({ length: 10 }, (_, i) => gridSize(i)), [2,2,2,3,3,3,4,4,4,5])
  for (let i = 0; i < 10; i++) {
    assert.deepEqual(pixelChoice(round, score, false), { round, score, complete: false })
    const next = pixelChoice(round, score, true)
    assert.equal(next.complete, i === 9)
    round = next.round; score = next.score
  }
  assert.equal(score, 10)
})
test('garden grows four stages, water leaves empty ground empty, erase and reset work', () => {
  let cells = emptyGarden()
  assert.ok(validGarden(cells))
  assert.deepEqual(tend(cells, 0, 'Water'), cells)
  cells = tend(cells, 0, 'Plant')
  assert.equal(cells[0], 1)
  for (let stage = 2; stage <= 4; stage++) { cells = tend(cells, 0, 'Water'); assert.equal(cells[0], stage) }
  assert.equal(tend(cells, 0, 'Water')[0], 4)
  assert.equal(tend(cells, 0, 'Plant')[0], 4)
  assert.equal(rainOn(cells)[1], 0)
  assert.deepEqual(tend(cells, 0, 'Erase'), emptyGarden())
  for (const bad of [null, [], Array(64).fill(-1), Array(64).fill(5), Array(64).fill('1')]) assert.equal(validGarden(bad), false)
})
test('all incident branches reach bounded metrics and an outcome; replay starts fresh', () => {
  let branches = 0
  for (const scenario of scenarios) {
    assert.equal(scenario.decisions.length, 5)
    function visit(step, state) {
      if (step === 5) { branches++; assert.ok(outcome(state).length > 20); return }
      assert.ok(scenario.decisions[step].choices.length >= 2)
      for (const choice of scenario.decisions[step].choices) {
        const next = applyChoice(state, choice)
        assert.ok(next.reliability >= 0 && next.reliability <= 100)
        assert.ok(next.energy >= 0 && next.energy <= 100)
        assert.ok(next.minutes > state.minutes)
        visit(step + 1, next)
      }
    }
    visit(0, initialIncident())
  }
  assert.equal(branches, 144)
  assert.deepEqual(initialIncident(), { reliability: 45, energy: 65, minutes: 0 })
})
