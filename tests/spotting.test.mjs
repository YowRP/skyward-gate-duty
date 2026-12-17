import test from 'node:test'
import assert from 'node:assert/strict'
import { spottingFrame } from '../src/runway.js'
import { turnPeriod } from '../src/remoteStand.js'
import { towerTier } from '../src/airportGrowth.js'

test('Observation follows a single aircraft and service through runway, parking and a second takeoff', () => {
  for (const [i, service] of ['cargo', 'vip', 'passengers'].entries()) {
    const at = (t) => spottingFrame(i * turnPeriod + t)
    let prev = at(0)
    assert.ok(prev.height > 10)
    for (let k = 1; k < turnPeriod * 60; k++) {
      const t = k / 60
      const p = at(t)
      assert.equal(p.service, service)
      assert.ok([p.x, p.z, p.y, p.height, p.gear, p.pitch, p.yaw].every(Number.isFinite))
      const speed = Math.hypot(prev.x - p.x, prev.z - p.z) * 60
      assert.ok(speed < (t > 26 && t < 82 ? 14 : 118), [t, speed].join('/'))
      assert.ok(Math.abs(p.yaw - prev.yaw) < 0.03)
      prev = p
    }
    assert.equal(at(10).height, 0)
    assert.equal(at(29).gear, 0)
    assert.equal(at(53).parked, true)
    assert.equal(at(53).truck, 1)
    assert.equal(at(53).z, -126)
    assert.equal(at(60).truck, 0)
    assert.ok(at(66).x < at(60).x)
    assert.equal(at(82).z, 0)
    assert.equal(at(88).gear, 0)
    assert.ok(at(96).height > 75)
    assert.equal(at(96).gear, 1)
  }
})

test('A busy stand stops the incoming aircraft until the parked one moves clear', () => {
  const q = spottingFrame(34)
  assert.ok(q.waiting)
  assert.equal(q.z, spottingFrame(37.999).z)
  assert.ok(spottingFrame(38).previous < -837)
  assert.ok(spottingFrame(40).z < q.z)
  assert.equal(spottingFrame(turnPeriod + 36).waiting, false)
  assert.ok(spottingFrame(turnPeriod + 36).z < q.z)
})

test('Operational tower develops with the regional and international concourse', () => {
  assert.deepEqual([1, 2, 3, 5, 6, 10].map(towerTier), [1, 1, 2, 2, 3, 3])
})
