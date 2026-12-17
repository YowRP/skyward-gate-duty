import test from 'node:test'
import assert from 'node:assert/strict'
import { internationalPractice } from './flightFixture.mjs'
import { groupAction, groupReport, groupUI, groupSummary } from '../src/groups.js'
import { manifest, boarded, tick, openFlight, trust, closeGate } from '../src/state.js'
import { handle, prepare, review } from '../src/dispatch.js'
import { assertGroupBags } from './groupBags.mjs'

const act = (s, arg) => assert.ok(groupAction(s, arg), arg)
function flight({ renewal = false, legacy = false } = {}) {
  const s = internationalPractice()
  if (renewal) s.f.connection = true
  if (legacy) {
    delete s.groups.rush
    for (const p of s.groups.people) delete p.inbound
  }
  for (const [i, m] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries())
    act(s, 'assign-' + i + '-' + m)
  act(s, 'approve-escort')
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  return s
}
function at(s, seconds) {
  assert.ok(seconds >= s.elapsed)
  tick(s, seconds - s.elapsed)
}

test('B1 starts three timed exceptions. The direct lane and individual manager stations remain independent.', () => {
  const s = flight()
  assert.equal(s.deadline - s.openAt, 210)
  assert.equal(groupAction(s, 'seat-aisle'), false)
  assert.equal(groupAction(s, 'catch-mina'), false)
  at(s, 24.99)
  assert.equal(s.groups.rush.seats, null)
  at(s, 25)
  assert.equal(groupSummary(s).pending, 'seating')
  assert.match(groupUI(s, false), /Ning Yu/)
  assert.match(groupUI(s, true), /余宁/)
  at(s, 42)
  assert.equal(s.groups.fault.at, 42)
  assert.equal(groupSummary(s).pending, 'fault')
  assert.ok(s.dispatch.blocked)
  at(s, 52)
  assert.equal(s.groups.rush.late.at, 52)
  assert.equal(s.groups.teams[1].released, 6)
  const UI = groupUI(s, false)
  for (const k of ['seating', 'fault', 'catchup']) assert.ok(UI.includes('focus-' + k))
  act(s, 'focus-catchup')
  assert.match(groupUI(s, false), /8 late arrivals/)
  assert.equal(groupSummary(s).pending, 'catchup')
  at(s, 165)
  assert.equal(s.groups.teams[1].released, 6)
  assert.equal(s.groups.teams[2].released, 14)
  assert.equal(s.groups.teams[4].released, 22)
  assert.equal(s.groups.rush.seats.lost, 2)
  assert.equal(s.groups.rush.late.lost, 2)
  assert.equal(closeGate(s), false)
})

test('B seats only change on a valid player decision. Both choices produce adjacent seats with 120 unique bookings.', () => {
  for (const option of ['aisle', 'window']) {
    const s = flight()
    at(s, 30)
    const original = manifest(s).map((p) => p.seat)
    assert.equal(groupAction(s, 'seat-mina'), false)
    assert.equal(groupAction(s, 'seat-split'), false)
    const row = manifest(s).slice(38, 42)
    row[2].assistance = true
    assert.equal(groupAction(s, 'seat-' + option), false)
    delete row[2].assistance
    assert.deepEqual(
      manifest(s).map((p) => p.seat),
      original,
    )
    act(s, 'seat-' + option)
    assert.equal(groupAction(s, 'seat-window'), false)
    const updated = manifest(s).map((p) => p.seat)
    assert.equal(new Set(updated).size, 120)
    assert.deepEqual(updated.slice(38, 40).sort(), option === 'aisle' ? ['7D', '7E'] : ['7E', '7F'])
    for (let i = 0; i < 120; i++) if (i < 38 || i > 41) assert.equal(original[i], updated[i])
    assert.equal(s.groups.rush.seats.finishedAt, undefined)
    assert.equal(s.groups.rush.seats.bonus, 0)
    at(s, 86)
    assert.equal(row[0].state, 'aboard')
    assert.equal(row[1].state, 'aboard')
    assert.equal(s.groups.rush.seats.bonus, option === 'window' ? 2 : 0)
    assert.ok(groupReport(s, false).includes(row[0].seat))
  }
})

test('Mina can cover one routine recovery. A conflicting trip, search or gate duty prevents reassignment.', () => {
  const s = flight()
  at(s, 52)
  const r = s.groups.rush
  s.cover = true
  assert.equal(groupAction(s, 'repair-mina'), false)
  s.cover = false
  s.cases.dispatch = { until: s.elapsed + 20 }
  assert.equal(groupAction(s, 'catch-mina'), false)
  delete s.cases.dispatch
  s.neighbor.sentAt = s.neighbor.elapsed - 15
  assert.equal(groupAction(s, 'repair-mina'), false)
  delete s.neighbor.sentAt
  act(s, 'repair-mina')
  assert.equal(r.minaTeam, 3)
  assert.equal(r.minaUntil, 88)
  assert.equal(groupAction(s, 'catch-mina'), false)
  assert.equal(r.seats.choice, null)
  assert.equal(r.late.choice, null)
  act(s, 'seat-aisle')
  assert.ok(handle(s, 'stow', trust))
  at(s, 88)
  assert.equal(r.minaTeam, null)
  act(s, 'catch-mina')
  assert.equal(r.minaTeam, 2)
  at(s, 209)
  assert.equal(boarded(s), 120)
  assert.ok(review(s))
  assert.ok(closeGate(s))
  assert.equal(r.seats.recovered, r.seats.lost)
  assert.equal(r.late.recovered, r.late.lost)
  assert.match(groupReport(s, true), /米娜/)
})

test('The shuttle eight remain inbound until arrival, authorization and the walk to C. Alternate transfer requires no double approval.', () => {
  for (const renewal of [false, true]) {
    const s = flight({ renewal })
    const eight = s.groups.people.filter((p) => p.inbound)
    assert.equal(eight.length, 8)
    act(s, 'view-2')
    assert.match(groupUI(s, false), /On shuttle/)
    at(s, 30)
    act(s, 'seat-window')
    assert.ok(handle(s, 'tag', trust))
    at(s, 42)
    act(s, renewal ? 'transfer-cards' : 'repair-borrow')
    assert.ok(eight.every((p) => p.arrivedAt == null && p.startedAt == null))
    at(s, 52)
    if (!renewal) act(s, 'catch-mina')
    assert.equal(groupAction(s, 'catch-express'), false)
    assert.ok(eight.every((p) => p.arrivedAt === 52 && p.startedAt == null))
    at(s, 69.99)
    assert.ok(eight.every((p) => p.startedAt == null))
    at(s, 209)
    assert.ok(eight.every((p) => p.startedAt >= 70 && p.boardedAt > p.scannedAt))
    assert.equal(boarded(s), 120)
  }
})

test('A delayed answer costs trust until boarding. Large frames, new saves and an in-progress Mina assignment preserve state.', () => {
  const s = flight()
  at(s, 55)
  assert.ok(handle(s, 'stow', trust))
  act(s, 'repair-mina')
  const duplicate = JSON.parse(JSON.stringify(s))
  for (const [run, step] of [
    [s, 99],
    [duplicate, 0.14],
  ]) {
    const job = run.groups.rush.seats
    act(run, 'seat-aisle')
    assert.equal(job.lost, 2)
    assert.equal(job.recovered, 0)
    act(run, 'catch-express')
    while (run.elapsed < 209) tick(run, Math.min(209 - run.elapsed, step))
    assert.equal(job.recovered, 2)
    assert.equal(run.groups.rush.minaTeam, null)
    assert.equal(boarded(run), 120)
    assert.ok(review(run))
    assert.ok(closeGate(run))
    tick(run, 500)
    assert.equal(run.result.totalAboard, 120)
    const archive = run.c.album.at(-1)
    assert.equal(archive.people.find((p) => p.id === 38).seat, '7E')
  }
  assert.deepEqual(s.groups.rush, duplicate.groups.rush)
  assert.deepEqual(s.c.trust, duplicate.c.trust)
})

test('Unanswered pressure cases carry the held booking and baggage identities through debrief.', () => {
  for (const missed of ['seats', 'late']) {
    const s = flight()
    at(s, 30)
    if (missed !== 'seats') act(s, 'seat-aisle')
    assert.ok(handle(s, 'stow', trust))
    at(s, 52)
    act(s, 'repair-mina')
    if (missed !== 'late') act(s, 'catch-express')
    tick(s, 650)
    const reason = missed === 'seats' ? 'seatWait' : 'lateGroup'
    const affected = manifest(s).filter((p) => p.reason === reason)
    assert.equal(affected.length, missed === 'seats' ? 16 : 8)
    assert.ok(affected.every((p) => p.scannedAt == null))
    assertGroupBags(s)
    assert.equal(s.result.review.why, reason)
    assert.equal(s.result.totalAboard, 120 - affected.length)
  }
})

test('An ongoing B1 save without rush retains its old clock, original seats and one disruption.', () => {
  const s = flight({ legacy: true })
  assert.equal(s.deadline - s.openAt, 300)
  at(s, 52)
  assert.ok(!s.notice.some((n) => ['lateParty', 'familySeats'].includes(n.key)))
  assert.ok(handle(s, 'stow', trust))
  assert.equal(groupAction(s, 'repair-mina'), false)
  act(s, 'repair-tech')
  at(s, 242)
  assert.equal(boarded(s), 120)
  assert.equal(manifest(s)[38].seat, '7C')
  assert.match(groupReport(s, false), /D requested/)
})

test('B1 feedback follows the accepted choice, survives language changes and guides the next real decision', () => {
  const s = internationalPractice()
  assert.match(groupUI(s, false), /Choose a manager/)
  assert.doesNotMatch(groupUI(s, false), /pxResult/)
  for (const [i, manager] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries()) {
    act(s, 'assign-' + i + '-' + manager)
    assert.match(groupUI(s, false), /pxResult.*Skill match/)
    assert.match(groupUI(s, true), /专长匹配 · 每人 5 秒/)
    const prior = s.groups.receipt
    assert.equal(groupAction(s, 'assign-' + i + '-kai'), false)
    assert.equal(s.groups.receipt, prior)
  }
  assert.match(groupUI(s, false), /pxResult.*Luca.*pxReason.*May/)
  act(s, 'approve-brief')
  assert.match(groupUI(s, true), /林女士安排书面指引/)
  assert.ok(s.c.pacificaLesson)
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  // A career that already knows how to assign managers may never have
  // encountered the queue incidents before.
  s.groups.lesson = false
  at(s, 25)
  assert.match(groupUI(s, false), /pxReason.*line wait/)
  act(s, 'seat-window')
  assert.match(groupUI(s, false), /pxResult.*7E \+ 7F.*16s/)
  act(s, 'skip')
  at(s, 42)
  assert.doesNotMatch(groupUI(s, true), /pxReason/)
  assert.match(groupUI(s, true), /group:lesson/)
  act(s, 'lesson')
  assert.match(groupUI(s, true), /pxReason.*D 队等候/)
  act(s, 'repair-mina')
  assert.match(groupUI(s, false), /Reader back in .*12s/)
  const saved = JSON.parse(JSON.stringify(s))
  at(saved, 46)
  assert.match(groupUI(saved, true), /扫码器恢复倒计时 .*8s/)
  at(saved, 52)
  assert.match(groupUI(saved, true), /pxReason.*支援其他队/)
  act(saved, 'catch-express')
  assert.match(groupUI(saved, false), /Desk checking 8.*30s/)
  assert.match(groupUI(saved, true), /柜台核验 8 人/)
})

test('Manually skipping B1 guidance keeps real feedback and can be reversed without choosing an answer', () => {
  const s = flight()
  act(s, 'skip')
  at(s, 52)
  act(s, 'repair-borrow')
  assert.match(groupUI(s, false), /pxFeedback.*Reader back in .*6s/)
  assert.doesNotMatch(groupUI(s, true), /pxReason/)
  assert.equal(groupSummary(s).pending, 'seating')
  act(s, 'lesson')
  assert.equal(s.c.pacificaTipsOff, false)
  assert.match(groupUI(s, false), /pxReason/)
  assert.equal(s.groups.rush.seats.choice, null)
  assert.equal(s.groups.rush.late.choice, null)
  assert.equal(s.elapsed, 52)
})

import { reserveOpen, sendReserve, rushPose, dutyLabel } from '../src/reserve.js'

test('On a late repair, the player can rescue two real bookings by sending Mina to the congested lane', () => {
  const s = flight()
  at(s, 27)
  assert.ok(handle(s, 'stow', trust))
  act(s, 'seat-aisle')
  at(s, 53)
  act(s, 'catch-express')
  at(s, 99.9)
  assert.ok(!reserveOpen(s))
  at(s, 100)
  act(s, 'repair-tech')
  assert.ok(reserveOpen(s))
  const normal = structuredClone(s)
  assert.ok(sendReserve(normal, 'stay'))
  assert.ok(sendReserve(s, '3'))
  assert.ok(!sendReserve(s, '1'))
  at(s, 106)
  assert.equal(rushPose(s)[3], 'Walk')
  const restored = JSON.parse(JSON.stringify(s))
  at(restored, 114)
  assert.notEqual(rushPose(restored)[3], 'Walk')
  assert.equal(restored.groups.rush.reserve.checks, 0)
  at(restored, 158)
  assert.equal(rushPose(restored), null)
  for (const f of [normal, s, restored]) at(f, 350)
  assert.equal(normal.result.totalAboard, 118)
  const missed = manifest(normal).filter((p) => p.state !== 'aboard')
  assert.equal(missed.length, 2)
  assertGroupBags(normal)
  assert.equal(s.result.totalAboard, 120)
  assert.equal(restored.result.totalAboard, 120)
  assert.deepEqual(restored.groups.rush.reserve, s.c.album.at(-1).rush.reserve)
  assert.equal(s.groups.rush.reserve.checks, 4)
  assert.match(
    dutyLabel(s, (en) => en),
    /D · 4/,
  )
  for (const { id } of missed) assert.ok(manifest(s).find((p) => p.id === id).boardedAt)
})

test('Extra cover cannot be double-booked, sent to an unstaffed line or assigned after the window closes', () => {
  const s = flight()
  at(s, 100)
  const g = s.groups
  assert.ok(reserveOpen(s))
  s.cover = true
  assert.ok(!sendReserve(s, '2'))
  s.cover = false
  g.teams[2].manager = null
  assert.ok(!sendReserve(s, '2'))
  assert.ok(!sendReserve(s, '-1'))
  at(s, 145)
  assert.ok(!reserveOpen(s))
  assert.ok(!sendReserve(s, '3'))
  assert.equal(g.rush.reserve.choice, null)
})
