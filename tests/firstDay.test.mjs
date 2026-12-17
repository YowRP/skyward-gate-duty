import test from 'node:test'
import assert from 'node:assert/strict'
import { newShift, openFlight, tick, boarded, career } from '../src/state.js'
import { startDuty, prepare, prepared } from '../src/dispatch.js'
import {
  firstDemo,
  startDemo,
  stepDuty,
  tipForProgress,
  atComputer,
  deskRoute,
} from '../src/firstDay.js'
import { practiceStep, stuckPrompt } from '../src/fieldDevice.js'
import { lessons } from '../src/lessons.js'
const saved = (s) => JSON.parse(JSON.stringify(s))
function induction() {
  const s = newShift()
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  assert.equal(prepare(s, 'cabin'), false)
  assert.ok(prepare(s, 'ramp'))
  assert.equal(prepare(s, 'ramp'), false)
  assert.equal(openFlight(s), false)
  tick(s, 1.4)
  assert.ok(prepare(s, 'cabin'))
  assert.equal(openFlight(s), false)
  return s
}
test('A1 clearance waits for separate crew responses and resumes pending work exactly once', () => {
  const s = saved(induction())
  assert.ok(!prepared(s))
  tick(s, 0.4)
  assert.ok(!prepared(s))
  tick(s, 0.7)
  assert.ok(prepared(s))
  assert.ok(openFlight(s))
  assert.ok(!openFlight(s))
  const experienced = newShift({ ...career(), level: 5, day: 5 })
  experienced.checkIn = 'waiting'
  startDuty(experienced)
  assert.equal(experienced.dispatch.ramp, true)
  assert.equal(experienced.dispatch.cabin, false)
  assert.ok(!openFlight(experienced))
})
function demo() {
  const s = induction()
  tick(s, 1.4)
  openFlight(s)
  startDemo(s)
  return s
}
test('Mina protects only the first scanner demonstration. An open passenger record immediately releases the clock', () => {
  const s = demo()
  stepDuty(s, 1, null, tick)
  assert.equal(firstDemo(s), true)
  assert.ok(Math.abs(s.deadline - s.elapsed - 240) < 1e-6)
  const r = saved(s)
  stepDuty(r, 6, 'person', tick)
  assert.equal(firstDemo(r), false)
  assert.ok(Math.abs(r.deadline - r.elapsed - 234) < 1e-6)
  stepDuty(r, 5, null, tick)
  assert.ok(Math.abs(r.deadline - r.elapsed - 229) < 1e-6)
  s.c.learned = { firstScan: true }
  stepDuty(s, 4, null, tick)
  assert.equal(firstDemo(s), false)
  assert.ok(Math.abs(s.deadline - s.elapsed - 236) < 1e-6)
})
test('The real scan ends the demonstration even across a long render frame and keeps the ten identities', () => {
  const a = demo(),
    b = saved(a)
  stepDuty(a, 6, null, tick)
  for (let i = 0; i < 60; i++) stepDuty(b, 0.1, null, tick)
  assert.equal(firstDemo(a), false)
  assert.ok(a.ps.some((p) => p.scannedAt != null))
  assert.ok(Math.abs(a.deadline - b.deadline) < 0.12)
  assert.equal(a.ps.length, 10)
  assert.equal(boarded(a), 0)
  assert.ok(Math.abs(a.departure - a.deadline - 36) < 1e-6)
  stepDuty(a, 640, null, tick)
  assert.ok(a.result)
  assert.equal(a.result.training, 'pending')
})
test('First-day help waits through movement, offers one invitation and lets the player choose', () => {
  const game = { s: newShift() }
  let calls = 0
  const wait = (t, moving = false) => stuckPrompt(game, t, moving, () => calls++)
  wait(0)
  wait(24000, true)
  wait(29000)
  wait(47000)
  wait(71000)
  assert.equal(calls, 1)
  assert.equal(tipForProgress(game.s, null), 'desk')
  const [x, z] = deskRoute('desk')
  game.s.pose = { x, z }
  assert.ok(atComputer(game.s))
  assert.equal(tipForProgress(game.s, null), 'flightList')
  game.panel = 'desk'
  wait(72000)
  wait(96000)
  assert.equal(calls, 2)
  game.s.guided = false
  wait(121000)
  assert.equal(calls, 2)
})
test('Staff-device exercises have paired captions and responses for both actions, including decisions', () => {
  const ids = new Set()
  for (const [id, en, zh, a, b] of lessons) {
    assert.ok(!ids.has(id), id)
    ids.add(id)
    assert.ok(en && zh && a && b, id)
    const e = practiceStep(id, (x) => x),
      c = practiceStep(id, (_, y) => y)
    if (e) {
      assert.equal(e.length, c.length)
      assert.ok(e.length === 3 || e.length === 5)
      for (let i = 1; i < e.length; i++) {
        assert.ok(e[i])
        assert.match(c[i], /[\u3400-\u9FFF]/u)
      }
    }
  }
  for (const id of ['radioOrder', 'expand', 'terms', 'stamp'])
    assert.equal(practiceStep(id, (x) => x).length, 5)
})
