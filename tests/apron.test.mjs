import { openFraction, center, threshold, doorOutline } from '../src/profile.js'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newShift,
  career,
  tick,
  openFlight,
  boarded,
  closeGate,
  assist,
  found,
  notice,
  trust,
} from '../src/state.js'
import { waiting, serve, bonus, cafeAction, order, openRequest } from '../src/service.js'
import { taxiTime, stand, taxiPath, laneZ, yaw, deck } from '../src/apron.js'
function dayOne(upgraded = false) {
  const s = newShift({ ...career(), bought: upgraded ? ['gate'] : [] })
  openFlight(s)
  assist(s, '5B')
  s.cover = true
  found(s, 0)
  return s
}
test('all ten cross the terminal threshold, climb or use the lift, and enter the cabin at both aircraft sizes', () => {
  for (const big of [false, true]) {
    let s = dayOne(big)
    const path = s.ps.map(() => new Set())
    let saved = false
    for (let i = 0; i < 1600 && boarded(s) < 10; i++) {
      tick(s, 0.06)
      for (const p of s.ps) {
        if (p.state !== 'passing') continue
        if (p.phase) path[p.id].add(p.phase)
        if (['liftIn', 'stairs', 'cabin'].includes(p.phase))
          assert.equal(openFraction(s, taxiTime(s)), 1)
        if (p.phase === 'liftIn') assert.ok(s.elapsed - p.scannedAt >= 5.75)
        if (p.z < -6.46 && p.z > -7.48) assert.ok(Math.abs(p.x - 2.28) < 0.05)
        if (p.phase === 'stairs' && !saved) {
          saved = true
          s = JSON.parse(JSON.stringify(s))
        }
        assert.equal(taxiTime(s), 0)
        assert.equal(closeGate(s), false)
      }
    }
    assert.ok(saved)
    assert.equal(boarded(s), 10)
    for (const p of s.ps) {
      assert.ok(path[p.id].has('exit') && path[p.id].has('apron') && path[p.id].has('cabin'))
      assert.ok(path[p.id].has(p.id === 7 ? 'lift' : 'stairs'))
      assert.equal(path[p.id].has(p.id === 7 ? 'stairs' : 'lift'), false)
      assert.equal(p.phase, 'inside')
      assert.ok(Math.abs(p.y - 1.08 * stand(s).scale) < 0.01)
    }
  }
})
test('a last scan can finish after the queue closes but before the stairs are removed', () => {
  const s = dayOne()
  tick(s, 16)
  assert.ok(s.ps.some((p) => p.state === 'passing'))
  s.deadline = s.elapsed + 0.2
  s.departure = s.deadline + 36
  tick(s, 0.3)
  const initial = boarded(s)
  tick(s, 19)
  assert.ok(boarded(s) > initial)
  assert.equal(taxiTime(s), 0)
  tick(s, s.departure - 16 - s.elapsed)
  assert.equal(taxiTime(s), 0)
  assert.ok(s.bagClearance.ok)
  tick(s, 1)
  assert.ok(taxiTime(s) > 0)
})
test('a transfer map checks destination and awards one handoff per traveler', () => {
  const s = dayOne()
  tick(s, 14)
  const j = waiting(s)[0]
  assert.equal(j.kind, 'guide')
  assert.equal(serve(s, j.id, '3', trust, notice), false)
  assert.equal(serve(s, j.id, '0', trust, notice), true)
  assert.equal(serve(s, j.id, '0', trust, notice), undefined)
  assert.equal(bonus(s), 5)
  assert.equal(s.ps[j.id].state, 'return')
  tick(s, 52)
  assert.equal(boarded(s), 10)
})
test('ignoring a walk-up request uses self-service without granting a bonus', () => {
  const s = dayOne()
  tick(s, 68)
  assert.equal(boarded(s), 10)
  assert.equal(s.jobs[0].status, 'kiosk')
  assert.equal(bonus(s), 0)
})
test('orders enforce portion, matching drink and pastry, and the purchased bakery limit', () => {
  for (const cafe of [false, true]) {
    const s = newShift({ ...career(), bought: cafe ? ['cafe'] : [] })
    const tap = (key, id) => cafeAction(s, key, id, notice)
    tap('pour', 1)
    tick(s, 4)
    tap('pour', 1)
    assert.equal(s.tray.feedback, 'spill')
    tap('pour', 0)
    tick(s, 1)
    tap('pour', 0)
    assert.equal(s.tray.feedback, 'short')
    for (let i = 0; i < (cafe ? 3 : 1); i++) {
      const o = order(s)
      tap('pour', o.drink)
      tick(s, 2.8)
      tap('pour', o.drink)
      tap('pack', 1 - o.food)
      assert.equal(tap('handoff'), false)
      tap('pack', o.food)
      assert.equal(tap('handoff'), true)
      assert.equal(tap('handoff'), false)
      assert.equal(bonus(s), 20 * (i + 1))
    }
    tap('pour', 0)
    assert.equal(s.tray.start, null)
  }
})

test('both stand sizes turn continuously and straighten clear of the service road', () => {
  for (const bought of [[], ['gate']]) {
    const st = stand({ c: { bought }, f: { gate: 'A1' } })
    let a = taxiPath(st, 0)
    assert.equal(a.yaw, yaw)
    assert.equal(a.x, st.x)
    assert.equal(a.z, st.z)
    for (let i = 1; i <= 470; i++) {
      const b = taxiPath(st, i / 10)
      assert.ok(Math.abs(Math.hypot(b.x - a.x, b.z - a.z) - 0.1) < 0.00001)
      assert.ok(Math.abs(b.yaw - a.yaw) < 0.009)
      assert.ok(b.z - st.scale * (7.39 * Math.cos(b.yaw) + 2.95 * Math.sin(b.yaw)) > -31.32)
      a = b
    }
    assert.ok(Math.abs(a.z - laneZ) < 1e-6)
    assert.ok(Math.abs(a.yaw) < 1e-6)
  }
})

test('the bottom hinge meets the sill and the entrance closes before engine start', () => {
  const s = newShift(career())
  assert.equal(openFraction(s, 0), 0)
  assert.ok(Math.abs(doorOutline(deck) - threshold) < 1e-8)
  assert.ok(Math.abs(doorOutline(2 * center - deck) - threshold) < 1e-8)
  openFlight(s)
  tick(s, 3)
  assert.equal(openFraction(s, 0), 1)
  const partly = openFraction(s, 2.9)
  assert.ok(partly > 0 && partly < 1)
  assert.equal(openFraction(s, 4.3), 0)
})

test('Desk calls give reading time once, without advancing the deadline or resetting on reload', () => {
  const s = dayOne()
  tick(s, 14)
  const job = waiting(s)[0]
  assert.equal(job.due - job.ready, 34)
  const close = s.deadline
  tick(s, job.due - s.elapsed - 1)
  assert.equal(openRequest(s, job.id).due - s.elapsed, 16)
  tick(s, 8)
  const resumed = JSON.parse(JSON.stringify(s))
  assert.equal(openRequest(resumed, job.id).due, job.due)
  assert.equal(resumed.deadline, close)
  assert.ok(serve(resumed, job.id, String(s.f.port), trust, notice))
  tick(s, 9)
  assert.equal(job.status, 'kiosk')
  assert.equal(openRequest(s, job.id), undefined)
})
test('Multiple desk callers arrive apart and get a full turn after reaching the counter', () => {
  const s = newShift({ ...career(), day: 5 })
  openFlight(s)
  tick(s, 14)
  assert.equal(waiting(s).length, 1)
  tick(s, 16)
  assert.equal(waiting(s).length, 3)
  for (const [i, j] of s.jobs.entries()) {
    assert.ok(j.due - j.ready >= 25)
    if (i) assert.ok(j.ready - s.jobs[i - 1].ready > 4)
  }
  const upgraded = dayOne(true)
  tick(upgraded, 14)
  const job = waiting(upgraded)[0]
  assert.equal(job.due - job.ready, 42)
})
