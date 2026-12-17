import { test } from 'node:test'
import assert from 'node:assert/strict'
import { archive, souvenir, albumUI, unopened } from '../src/album.js'
import {
  newShift,
  career,
  openFlight,
  page,
  assist,
  tick,
  settle,
  arrange,
  report,
} from '../src/state.js'

function record(s) {
  // The simulation must settle the flight before adding a card, exactly once.
  assert.equal(s.c.album?.filter((m) => m.day === s.c.day).length, 1)
  const before = JSON.stringify(s)
  assert.equal(archive(s), false)
  assert.equal(JSON.stringify(s), before)
  return s.c.album.at(-1)
}

function training() {
  const s = newShift()
  s.c.airport = { code: 'MNT', name: 'Snow & Pine' }
  assert(openFlight(s))
  assist(s, '5B')
  page(s, 0)
  tick(s, 600)
  assert.equal(s.stage, 'debrief')
  return s
}

test('A real first shift preserves seat decisions, call, promotion and net income across language and save changes', () => {
  const s = training()
  const m = record(s)
  assert.equal(m.count, 10)
  assert.equal(m.people.length, 10)
  assert.equal(m.people[9].seat, '5A')
  assert.equal(m.people[0].reason, 'call')
  assert.equal(m.net, s.c.accounts[0].gain)
  assert.equal(m.gain, m.net + m.starter)
  assert.equal(m.grade, s.result.grade)
  assert.equal(m.met, true)
  assert.equal(unopened(s.c), 2)
  s.ps[9].seat = '6B'
  s.c.airport.code = 'NEW'
  const copy = JSON.parse(JSON.stringify(s))
  const en = albumUI(copy, false),
    zh = albumUI(copy, true)
  assert.match(en, /MNT → Innsbruck/)
  assert.match(en, /Promoted/)
  assert.match(en, /5A Mei Ng/)
  assert.match(en, /replayFlight:1/)
  assert.match(zh, /因斯布鲁克/)
  assert.match(zh, /广播后返回/)
  assert.match(zh, /5A 小梅/)
  assert.equal((en.match(/souvenir:choose-1-/g) || []).length, 3)
})

test('Mystery amounts survive reload, pay once and allow exactly one theme choice per milestone', () => {
  const s = training(),
    m = record(s)
  const credits = s.c.credits
  assert(!souvenir(s, 'week-1'))
  assert(!souvenir(s, 'choose-1-other'))
  assert(!souvenir(s, 'wear-0-dusk'))
  assert(souvenir(s, 'day-1'))
  assert.equal(s.c.credits, credits + m.daily)
  assert.match(albumUI(s, true), /bookReveal/)
  const saved = JSON.parse(JSON.stringify(s))
  assert.doesNotMatch(albumUI(saved, true), /bookReveal/)
  assert(!souvenir(saved, 'day-1'))
  assert(souvenir(saved, 'choose-1-peak'))
  assert(!souvenir(saved, 'choose-1-cedar'))
  assert(!souvenir(saved, 'choose-9-dusk'))
  assert.equal(unopened(saved.c), 0)
  assert.equal(saved.c.souvenirTheme, 'peak')
  assert(souvenir(saved, 'wear-0-base'))
  assert(souvenir(saved, 'wear-0-peak'))
  assert.equal(saved.c.credits, credits + m.daily)
})

test('Cancellations create a rebooking memory including accessible transport', () => {
  const s = newShift({ ...career(), day: 3 })
  assert(openFlight(s))
  for (let i = 0; i <= 8; i++) assert(arrange(s, i, i < 4 ? 'tonight' : i === 7 ? 'taxi' : 'bus'))
  assert(report(s, 'handover'))
  tick(s, 60)
  const m = record(s)
  assert.equal(m.report, 'handover')
  assert.equal(m.met, true)
  assert.equal(m.people[7].reason, 'taxi')
  assert.match(albumUI(s, true), /10\/10 已改签/)
  assert.match(albumUI(s, false), /replayFlight:3/)
})

test('Only completed shifts count for the workweek. Earned gifts remain claimable next week.', () => {
  const c = career()
  let s
  for (let i = 1; i <= 8; i++) {
    c.day = i
    s = newShift(c)
    for (const p of s.ps)
      if (i !== 2 || p.id !== 0) {
        p.state = 'aboard'
        p.reason = 'scan'
      }
    settle(s)
    const m = record(s)
    if (i === 2) {
      assert.equal(m.total, s.ps.length)
      assert.equal(m.count, m.total - 1)
      assert.equal(m.met, false)
      assert(!souvenir(s, 'day-2'))
    }
    if (i === 5) assert(m.weekly > 0)
    else assert.equal(m.weekly, 0)
  }
  const en = albumUI(s, false)
  assert.match(en, /Days 8–14/)
  assert.match(en, /1\/4/)
  const previous = c.credits
  assert(souvenir(s, 'week-5'))
  assert(!souvenir(s, 'week-5'))
  assert.equal(c.credits, previous + c.album[4].weekly)
  assert.equal(c.album.filter((m) => m.choice).length <= 3, true)
})

test('Empty and legacy saves show a bilingual preview without changing career state', () => {
  const s = newShift()
  s.c.airport = { name: '<img src=x>', code: 'ABC' }
  assert.equal(archive(s), false)
  const before = JSON.stringify(s)
  assert.doesNotMatch(albumUI(s, true), /<img src=x>/)
  assert.match(albumUI(s, false), /first flight card/)
  assert.equal(before, JSON.stringify(s))
  assert(!souvenir(s, 'day-1'))
  assert(souvenir(s, 'dismiss'))
  assert.match(albumUI(s, true), /souvenir:guide/)
  assert(souvenir(s, 'guide'))
  assert.match(albumUI(s, false), /Skip tip/)
})

test('Aurora keeps all twenty identities, screens out incomplete groups and counts a completed group once', () => {
  const c = career()
  c.day = 4
  c.gates = 2
  c.album = [1, 2, 3].map((day) => ({
    day,
    count: 10,
    total: 10,
    people: [],
    challenge: 'full',
    level: 1,
  }))
  c.service = { run: 3, flights: 3, perfect: 3, helped: 30, rebooked: 0 }
  for (const total of [19, 20]) {
    const s = newShift(structuredClone(c), 'aurora')
    for (const p of s.ps) {
      p.state = 'aboard'
      p.reason = p.id === 7 ? 'assist' : 'scan'
    }
    for (const p of s.groups.people) {
      p.state = p.id < total ? 'aboard' : 'waiting'
      p.reason = p.id < total ? 'group' : 'miss'
    }
    settle(s)
    assert.deepEqual([s.result.totalAboard, s.result.totalPassengers], [total, 20])
    assert.equal(s.c.service.perfect, total === 20 ? 4 : 3)
    assert.equal(s.c.service.helped, 30 + total)
    const m = record(s)
    assert.deepEqual([m.count, m.total, m.people.length], [total, 20, 20])
    assert.equal(m.challenge, 'team')
    assert.equal(m.people[19].state, total === 20 ? 'aboard' : 'waiting')
    assert.equal(m.met, total === 20)
    assert.equal(!!m.weekly, total === 20)
    assert.equal(m.choice, total === 20)
    assert.equal(m.streak, total === 20 ? 4 : 0)
    assert.equal(s.result.count, 10)
    s.groups.people[9].name = 'Changed'
    const copy = JSON.parse(JSON.stringify(s))
    assert.match(albumUI(copy, false), /Toby Chen/)
    assert.match(albumUI(copy, true), /托比/)
    assert.match(albumUI(copy, false), new RegExp(total + '/20 aboard'))
  }
})
