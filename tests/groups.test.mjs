import { assertGroupBags } from './groupBags.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newShift,
  career,
  boarded,
  total,
  manifest,
  openFlight,
  found,
  assist,
  tick,
  missing,
  closeGate,
  trust,
} from '../src/state.js'
import {
  initGroups,
  groupSummary,
  groupAction,
  groupLaneBusy,
  groupUI,
  groupReport,
} from '../src/groups.js'
import { startDuty, prepare, handle, review } from '../src/dispatch.js'

const aurora = (flights = 0) =>
  newShift(
    {
      ...career(),
      day: 3,
      level: 3,
      gates: 2,
      guestDays: 1,
      signed: { aurora: { flights, trust: 65, plan: 'steady' } },
    },
    'aurora',
  )
function assign(s, approval = 'escort', reverse = false) {
  for (const arg of [
    'assign-0-' + (reverse ? 'kai' : 'luz'),
    'priority-0-care',
    'assign-1-' + (reverse ? 'luz' : 'kai'),
    'priority-1-flow',
  ]) {
    assert.ok(groupAction(s, arg), arg)
  }
  if (approval) assert.ok(groupAction(s, 'approve-' + approval))
}
function start(s, search = true) {
  assert.ok(openFlight(s))
  assist(s, 'assist')
  if (search) {
    s.cover = true
    for (const p of missing(s)) found(s, p.id)
  }
}

test('Only Aurora at an expanded airport gets ten additional unique bookings and one manifest', () => {
  for (const s of [
    newShift(),
    newShift(career(), 'aurora'),
    newShift({ ...career(), gates: 2 }, 'pine'),
  ]) {
    assert.equal(total(s), 10)
    assert.deepEqual(groupSummary(s), { count: 0, total: 0, blocked: false })
    assert.equal(groupUI(s, false), '')
    assert.equal(groupAction(s, 'assign-0-luz'), false)
  }
  const s = aurora()
  assert.equal(s.f.gate, 'A2')
  assert.equal(s.ps.length, 10)
  assert.equal(total(s), 20)
  for (const field of ['seat', 'id', 'ref'])
    assert.equal(new Set(manifest(s).map((p) => p[field])).size, 20)
  for (const p of manifest(s)) assert.match(p.seat, /^(?:[1-9]|10)[AB]$/)
  for (const field of ['name', 'zh'])
    assert.equal(new Set(s.groups.people.map((p) => p[field])).size, 10)
  assert.ok(groupSummary(s).blocked)
  assert.ok(groupAction(s, 'skip'))
  assert.equal(s.groups.lesson, false)
  assert.ok(groupAction(s, 'lesson'))
  assert.ok(s.groups.lesson)
  assert.ok(groupAction(s, 'assign-0-luz'))
  assert.equal(groupAction(s, 'assign-1-luz'), false)
  assert.equal(groupAction(s, 'priority-1-flow'), false)
  assert.equal(groupAction(s, 'approve-skip'), false)
  assert.equal(initGroups(s).teams[0].manager, 'luz')
  assert.match(groupUI(s, false), /Eva Soto/)
  assert.match(groupUI(s, true), /伊娃/)
})

test('Two full groups queue and cross the door, stairs and cabin after the base queue clears', () => {
  const s = aurora()
  assign(s)
  start(s)
  const paths = s.groups.people.map(() => new Set())
  for (let frame = 0; frame < 1450 && boarded(s) < 20; frame++) {
    tick(s, 0.1)
    assert.ok(manifest(s).filter((p) => p.state === 'scan').length <= 1)
    for (const [i, p] of s.groups.people.entries()) {
      paths[i].add(p.phase)
      if (p.state === 'aboard') continue
      for (const q of manifest(s)) {
        if (q.id >= p.id || q.state === 'aboard') continue
        assert.ok(Math.hypot(p.x - q.x, p.z - q.z, p.y - (q.y || 0)) > 0.8)
      }
    }
  }
  assert.deepEqual(groupSummary(s), { count: 10, total: 10, blocked: false })
  assert.equal(boarded(s), 20)
  const lastMain = Math.max(...s.ps.map((p) => p.scannedAt))
  for (const [i, p] of s.groups.people.entries()) {
    assert.deepEqual(
      [...paths[i]],
      ['terminal', 'exit', 'apron', 'stairs', 'platform', 'cabin', 'inside'],
    )
    assert.ok(p.scannedAt > lastMain && p.boardedAt > p.scannedAt + 9)
  }
  assert.equal(groupAction(s, 'priority-1-care'), false)
  assert.ok(closeGate(s))
  assert.equal(s.result, null)
  tick(s, s.departure - s.elapsed + 1)
  assert.equal(s.result.totalAboard, 20)
  assert.equal(s.result.totalPassengers, 20)
  assert.equal(s.c.service.helped, 20)
  assert.ok(s.c.service.skills.teams)
  assert.equal(s.result.ledger.groups, 80)
  assert.equal(s.result.review.why, 'escort')
  assert.equal(s.result.review.guest[0], 'Eva Soto')
  assertGroupBags(s)
})

test('Repeat Aurora services split actual bookings between the club and orchestra without filling empty seats', () => {
  for (const [i, booked] of [20, 18, 16, 19, 17].entries()) {
    const s = aurora(i)
    assert.equal(total(s), booked)
    assert.deepEqual(
      manifest(s).map((p) => p.id),
      Array.from({ length: booked }, (_, i) => i),
    )
    assert.equal(new Set(manifest(s).map((p) => p.seat)).size, booked)
    assert.match(groupUI(s, false), new RegExp('Groups · 0/' + (booked - 10)))
    for (const t of s.groups.teams) {
      const party = s.groups.people.filter((p) => p.team === t.id)
      assert.equal(party.length, t.size)
      assert.equal(party[0].id, 10 + t.offset)
      assert.ok(groupAction(s, 'bags-' + t.id))
      const ui = groupUI(s, true)
      for (const p of party) for (const b of p.checked) assert.ok(ui.includes(b.tag))
      assert.ok(groupAction(s, 'bags-' + t.id))
    }
    assign(s)
    start(s)
    tick(s, 159)
    assert.equal(boarded(s), booked)
    for (const t of s.groups.teams)
      assert.ok(groupReport(s, false).includes(t.size + ' / ' + t.size))
    assertGroupBags(s)
  }
})

test('A missing authorization holds only the affected party and the report names all outcomes', () => {
  const s = aurora()
  assign(s, null)
  start(s)
  tick(s, 140)
  assert.ok(groupSummary(s).blocked)
  assert.equal(boarded(s), 15)
  assert.equal(closeGate(s), false)
  assert.equal(s.groups.teams[0].startedAt, null)
  tick(s, 260)
  assert.equal(s.result.totalAboard, 15)
  assert.deepEqual(
    s.groups.people.filter((p) => p.state !== 'aboard').map((p) => p.id),
    [10, 11, 12, 13, 14],
  )
  assertGroupBags(s)
  assert.equal(s.result.review.negative, true)
  assert.equal(s.result.review.why, 'staffing')
  assert.equal(s.result.review.id, 10)
  assert.equal(s.c.service.perfect, 0)
  assert.ok(s.groups.people.slice(0, 5).every((p) => p.reason === 'staffing'))
  const report = groupReport(s, false)
  assert.match(report, /Assistance unconfirmed/)
  for (const p of s.groups.people) assert.ok(report.includes(p.name))
  assert.match(groupReport(s, true), /等待决定/)
  assert.ok(s.result.xp < 100)
})

test('A late primary traveler waits outside the lane during a group, then boards before the next party', () => {
  const s = aurora()
  assign(s)
  start(s, false)
  // Optional desk calls now arrive in waves. Bring the missing traveler
  // back just as the first party starts, whenever the direct queue clears.
  while (s.elapsed < 95 && !groupLaneBusy(s)) tick(s, 0.25)
  assert.ok(groupLaneBusy(s))
  const p = missing(s)[0]
  s.cover = true
  found(s, p.id)
  const saved = JSON.parse(JSON.stringify(s))
  tick(s, 6)
  assert.ok(p.scannedAt == null)
  assert.ok(groupLaneBusy(s))
  tick(s, 100)
  tick(saved, 106)
  assert.equal(boarded(saved), 20)
  assert.equal(boarded(s), 20)
  assert.ok(p.scannedAt > s.groups.people[4].scannedAt)
  assert.ok(p.scannedAt < s.groups.people[5].scannedAt)
  assert.deepEqual(saved.c.trust, s.c.trust)
  assert.deepEqual(
    saved.groups.people.map((p) => p.reason),
    s.groups.people.map((p) => p.reason),
  )
})

test('Active crew holds block group release. Final manifest review requires everyone aboard.', () => {
  const s = aurora()
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  prepare(s, 'ramp')
  prepare(s, 'cabin')
  assign(s, 'brief')
  start(s)
  tick(s, 60)
  assert.ok(s.dispatch.blocked)
  assert.equal(review(s), false)
  assert.equal(s.groups.teams[0].startedAt, null)
  assert.ok(handle(s, 'record', trust))
  tick(s, 143)
  assert.equal(boarded(s), 20)
  assert.equal(closeGate(s), false)
  assert.ok(review(s))
  assert.ok(closeGate(s))
})

test('Manager skill and assisted briefing are applied to the actual scanning timeline', () => {
  const timing = (support, reverse) => {
    const s = aurora()
    assign(s, support, reverse)
    start(s)
    tick(s, 153)
    assert.equal(boarded(s), 20)
    return s.groups.teams[0]
  }
  const escort = timing('escort', false),
    printed = timing('brief', false),
    swapped = timing('escort', true)
  assert.ok(printed.completedAt > escort.completedAt + 3)
  assert.ok(swapped.completedAt > escort.completedAt + 2)
  assert.ok(printed.gain > escort.gain)
})

test('Cutoff finishes the walk for cleared travelers and never grants a scan to a waiting traveler', () => {
  const s = aurora()
  assign(s)
  start(s)
  while (s.elapsed < 110 && s.groups.people[1].scannedAt == null) tick(s, 0.25)
  const admitted = s.groups.people.filter((p) => p.scannedAt != null).length
  assert.ok(admitted > 0 && admitted < 5)
  s.deadline = s.elapsed + 0.01
  s.departure = s.deadline + 36
  tick(s, 70)
  assert.equal(groupSummary(s).count, admitted)
  for (const p of s.groups.people) {
    if (p.scannedAt == null) assert.equal(p.reason, 'cutoff')
    else assert.ok(p.boardedAt > p.scannedAt)
  }
})
