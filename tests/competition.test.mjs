import test from 'node:test'
import assert from 'node:assert/strict'
import {
  newShift,
  career,
  assist,
  found,
  nextDuty,
  tick,
  settle,
  openFlight,
  notice,
  trust,
  updateDelay,
  page,
  missing,
  arrange,
  report,
  boarded,
} from '../src/state.js'
import { seatOutcome, familyReport, reaction } from '../src/family.js'
import { startDuty, prepare, handle, dispatchUI } from '../src/dispatch.js'
import { rankProgress, targetXP, applyXP } from '../src/progression.js'
import { caseAction } from '../src/cases.js'
import { fixReader, readerPose, readerReport } from '../src/readerPause.js'
import { readerFault } from '../src/scanMotion.js'
import { connectionReport, protectRide, radioBusy } from '../src/connection.js'
const en = (a, b) => a,
  zh = (a, b) => b
const copy = (s) => JSON.parse(JSON.stringify(s))
const open = (s) => {
  s.checkIn = 'waiting'
  assert.ok(startDuty(s))
  if (s.dispatch?.fault) {
    prepare(s, 'tech')
    tick(s, 6)
  }
  prepare(s, 'ramp')
  tick(s, 2)
  prepare(s, 'cabin')
  tick(s, 2)
  assert.ok(openFlight(s))
  return s
}
const ready = (seed = 87628) => {
  const s = newShift()
  s.c.rosterSeed = seed
  s.ps.forEach((p) => (p.state = 'aboard'))
  settle(s)
  return open(nextDuty(s))
}

test('Actual seat map determines both-language reaction, service, review, grade and independent report', () => {
  const trustAfter = [],
    ratings = []
  for (const [key, placement, review, grade] of [
    ['5B', 'mei', 'meiWindow', 'S'],
    ['6A', 'lio', 'lioWindow', 'A'],
    ['keep', 'apart', 'split', 'B'],
  ]) {
    const s = newShift()
    openFlight(s)
    assist(s, key)
    assert.equal(seatOutcome(s), placement)
    assert.equal(new Set(s.ps.map((p) => p.seat)).size, 10)
    assert.equal(s.notice.at(-1).key, 'firstFog')
    assert.match(reaction(placement, en), /Mei/)
    assert.match(reaction(placement, zh), /小梅/)
    updateDelay(s)
    page(s, 0)
    tick(s, 450)
    assert.equal(s.result.review.why, review)
    assert.equal(s.result.grade, grade)
    if (placement !== 'mei') assert.equal(s.result.perfectDeparture, false)
    for (const l of [en, zh]) {
      const text = familyReport(copy(s), l)
      assert.ok(
        text.includes(s.ps[9].seat) &&
          text.includes(s.ps[8].seat) &&
          text.includes('data-seating="' + placement + '"'),
      )
    }
    trustAfter.push(s.c.trust[0])
    ratings.push(s.c.quality[0])
  }
  for (const a of [trustAfter, ratings]) assert.ok(a[0] > a[1] && a[1] > a[2])
})
test('Refuse a taken seat. Keep a separate result when another headline wins.', () => {
  const s = newShift()
  openFlight(s)
  s.ps[1].seat = '5B'
  assist(s, '5B')
  assert.equal(s.ps[9].issue, 'seats')
  assert.equal(s.ps[8].seat, '5A')
  s.ps[1].seat = '1B'
  assist(s, '6A')
  page(s, 0)
  tick(s, 450)
  assert.equal(s.result.review.why, 'fog')
  assert.match(familyReport(s, en), /Lio has the window/)
  assert.match(familyReport(s, zh), /利奥靠窗/)
  ;[s.ps[9].seat, s.ps[8].seat] = [s.ps[8].seat, s.ps[9].seat]
  assert.equal(seatOutcome(s), 'mei')
})

test('The scan waits for actual quiet, the same traveler retries once, and both clear paths survive interruption', () => {
  const s = open(newShift())
  tick(s, 7)
  assist(s, '5B')
  page(s, 0)
  tick(s, 11)
  assert.equal(s.dispatch.jam, undefined)
  updateDelay(s)
  tick(s, 40)
  assert.equal(readerFault(s), 'jam')
  const who = s.queue[0]
  assert.equal(s.dispatch.jam.id, who)
  assert.ok(s.ps[who].scannedAt == null)
  const solo = copy(s),
    delegated = copy(s),
    busy = copy(s)
  busy.cover = true
  assert.equal(fixReader(busy, 'delegate'), false)
  assert.equal(fixReader(solo, 'retry'), false)
  assert.ok(fixReader(solo, 'reset'))
  assert.ok(fixReader(solo, 'retry'))
  assert.ok(!fixReader(solo, 'retry'))
  tick(solo, 2)
  assert.ok(fixReader(delegated, 'delegate'))
  tick(delegated, 2)
  assert.ok(readerPose(delegated))
  assert.equal(solo.dispatch.blocked, false)
  assert.equal(delegated.dispatch.blocked, true)
  const loaded = copy(delegated)
  tick(loaded, 7)
  assert.equal(loaded.dispatch.blocked, false)
  tick(s, 28)
  assert.equal(s.dispatch.jam.choice, 'tech')
  for (const flight of [solo, loaded, s]) {
    const when = flight.ps[who].scannedAt
    assert.ok(when)
    tick(flight, 45)
    assert.equal(flight.ps[who].scannedAt, when)
    assert.equal(boarded(flight), 10)
    assert.ok(!readerFault(flight))
    assert.ok(readerReport(flight, en))
    assert.ok(readerReport(flight, zh))
  }
  const fog = open(newShift())
  assist(fog, '5B')
  tick(fog, 70)
  assert.equal(fog.dispatch.jam, undefined)
})

test('Queue hold and connection overlap. Protect the ride, spend credits to retain Mina or repair a missed booking.', () => {
  const s = ready()
  tick(s, 23)
  assert.equal(s.dispatch.blocked, true)
  assert.ok(s.connectionJob.live && s.delay && !s.updated && missing(s).length)
  const p = missing(s)[0]
  const mina = copy(s),
    voucher = copy(s),
    late = copy(s)
  assert.ok(protectRide(mina, 'mina', notice, trust))
  assert.ok(radioBusy(mina))
  assert.equal(caseAction(mina, 'send-' + p.id + '-' + p.area), false)
  assert.equal(protectRide(mina, 'voucher', notice, trust), false)
  assert.ok(protectRide(voucher, 'voucher', notice, trust))
  const busy = copy(s)
  busy.cover = true
  assert.ok(!protectRide(busy, 'mina', notice, trust))
  assert.ok(caseAction(voucher, 'send-' + p.id + '-' + p.area))
  tick(late, 25)
  assert.equal(late.connectionJob.choice, 'later')
  assert.equal(late.connectionJob.change, -2)
  assert.ok(protectRide(late, 'sorry', notice, trust))
  assert.equal(late.connectionJob.change, -1)
  assert.ok(!protectRide(late, 'sorry', notice, trust))
  tick(mina, 22)
  assert.equal(radioBusy(mina), false)
  assert.ok(caseAction(mina, 'send-' + p.id + '-' + p.area))
  for (const [f, fee] of [
    [copy(mina), 0],
    [voucher, 8],
    [late, 14],
  ]) {
    tick(f, 500)
    assert.equal(f.result.ledger.connections || 0, -fee || 0)
    assert.ok(connectionReport(f, zh).includes('信任'))
    assert.ok(connectionReport(f, en).includes('Trust'))
  }
})

test('32 consecutive jobs per career avoid recent repeats and keep the same people and constraints on reload', () => {
  const banks = new Set(),
    kinds = new Set(),
    readers = new Set(),
    skies = new Map()
  for (const seed of [87628, 35133179, 91453123, 11198765]) {
    let s = newShift()
    s.c.rosterSeed = seed
    const log = [],
      holds = []
    for (let i = 1; i <= 32; i++) {
      if (i > 1) {
        const resumed = nextDuty(copy(s))
        s = nextDuty(s)
        assert.deepEqual(resumed.f, s.f)
        assert.deepEqual(resumed.ps, s.ps)
        assert.ok(!log.slice(-2).includes(s.f.kind))
        assert.ok(s.f.plan)
      }
      open(s)
      log.push(s.f.kind)
      kinds.add(s.f.kind)
      const set = skies.get(s.f.kind) || new Set()
      set.add(s.f.sky)
      skies.set(s.f.kind, set)
      if (s.dispatch?.kind) {
        const d = s.dispatch
        assert.ok(!holds.slice(-2).includes(d.kind))
        holds.push(d.kind)
        readers.add(d.kind)
        assert.ok(s.f.plan.stopAt < s.ps.length)
        const snapshot = copy(s)
        snapshot.dispatch.blocked = true
        snapshot.dispatch.traveler = 2
        for (const l of [en, zh])
          assert.ok(
            dispatchUI(snapshot, { l, name: String, line: (key) => key, hint: String }).includes(
              'handle:',
            ),
          )
        if (d.kind === 'pickup') {
          assert.ok(handle(snapshot, s.f.plan.tight ? 'north' : 'south', trust))
          assert.equal(snapshot.dispatch.rushed, true)
          assert.ok(handle(snapshot, s.f.plan.tight ? 'south' : 'north', trust))
        }
        if (d.kind === 'link') {
          assert.ok(handle(snapshot, 'direct', trust))
          assert.equal(snapshot.dispatch.mismatch, s.f.plan.tight)
        }
      }
      if (s.stage === 'cancel') {
        assert.equal(arrange(s, 7, 'bus'), false)
        for (let j = 0; j < 9; j++)
          assert.ok(arrange(s, j, j < 4 ? 'tonight' : j === 7 ? 'taxi' : 'bus'))
        assert.ok(report(s, 'handover'))
      } else {
        if (s.f.kind === 'calm') assert.ok(!s.dispatch.kind && !s.surge && !s.connectionJob)
        for (const p of missing(s)) assert.ok(p.area >= 0 && p.area < 5)
        if (s.f.kind === 'medical')
          assert.equal(s.ps.filter((p) => p.issue === 'medical').length, 1)
      }
      // Calendar-only audit. Real completion through B1 runs separately.
      tick(s, 600)
      assert.ok(s.result)
    }
    banks.add(log.join('/'))
  }
  assert.equal(banks.size, 4)
  assert.equal(readers.size, 6)
  assert.equal(kinds.size, 6)
  assert.ok(skies.get('assist').size >= 3)
})
test('Retain level, prior fraction and banked XP. Variety counts once per settled assignment.', () => {
  const c = {
    ...career(),
    level: 15,
    xp: 1450,
    service: { cases: 20, skills: { assist: true }, recentWork: ['medical'] },
  }
  const prev = rankProgress(c)
  assert.equal(prev.percent, 50)
  const s = { c, ps: [{ reason: 'assist' }], f: {} }
  assert.equal(applyXP(s, 100, true, 'S'), 20)
  assert.equal(c.xp, 1570)
  assert.equal(rankProgress(c).earned, prev.earned + 120)
  assert.equal(applyXP(s, 100, true, 'S'), 0)
  c.xp += targetXP(16)
  assert.equal(rankProgress(c).ready, false)
  Object.assign(c.service.skills, { reunion: true, seats: true, delay: true })
  assert.equal(rankProgress(c).ready, true)
  assert.equal(c.level, 15)
})

import { surgeAction } from '../src/surge.js'
import { incidentAction } from '../src/incident.js'
import { closeGate } from '../src/state.js'
import { review } from '../src/dispatch.js'

test('Repeated scheduled duties stay solvable through staffed scans, live time, cabin calls and sign-off', () => {
  const visited = new Set()
  for (const seed of [87628, 35133179, 91453123, 11198765]) {
    let s = newShift()
    s.c.rosterSeed = seed
    for (let flight = 0; flight < 16; flight++) {
      if (flight) s = nextDuty(s)
      open(s)
      if (s.stage === 'cancel') {
        for (let i = 0; i < 9; i++)
          assert.ok(arrange(s, i, i < 4 ? 'tonight' : i === 7 ? 'taxi' : 'bus'))
        assert.ok(report(s, 'handover'))
      } else {
        for (
          let second = 0;
          second < 350 && s.stage === 'boarding' && boarded(s) < s.ps.length;
          second++
        ) {
          tick(s, 1)
          if (second === 24) s = copy(s)
          const d = s.dispatch
          if (d.blocked && !d.waitUntil) {
            if (d.jam) assert.ok(fixReader(s, d.jam.reset ? 'retry' : 'reset'))
            else {
              visited.add(d.kind)
              assert.ok(
                handle(
                  s,
                  {
                    group: 'wait',
                    seat: 'record',
                    bags: 'stow',
                    aisle: 'notify',
                    link: s.f.plan?.tight ? 'change' : 'direct',
                    pickup: s.f.plan?.tight ? 'south' : 'north',
                  }[d.kind],
                  trust,
                ),
              )
            }
          } else if (s.connectionJob?.live && !s.connectionJob.choice) {
            assert.ok(protectRide(s, 'voucher', notice, trust))
          } else if (s.incident && !s.incident.choice) incidentAction(s, 'own')
          else if (s.surge?.current && !s.surge.current.choice) surgeAction(s, 'rapid')
          else if (s.delay && !s.updated) updateDelay(s)
          else if (s.ps.some((p) => p.issue && p.issue !== 'missing') && !s.assistance) {
            const issue = s.ps.find((p) => p.issue && p.issue !== 'missing').issue
            assist(s, issue === 'seats' ? '5B' : issue)
          } else if (missing(s).length && !s.cases.dispatch && !s.pa) {
            const p = missing(s)[0]
            if (s.c.day === 1) page(s, p.id)
            else caseAction(s, 'send-' + p.id + '-' + p.area)
          }
        }
        assert.equal(
          boarded(s),
          s.ps.length,
          seed + ' day ' + s.c.day + ' ' + s.f.kind + ' ' + s.dispatch.kind,
        )
        assert.ok(review(s))
        assert.ok(closeGate(s))
      }
      tick(s, 500)
      assert.equal(s.result.totalAboard, s.ps.length)
      if (s.incident) assert.ok(incidentAction(s, 'here'))
    }
  }
  assert.equal(visited.size, 6)
})
