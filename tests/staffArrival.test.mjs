import test from 'node:test'
import assert from 'node:assert/strict'
import { newShift, career, gates, tick, total, openFlight } from '../src/state.js'
import {
  beginArrival,
  staffTarget,
  staffFloor,
  atRoster,
  dayRoster,
  staffSchedule,
} from '../src/staffSpaces.js'
import { prepare, startDuty } from '../src/dispatch.js'
import { swapDuty } from '../src/duty.js'
import { colleaguePose } from '../src/staffArrival.js'
import { internationalFloor } from '../src/internationalHall.js'
import { path } from '../src/path.js'
import { gateX } from '../src/layout.js'

const start = (gate = 'A1', day = 1, n = 1) => {
  const s = newShift({ ...career(), day, gates: n }, gate === 'B1' ? 'pacifica' : false, gate)
  s.checkIn = 'waiting'
  beginArrival(s, true)
  return s
}
function prepareForFirstFlight(s) {
  assert.ok(prepare(s, 'ramp'))
  tick(s, 1.25)
  assert.ok(prepare(s, 'cabin'))
  tick(s, 1)
  assert.ok(openFlight(s))
}
test('Every staff entrance has a continuous path to the duty screen, then out to the concourse. Doors, awards and desk sides stay clear.', () => {
  for (const gate of gates) {
    const s = start(gate, 10, 10)
    const clear = (x, z) =>
      z <= 9.02 || internationalFloor(x - gateX(s, 5), z, gate === 'B2') || staffFloor(s, x, z)
    assert.ok(clear(s.pose.x, s.pose.z), gate)
    assert.ok(!atRoster(s))
    assert.ok(!clear(2.85, 16.01))
    assert.ok(!clear(-2.79, 10.67))
    const [x, z] = staffTarget
    const from = structuredClone(s.pose)
    const walk = (tx, tz) => {
      const route = path(s.pose, tx, tz, clear)
      assert.deepEqual(route.at(-1), { x: tx, z: tz })
      for (const step of route) {
        for (let i = 0; i <= 100; i++) {
          const a = s.pose.x + ((step.x - s.pose.x) * i) / 100,
            b = s.pose.z + ((step.z - s.pose.z) * i) / 100
          assert.ok(clear(a, b), gate + ' at ' + a + ' / ' + b)
        }
        Object.assign(s.pose, step)
      }
    }
    walk(x, z)
    assert.ok(atRoster(s))
    walk(0, 8.77)
    assert.ok(!atRoster(s))
    walk(from.x, from.z)
  }
})

test('The pre-clock-in walk, save and fast start leave the flight untouched. The legacy inside starting point still works.', () => {
  const s = start()
  const snapshot = structuredClone(s)
  tick(s, 300)
  assert.deepEqual(s, snapshot)
  const prior = JSON.parse(JSON.stringify(s))
  prior.pose = { x: 0, z: 12.18, yaw: Math.PI, pitch: -0.03 }
  assert.ok(atRoster(prior))
  assert.ok(staffFloor(prior, prior.pose.x, prior.pose.z))
  beginArrival(s, false)
  assert.equal(s.exploring, false)
  assert.ok(atRoster(s))
  assert.ok(startDuty(s))
  assert.equal(s.elapsed, 0)
  prepareForFirstFlight(s)
  tick(s, 1.25)
  assert.equal(s.elapsed, s.openAt + 1.25)
})

test('Roster follows actual bookings, times, gates, clock-in, swaps and cancellation work. No future cancellation spoiler.', () => {
  const first = start('A1', 1, 1)
  let r = dayRoster(first, false)
  assert.ok(r.phases.find((p) => p.id === 'prep').text.includes(first.f.number))
  assert.equal(r.phases[0].complete, false)
  assert.equal(r.gates.length, 0)
  assert.match(staffSchedule(first, true), /今日排班/)
  startDuty(first)
  prepareForFirstFlight(first)
  r = dayRoster(first, false)
  assert.equal(r.phases[0].complete, true)
  assert.match(r.phases.find((p) => p.id === 'final').time, /\d\d:\d\d/)
  const big = start('B1', 12, 10)
  r = dayRoster(big, true)
  assert.equal(r.gates.length, 11)
  assert.equal(new Set(r.gates.map((p) => p.gate)).size, 11)
  assert.ok(r.phases.find((p) => p.id === 'prep').text.includes(String(total(big))))
  const swap = swapDuty(start('A3', 2, 3))
  assert.ok(
    dayRoster(swap)
      .phases.find((p) => p.id === 'prep')
      .text.includes('A1 · ' + swap.f.number),
  )
  const cancel = start('A1', 3, 1)
  assert.equal(
    dayRoster(cancel).phases.some((p) => p.id === 'rescue'),
    false,
  )
  cancel.stage = 'cancel'
  assert.equal(
    dayRoster(cancel).phases.some((p) => p.id === 'rescue'),
    true,
  )
  assert.doesNotMatch(staffSchedule(cancel, false), /Departure and debrief/)
})

test('Real staff routines walk, stop and greet, clear of the player route and walls.', () => {
  const s = start()
  for (const role of ['rui', 'bo']) {
    const motions = new Set()
    let prior
    for (let i = 0; i <= 400; i++) {
      const [x, z, angle, motion] = colleaguePose(i / 20, role)
      assert.ok(staffFloor(s, x, z))
      assert.ok(Number.isFinite(angle) && Math.abs(x) > 2.41)
      if (prior) assert.ok(Math.abs(z - prior) < 0.08)
      prior = z
      motions.add(motion)
    }
    assert.deepEqual(motions, new Set(['Walk', 'Idle', 'Wave']))
  }
})
