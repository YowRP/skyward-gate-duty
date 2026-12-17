import test from 'node:test'
import assert from 'node:assert/strict'
import { stageAt, stepTime, cues, finished, hits, impact, swing, unveiling } from '../src/buildTime.js'

test('a rendering stall cannot jump from purchase to opening or lose an installation stage', () => {
  let t = stepTime(0, 15)
  assert.ok(t > 0 && t < 0.11)
  assert.equal(stepTime(t, -1), t)
  const stages = new Set([stageAt(t)])
  for (let n = 0; n < 300; n++) {
    t = stepTime(t, n % 2 ? 0.07 : 2.5)
    stages.add(stageAt(t))
  }
  assert.equal(t, finished)
  assert.deepEqual([...stages], [0, 1, 2, 3, 4, 5])
  assert.equal(stepTime(finished, 0.2), finished)
  assert.equal(cues.at(-1), unveiling)
  assert.ok(finished > unveiling)
})
test('hammer strikes and return strokes alternate while the sign is on the bench', () => {
  for (const [j] of hits.entries()) {
    for (let worker of [0, 1]) {
      const at = impact(worker, j)
      assert.ok(at > cues[0] && at < 5.78)
      assert.equal(swing(at, worker), 0)
      assert.ok(swing(at - 0.39, worker) > 0.9)
      assert.ok(swing(at, 1 - worker) > 0.8)
    }
  }
})
