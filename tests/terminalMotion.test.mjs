import test from 'node:test'
import assert from 'node:assert/strict'
import { walkVelocity, walkSpans } from '../src/walks.js'
import { trafficFrame } from '../src/runway.js'
import { gates, gateX } from '../src/layout.js'

test('Moving walks require the long concourse, stay clear of B1 and stop at each end', () => {
  for (const count of [1, 2, 5, 6, 7, 10])
    for (const gate of gates.slice(0, count)) {
      const s = { c: { gates: count }, f: { gate } }
      const spans = walkSpans(s)
      assert.equal(spans.length, count < 6 ? 0 : count === 6 ? 1 : 2)
      const b1 = gateX(s, 5)
      for (const z of [5.98, 6.46, 7.43])
        for (let x = 0; x < 13; x++) assert.equal(walkVelocity(spans, b1 + x, z), 0)
      for (const [left, right] of spans) {
        const mid = (left + right) / 2
        assert.equal(walkVelocity(spans, mid, 5.98), 0)
        assert.equal(walkVelocity(spans, mid, 8.01), 0)
        for (const [z, sign] of [
          [6.46, 1],
          [7.43, -1],
        ]) {
          let x = mid
          for (let k = 0; k < 660; k++) x += walkVelocity(spans, x, z) * 0.135
          assert.ok(Math.abs(x - (sign > 0 ? right : left)) < 0.22)
          assert.equal(walkVelocity(spans, x, z), 0)
        }
      }
    }
})
test('Runway cameras track approach, flare, braking, taxi exit and takeoff independently', () => {
  const services = new Set()
  for (let t = 0; t < 135; t += 0.25) {
    const q = trafficFrame(t)
    services.add(q.service)
    assert.ok([q.x, q.y, q.z, q.pitch, q.yaw, q.height, q.gear].every(Number.isFinite))
    assert.ok(q.height >= 0)
    if (q.arrival) assert.equal(q.gear, 0)
  }
  assert.equal(services.size, 3)
  assert.ok(trafficFrame(0).height > 10)
  assert.equal(trafficFrame(6).height, 0)
  assert.equal(trafficFrame(14).pitch, 0)
  assert.ok(trafficFrame(26.5).z < -30)
  assert.ok(Math.abs(trafficFrame(26.5).x + 803) < 0.01)
  assert.equal(trafficFrame(27).height, 0)
  assert.equal(trafficFrame(38).gear, 1)
  assert.ok(trafficFrame(42).height > 75)
})
