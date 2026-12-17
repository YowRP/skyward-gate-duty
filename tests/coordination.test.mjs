import { test } from 'node:test'
import assert from 'node:assert/strict'
import { newShift, career, openFlight, tick, settle, boarded, nextDuty } from '../src/state.js'
import { coordinate, away, ensureRoster, supportPose, advanceRoster } from '../src/coordination.js'
import { claim } from '../src/career.js'

const pair = () =>
  newShift(
    { ...career(), day: 3, level: 3, xp: 200, gates: 2, guestDays: 2, bought: ['gate'] },
    false,
    'A1',
  )
test('The other crew boards while the assigned desk is still preparing. Pause, cover and the load remain separate.', () => {
  const s = pair()
  assert.ok(coordinate(s, 'send'))
  assert.equal(coordinate(s, 'keep'), false)
  tick(s, 14)
  assert.equal(away(s), true)
  assert.ok(supportPose(s)[0] > 24)
  tick(s, 30)
  assert.equal(away(s), false)
  assert.equal(s.neighbor.expedite, false)
  assert.ok(s.neighbor.verified > 0)
  assert.ok(s.neighbor.verified < 10)
  const checked = s.neighbor.verified
  tick(s, 90)
  assert.equal(s.neighbor.verified, checked)
  assert.equal(s.neighbor.departures,1)
  assert.equal(s.neighbor.stage,'unloading')
  assert.equal(boarded(s.neighbor), 0)
  assert.equal(boarded(s), 0)
  assert.equal(s.c.credits, 0)
  assert.equal(s.stage, 'arrival')
})
test('Advance both clocks across staff travel and save. Unrelated contracts and unearned passenger XP are untouched.', () => {
  const s = pair(),
    other = pair()
  for (const a of [s, other]) {
    openFlight(a)
    tick(a, 7)
    assert.ok(coordinate(a, 'send'))
  }
  tick(s, 132)
  tick(other, 17)
  const saved = JSON.parse(JSON.stringify(other))
  ensureRoster(saved)
  for (let i = 0; i < 115; i++) tick(saved, 1)
  assert.deepEqual(saved.neighbor, s.neighbor)
  assert.equal(s.c.xp, 200)
  assert.equal(s.neighbor.income, 18)
  assert.equal(s.c.credits, 0)
  s.ps.forEach((p) => (p.state = 'aboard'))
  settle(s)
  const before = s.c.credits
  assert.equal(s.result.ledger.adjacent, 18)
  assert.equal(
    before,
    Object.values(s.result.ledger).reduce((a, b) => a + b, 0),
  )
  assert.equal(s.c.service.helped, 10)
  assert.equal(s.c.service.dual, 1)
  settle(s)
  assert.equal(s.c.credits, before)
  assert.equal(claim(s, 'dual'), 55)
  assert.equal(claim(s, 'dual'), 0)
  const next = nextDuty(s)
  assert.equal(next.neighbor.elapsed, 0)
  assert.notEqual(next.neighbor.f.gate, next.f.gate)
})
test('A declined request leaves cover available. A debrief before the second departure earns no movement fee.', () => {
  const s = pair()
  assert.equal(coordinate(s, 'keep'), true)
  assert.equal(away(s), false)
  advanceRoster(s, 25)
  assert.equal(coordinate(s, 'send'), false)
  settle(s)
  assert.ok(!s.result.ledger.adjacent)
  assert.equal(s.neighbor.income, 0)
  assert.equal(claim(s, 'dual'), 0)
})
test('An old two-gate save can be resumed without starting a second clock or charging twice', () => {
  const s = pair()
  delete s.neighbor
  s.elapsed = 40
  ensureRoster(s)
  const n = s.neighbor
  assert.equal(n.elapsed, 40)
  assert.equal(n.stage, 'boarding')
  ensureRoster(s)
  assert.equal(s.neighbor, n)
})
