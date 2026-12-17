import test from 'node:test'
import assert from 'node:assert/strict'
import { groupSummary, groupUI, groupAction, groupReport } from '../src/groups.js'
import { internationalPractice } from './flightFixture.mjs'
import { handle, prepare, review, startDuty } from '../src/dispatch.js'
import {
  newShift,
  manifest,
  boarded,
  total,
  tick,
  openFlight,
  trust,
  closeGate,
} from '../src/state.js'
import { groupPose, queueAtReader } from '../src/internationalMotion.js'
import { assertGroupBags } from './groupBags.mjs'

const ideal = ['luz', 'noor', 'kai', 'rui', 'luca']
const act = (s, key) => assert.ok(groupAction(s, key), key)
function assign(s, managers = ideal, approval = 'escort') {
  for (const [id, manager] of managers.entries()) act(s, 'assign-' + id + '-' + manager)
  if (approval) act(s, 'approve-' + approval)
}
function activeFlight(managers, approval) {
  const s = internationalPractice()
  assign(s, managers, approval)
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  return s
}
function reachFault(s) {
  tick(s, 32)
  assert.ok(s.dispatch.blocked)
  assert.ok(handle(s, s.f.connection ? 'wait' : 'stow', trust))
  act(s, 'seat-aisle')
  tick(s, 10)
  assert.equal(groupSummary(s).pending, 'fault')
}

test('B1 lists 120 people with 120 distinct seats and 110 named manager bookings in both languages', () => {
  const s = internationalPractice()
  assert.equal(s.f.gate, 'B1')
  assert.equal(total(s), 120)
  for (const key of ['seat', 'id', 'ref'])
    assert.equal(new Set(manifest(s).map((p) => p[key])).size, 120)
  for (const key of ['name', 'zh'])
    assert.equal(new Set(s.groups.people.map((p) => p[key])).size, 110)
  for (const p of manifest(s)) assert.equal(p.seat, 1 + Math.floor(p.id / 6) + 'ABCDEF'[p.id % 6])
  for (const t of s.groups.teams) {
    act(s, 'view-' + t.id)
    const members = s.groups.people.filter((p) => p.team === t.id)
    assert.equal(members.length, 22)
    const en = groupUI(s, false)
    const zh = groupUI(s, true)
    for (const p of members) {
      assert.ok(en.includes(p.name) && en.includes(p.ref))
      assert.ok(zh.includes(p.zh) && zh.includes(p.ref))
    }
  }
  act(s, 'overview')
  act(s, 'skip')
  assert.doesNotMatch(groupUI(s, false), /Choose a manager/)
  act(s, 'lesson')
  assert.match(groupUI(s, true), /选择主管/)
})

test('Variable Pacifica bookings drive the group cards, movement, seat swap, late eight and final count', () => {
  for (const [prior, booked] of [120, 104, 116, 96, 112, 108].entries()) {
    const c = internationalPractice().c
    c.signed.pacifica.flights = prior
    const s = newShift(c, 'pacifica')
    s.checkIn = 'waiting'
    assert.ok(startDuty(s))
    const g = s.groups
    assert.equal(total(s), booked)
    assert.equal(groupSummary(s).total, booked - 10)
    assert.deepEqual(
      manifest(s).map((p) => p.id),
      Array.from({ length: booked }, (_, i) => i),
    )
    assert.equal(new Set(g.people.map((p) => p.name)).size, booked - 10)
    assert.equal(new Set(g.people.map((p) => p.look)).size, booked - 10)
    for (const p of g.people) assert.equal(Math.floor(p.look / 22), p.team)
    assert.equal(g.people.filter((p) => groupPose(g, p, 0).outside).length, 8)
    for (const t of g.teams) {
      const party = g.people.filter((p) => p.team === t.id)
      assert.equal(party[0].id, 10 + t.offset)
      assert.equal(party.length, t.size)
      assert.equal(queueAtReader(g, t.id, 0), 1)
      assert.ok(party.some((p) => groupPose(g, p, 0).x > 12))
      act(s, 'view-' + t.id)
      const ui = groupUI(s, false)
      assert.equal((ui.match(/class="pxRecord/g) || []).length, t.size)
      for (const p of party) {
        assert.ok(ui.includes(p.ref))
        for (const b of p.checked) assert.ok(ui.includes(b.tag))
      }
      act(s, 'overview')
    }
    assign(s)
    assert.ok(prepare(s, 'cabin'))
    assert.ok(openFlight(s))
    reachFault(s)
    assert.equal(manifest(s)[38].seat, '7E')
    assert.equal(new Set(manifest(s).map((p) => p.seat)).size, booked)
    if (s.f.connection) act(s, 'transfer-cards')
    else act(s, 'repair-tech')
    tick(s, 10)
    if (!s.f.connection) act(s, 'catch-mina')
    const saved = JSON.parse(JSON.stringify(s))
    tick(saved, 155)
    assert.equal(boarded(saved), booked)
    assert.equal(saved.groups.people.filter((p) => p.inbound && p.startedAt >= 70).length, 8)
    assert.ok(saved.groups.rush.late.finishedAt)
    for (const t of saved.groups.teams) {
      assert.equal(t.size, t.released)
      assert.ok(t.completedAt)
      assert.ok(groupReport(saved, false).includes(t.size + '/' + t.size))
    }
    assert.ok(review(saved))
    assert.ok(closeGate(saved))
    tick(saved, 100)
    assert.equal(saved.result.totalPassengers, booked)
    assert.equal(saved.result.totalAboard, booked)
    assertGroupBags(saved)
  }
})

test('The player can change managers before release, with no duplicates or bypass of passenger help', () => {
  const s = internationalPractice()
  assert.equal(groupSummary(s).pending, 'assign')
  assert.equal(groupAction(s, 'approve-escort'), false)
  assert.equal(groupAction(s, 'repair-tech'), false)
  act(s, 'assign-0-kai')
  assert.equal(groupAction(s, 'assign-2-kai'), false)
  act(s, 'view-0')
  assert.match(groupUI(s, false), /Change manager/)
  act(s, 'release-0')
  assign(s, ideal, null)
  assert.equal(groupSummary(s).pending, 'support')
  assert.match(groupUI(s, false), /May Lim/)
  assert.match(groupUI(s, true), /林美玉/)
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  reachFault(s)
  act(s, 'repair-borrow')
  tick(s, 10)
  act(s, 'catch-express')
  tick(s, 155)
  assert.equal(s.groups.teams[0].released, 0)
  assert.equal(groupAction(s, 'release-1'), false)
  assert.equal(boarded(s), 98)
  assert.equal(closeGate(s), false)
  tick(s, 700)
  assert.equal(s.result.totalAboard, 98)
  assert.equal(s.result.review.why, 'staffing')
  assert.equal(s.result.review.id, 10)
  assert.deepEqual(
    s.groups.people.filter((p) => p.state !== 'aboard').map((p) => p.id),
    Array.from({ length: 22 }, (_, i) => 10 + i),
  )
  assertGroupBags(s)
})

test('A short B1 connection returns only the late eight’s tagged pieces, including after resume', () => {
  const c = internationalPractice().c
  c.signed.pacifica.flights = 1
  const s = newShift(c, 'pacifica')
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  assign(s)
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  reachFault(s)
  const transfer = s.groups.people.filter((p) => p.inbound)
  assert.equal(transfer.length, 8)
  assert.ok(transfer.some((p) => p.checked.length === 0))
  assert.ok(transfer.some((p) => p.checked.length > 1))
  const tags = transfer.flatMap((p) => p.checked.map((b) => b.tag))
  tick(s, s.deadline - s.elapsed + 16)
  assert.deepEqual(
    s.noShows,
    transfer.map((p) => p.id),
  )
  assert.ok(s.offload.automatic)
  const resumed = JSON.parse(JSON.stringify(s))
  tick(resumed, resumed.departure - resumed.elapsed + 1)
  const returned = manifest(resumed).flatMap((p) =>
    p.checked.filter((b) => b.status === 'cart').map((b) => b.tag),
  )
  assert.deepEqual(returned, tags)
  assert.equal(resumed.result.totalAboard, 96)
  assert.equal(resumed.result.totalPassengers, 104)
  assert.equal(resumed.result.baggage.returned, tags.length)
  assertGroupBags(resumed)
})

test('Paused direct lane does not lock express work. One timed fault freezes only D.', () => {
  const s = activeFlight()
  tick(s, 26)
  act(s, 'seat-aisle')
  tick(s, 15.9)
  assert.equal(s.dispatch.kind, 'bags')
  assert.ok(s.dispatch.blocked)
  assert.equal(groupSummary(s).pending, null)
  assert.ok(groupSummary(s).count > 0)
  tick(s, 0.1)
  assert.equal(groupSummary(s).pending, 'fault')
  assert.match(groupUI(s, false), /Reader offline/)
  assert.match(groupUI(s, true), /扫码器离线/)
  const before = s.groups.teams.map((t) => t.released)
  tick(s, 34)
  assert.equal(s.notice.filter((x) => x.key === 'readerFault').length, 1)
  for (const t of s.groups.teams) assert.equal(t.released > before[t.id], t.id !== 3)
  assert.ok(handle(s, 'tag', trust))
  act(s, 'catch-express')
  tick(s, 620)
  const missed = s.groups.people.filter((p) => p.state !== 'aboard')
  assert.ok(missed.length > 0 && missed.length < 22)
  assert.ok(missed.every((p) => p.team === 3 && p.reason === 'reader' && p.scannedAt == null))
  assert.equal(s.result.totalAboard, 120 - missed.length)
  assertGroupBags(s)
  assert.equal(s.result.review.why, 'reader')
  assert.equal(s.result.review.id, missed[0].id)
  assert.match(groupReport(s, false), /reader stayed offline/)
})

test('Both fixes restore D. A shared reader costs E time and a technician delays D instead.', () => {
  const times = ['tech', 'borrow'].map((choice) => {
    const s = activeFlight()
    reachFault(s)
    act(s, 'repair-' + choice)
    assert.equal(groupAction(s, 'repair-tech'), false)
    tick(s, 10)
    act(s, 'catch-express')
    tick(s, 155)
    assert.equal(boarded(s), 120)
    return s.groups.teams.map((t) => t.completedAt)
  })
  assert.ok(times[0][3] > times[1][3])
  assert.ok(times[0][4] < times[1][4])
})

test('Manager skills and briefing change release times. Saved work resumes through cabin entry, final checks and pay.', () => {
  const slow = activeFlight(['noor', 'kai', 'luz', 'rui', 'luca'], 'brief')
  const fast = activeFlight()
  for (const s of [slow, fast]) reachFault(s)
  assert.ok(slow.groups.people[0].startedAt > fast.groups.people[0].startedAt)
  const saved = JSON.parse(JSON.stringify(fast))
  for (const s of [slow, fast, saved]) {
    assert.equal(groupSummary(s).pending, 'fault')
    act(s, 'repair-tech')
    tick(s, 10)
    act(s, 'catch-express')
    tick(s, 156)
    const group = s.groups.people
    for (const p of group) {
      assert.equal(p.state, 'aboard')
      assert.equal(p.scannedAt, p.scanStart + p.scanTime)
      assert.equal(p.boardedAt, p.scannedAt + p.passingTime)
    }
    const scans = group.map((p) => p.scannedAt).sort((a, b) => a - b)
    assert.ok(scans.slice(1).every((at, i) => at - scans[i] >= 1.15))
    assert.equal(closeGate(s), false)
    assert.ok(review(s))
    assert.ok(closeGate(s))
    tick(s, s.departure - s.elapsed + 1)
    const r = s.result
    assert.equal(r.totalAboard, 120)
    assert.equal(r.totalPassengers, 120)
    assert.equal(r.review.why, s.groups.support)
    assertGroupBags(s)
    assert.equal(s.c.album.at(-1).people.length, 120)
    const en = groupReport(s, false),
      zh = groupReport(s, true)
    for (const p of group) assert.ok(en.includes(p.name) && zh.includes(p.zh))
  }
  assert.ok(slow.groups.teams[2].completedAt > fast.groups.teams[2].completedAt)
  assert.deepEqual(saved.groups, fast.groups)
  assert.deepEqual(saved.result, fast.result)
  assert.deepEqual(saved.c.credits, fast.c.credits)
})

test('A cutoff admits only those who completed scans. The rest keep their own outcome and bag tag.', () => {
  const s = activeFlight()
  reachFault(s)
  act(s, 'repair-tech')
  tick(s, 10)
  act(s, 'catch-express')
  tick(s, 80)
  assert.ok(s.groups.people.some((p) => p.state === 'passing'))
  s.deadline = s.elapsed + 0.001
  tick(s, 0.001)
  const cleared = manifest(s).filter((p) => p.scannedAt != null)
  assert.ok(cleared.length > boarded(s) && cleared.length < 120)
  assert.equal(groupAction(s, 'assign-0-luz'), false)
  tick(s, 800)
  assert.equal(s.result.totalAboard, cleared.length)
  assert.ok(cleared.every((p) => p.state === 'aboard'))
  const missed = s.groups.people.filter((p) => p.reason === 'cutoff')
  assert.equal(missed.length, 120 - cleared.length)
  assertGroupBags(s)
})

function repeatFlight(prior) {
  const s = internationalPractice()
  s.c.signed.pacifica.flights = prior
  assign(s)
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  reachFault(s)
  return s
}

test('Pacifica alternates a reader fault with a gate change involving eight actual onward bookings', () => {
  for (const prior of [0, 2, 4]) {
    const s = repeatFlight(prior)
    assert.ok(s.notice.some((e) => e.key === 'readerFault'))
    assert.equal(groupAction(s, 'transfer-meet'), false)
    assert.match(groupUI(s, false), /Reader offline/)
  }
  for (const prior of [1, 3, 5]) {
    const s = repeatFlight(prior)
    assert.ok(s.notice.some((e) => e.key === 'transferChange'))
    assert.equal(s.groups.fault.kind, 'transfer')
    assert.equal(s.groups.fault.team, 2)
    assert.equal(groupAction(s, 'repair-tech'), false)
    assert.match(groupUI(s, false), /Eight of us/)
    assert.match(groupUI(s, true), /转机口/)
    assert.doesNotMatch(groupUI(s, false), /Reader offline/)
    tick(s, 400)
    assert.equal(s.result.totalAboard, 112)
    const missed = manifest(s).filter((p) => p.state !== 'aboard')
    assert.equal(missed.length, 8)
    assert.deepEqual(
      missed.map((p) => p.seat),
      ['12C', '12D', '12E', '12F', '13A', '13B', '13C', '13D'],
    )
    assert.ok(missed.every((p) => p.reason === 'transferWait'))
    assertGroupBags(s)
    assert.equal(s.result.review.why, 'transferWait')
    assert.match(groupReport(s, false), /No transfer plan selected/)
    assert.doesNotMatch(groupReport(s, false), /reader stayed offline/)
  }
})

test('Gate-change handoff survives resume. A longer briefing earns trust only when travelers actually board.', () => {
  const original = repeatFlight(1)
  const [meet, cards] = ['meet', 'cards'].map((choice) => {
    const s = JSON.parse(JSON.stringify(original))
    act(s, 'transfer-' + choice)
    assert.equal(groupAction(s, 'transfer-meet'), false)
    assert.equal(s.groups.fault.choice, choice)
    tick(s, 50)
    const resumed = JSON.parse(JSON.stringify(s))
    tick(resumed, 114)
    assert.equal(boarded(resumed), 120)
    assert.ok(review(resumed))
    assert.ok(closeGate(resumed))
    tick(resumed, 125)
    assert.equal(resumed.result.totalPassengers, 120)
    const eight = resumed.groups.people.filter((p) => p.transfer === choice)
    assert.equal(eight.length, 8)
    assert.ok(
      eight.every(
        (p) => p.team === 2 && p.startedAt >= resumed.groups.fault.until && p.state === 'aboard',
      ),
    )
    assert.match(groupReport(resumed, false), /D17 · 8\/8/)
    assert.match(groupReport(resumed, true), /D17 · 8\/8/)
    return resumed
  })
  assert.ok(cards.groups.teams[2].completedAt > meet.groups.teams[2].completedAt)
  assert.equal(cards.groups.teams[2].gain, meet.groups.teams[2].gain + 2)
  tick(original, 145)
  act(original, 'transfer-cards')
  tick(original, 300)
  assert.equal(original.result.totalAboard, 112)
  assert.equal(original.groups.teams[2].gain, 0)
  assert.equal(original.result.review.why, 'transferWait')
  assert.match(groupReport(original, false), /Gate closed before/)
})
