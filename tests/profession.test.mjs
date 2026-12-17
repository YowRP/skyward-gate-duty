import test from 'node:test'
import assert from 'node:assert/strict'
import {
  career,
  newShift,
  nextDuty,
  openFlight,
  need,
  assist,
  missing,
  found,
  updateDelay,
  tick,
  arrange,
  report,
  settle,
  purchase,
  gates,
} from '../src/state.js'
import {
  fitOut,
  stylePrice,
  categories,
  stars,
  goals,
  projectCount,
  reply,
  rename,
  experience,
} from '../src/profession.js'
import { protectRide } from '../src/connection.js'
import { notice, trust } from '../src/state.js'
import { offers, sign, partner, signed, shiftNumber } from '../src/career.js'

function finish(s, { neglect = false, updates = true } = {}) {
  const before = s.c.credits,
    previous = s.c.level,
    gateCount = s.c.gates,
    xp = s.c.xp
  assert.ok(openFlight(s))
  if (s.stage === 'cancel') {
    for (let i = 0; i < 9; i++)
      assert.ok(arrange(s, i, i < 4 ? 'tonight' : i === 7 ? 'taxi' : 'bus'))
    assert.ok(report(s, 'stay'))
  } else if (!neglect) {
    const issue = need(s)?.issue
    if (issue) assist(s, issue === 'seats' ? '5B' : issue)
    s.cover = true
    for (const p of missing(s)) found(s, p.id)
    tick(s, s.connectionJob?.at ?? 12)
    if (s.connectionJob) assert.ok(protectRide(s, 'voucher', notice, trust))
    if (updates) updateDelay(s)
  }
  tick(s, 600)
  assert.equal(s.stage, 'debrief')
  const r = s.result,
    account = s.c.accounts.at(-1)
  const net = Object.values(r.ledger).reduce((sum, n) => sum + n, 0)
  assert.equal(s.c.xp - xp, r.xp)
  assert.equal(s.c.credits - before, r.gain)
  assert.equal(net, account.gain)
  assert.equal(net + (r.starter || 0), r.gain)
  assert.ok(net > 0)
  assert.ok(r.ledger.payroll < 0)
  assert.equal(account.flight, s.f.number)
  assert.equal(account.grade, r.grade)
  assert.ok(s.c.level >= previous && s.c.level <= previous + 1)
  assert.ok(s.c.gates >= gateCount && s.c.gates <= gateCount + 1)
  const snapshot = JSON.stringify(s.c)
  settle(s)
  assert.equal(JSON.stringify(s.c), snapshot)
  return s
}

test('24 neglected boardings bank reduced XP but cannot buy ranks, gates or the training grant', () => {
  const c = career()
  c.credits = 999999
  const initial = stars(c)
  // Filter out uneventful services and cancellations, which require active rebooking.
  for (let i = 0; i < 24; i++) {
    c.day = Math.floor(i / 3) * 5 + [1, 2, 4][i % 3]
    const s = finish(newShift(c), { neglect: true })
    assert.ok(s.result.count < s.ps.length)
    assert.ok(s.result.xp > 0 && s.result.xp < 100)
    assert.equal(s.result.starter || 0, 0)
    assert.equal(s.result.unlocked, null)
    assert.ok(['D', 'C'].includes(s.result.grade))
    assert.equal(c.level, 1)
    assert.equal(c.gates, 1)
  }
  assert.equal(c.accounts.length, 24)
  assert.equal(c.reviews.length, 24)
  assert.equal(c.service.perfect, 0)
  assert.ok(c.xp > 100)
  assert.equal(experience(c), 100)
  assert.ok(stars(c) < initial)
  assert.deepEqual(offers(c), [])
})

test('21 perfect regular assignments without purchases earn A2 and stop at the investment objective', () => {
  let s = newShift()
  for (let i = 1; i <= 21; i++) {
    if (i > 1) s = nextDuty(s)
    finish(s)
    assert.equal(s.result.count, s.ps.length)
    assert.equal(s.result.grade, 'S')
    if (i === 1) {
      assert.equal(s.c.level, 2)
      assert.equal(s.c.gates, 1)
      assert.ok(s.result.starter > 0)
    } else assert.equal(s.c.gates, 2)
    if (i === 2) assert.equal(s.result.unlocked, 'A2')
  }
  assert.equal(s.c.service.perfect, 21)
  assert.equal(projectCount(s.c), 0)
  assert.deepEqual(
    goals(s.c)
      .filter(([, n, min]) => n < min)
      .map(([key]) => key),
    ['work'],
  )
})

test('Fitting out each earned gate supports growth, but changing a finish never creates another gate', () => {
  let s = newShift()
  let rebooked = 0
  const opened = ['A1'],
    milestones = new Map()
  for (let i = 0; i < 125 && s.c.level < 20; i++) {
    if (i) s = nextDuty(s)
    assert.equal(fitOut(s, 'A1', 'cedar'), false)
    finish(s)
    const c = s.c
    if (s.result.unlocked) opened.push(s.result.unlocked)
    if (s.report) rebooked += s.ps.length
    if (!milestones.has(c.level)) milestones.set(c.level, c.day)
    if (c.day === 21)
      assert.ok(c.gates < gates.length, 'Major expansions cannot all be earned in three weeks')
    if (i === 0) assert.equal(fitOut(s, 'A2', 'glacier'), false)
    const gate = gates[c.gates - 1]
    if (!c.facilities?.[gate]) {
      const before = c.credits,
        standing = categories(c)[2]
      assert.ok(fitOut(s, gate, 'cedar'))
      assert.equal(fitOut(s, gate, 'cedar'), false)
      assert.equal(c.credits, before - stylePrice)
      assert.ok(categories(c)[2] >= standing)
      assert.equal(projectCount(c), c.gates)
      assert.equal(c.gates, opened.length)
    }
  }
  assert.equal(s.c.level, 20)
  console.log('Full-service regional path', JSON.stringify(Object.fromEntries(milestones)))
  assert.deepEqual(opened, gates)
  assert.deepEqual(goals(s.c), [])
  assert.equal(s.c.gates, gates.length)
  assert.ok(fitOut(s, 'A1', 'glacier'))
  assert.equal(projectCount(s.c), gates.length)
  assert.equal(s.c.facilities.A1, 'glacier')
  assert.equal(s.c.facilities.A2, 'cedar')
  assert.ok(rebooked >= 100)
  assert.equal(s.c.service.rebooked, rebooked)
  assert.ok(s.c.service.skills.reunion && s.c.service.skills.transfer)
  assert.ok(s.result.ledger.rent > 0 && s.result.ledger.maintenance < 0)
  assert.ok(s.result.ledger.adjacent > 0)
  assert.ok(stars(s.c) <= 5)
})

test('A former high-level save preserves earned gates and level despite missing modern records', () => {
  const old = {
    ...career(),
    day: 16,
    level: 16,
    gates: 8,
    xp: 1500,
    bought: ['gate', 'cafe'],
    credits: 320,
    service: { flights: 15, helped: 146, rebooked: 30, perfect: 12 },
  }
  const s = finish(newShift(JSON.parse(JSON.stringify(old))), { neglect: true })
  assert.equal(s.c.level, 16)
  assert.equal(s.c.gates, 8)
  assert.equal(s.c.service.flights, 16)
  assert.ok(Number.isFinite(stars(s.c)))
  assert.ok(Number.isFinite(s.c.credits))
  assert.equal(s.c.accounts.length, 1)
  assert.equal(s.c.reviews.length, 1)
  assert.deepEqual(s.c.bought, old.bought)
})

test('Missed updates affect standing, a genuine apology helps once, and weather itself is neutral', () => {
  const make = () => newShift({ ...career(), day: 2 })
  const good = finish(make()),
    missed = finish(make(), { updates: false })
  assert.equal(good.delay, true)
  assert.equal(good.result.grade, 'S')
  assert.equal(missed.result.grade, 'B')
  assert.equal(missed.result.review.why, 'fog')
  assert.ok(stars(good.c) > stars(missed.c))
  assert.equal(reply(good, 2), false)
  const old = categories(missed.c),
    [passenger, team] = missed.c.trust
  assert.equal(reply(missed, 2), true)
  assert.equal(reply(missed, 2), false)
  assert.equal(missed.c.trust[0], passenger + 1)
  assert.equal(missed.c.trust[1], team)
  assert.ok(categories(missed.c)[1] > old[1])
  assert.equal(categories(missed.c)[2], old[2])
  const restored = JSON.parse(JSON.stringify(missed))
  assert.equal(reply(restored, 2), false)
  assert.equal(reply(restored, 7), false)
})

test('Optional plans trade guaranteed pay against higher service rewards, while regular flights continue', () => {
  const trained = finish(newShift())
  assert.equal(nextDuty(trained, 'pine'), null)
  for (const plan of ['steady', 'service']) {
    const signedDay = structuredClone(trained)
    signedDay.c.terms = { pine: plan }
    assert.ok(sign(signedDay, 'pine'))
    assert.equal(signedDay.c.signed.pine.plan, plan)
    const regular = nextDuty(signedDay)
    assert.equal(regular.f.airline, undefined)
    assert.equal(regular.c.signed.pine.flights, 0)
    const good = finish(nextDuty(signedDay, 'pine'))
    assert.equal(good.result.ledger.partner, plan === 'steady' ? 12 : 24)
    assert.ok(good.c.signed.pine.trust > signedDay.c.signed.pine.trust)
    const quiet = finish(nextDuty(good, 'quiet'))
    assert.equal(quiet.f.gate, 'A1')
    assert.equal(quiet.c.signed.pine.flights, 1)
    assert.equal(shiftNumber(nextDuty(quiet).c), 2)
    let missed = signedDay
    for (let i = 0; i < 3; i++) missed = finish(nextDuty(missed, 'pine'), { neglect: true })
    assert.equal(missed.result.ledger.partner || 0, plan === 'steady' ? 8 : 0)
    assert.equal(missed.c.signed.pine.ended, true)
    assert.equal(signed(missed.c, partner('pine')), false)
    assert.equal(nextDuty(missed, 'pine'), null)
    assert.equal(
      offers(missed.c).some((a) => a.id === 'pine'),
      false,
    )
  }
})

test('Airport identity and spending persist across a new duty; unaffordable choices do nothing', () => {
  const s = finish(newShift())
  assert.ok(rename(s.c, '云岭机场', 'mtn', 1))
  assert.equal(rename(s.c, 'A', '??', 2), false)
  assert.equal(fitOut(s, 'A1', 'invalid'), false)
  assert.ok(purchase(s, 'gate'))
  assert.equal(projectCount(s.c), 1)
  const tomorrow = nextDuty(s)
  assert.equal(projectCount(tomorrow.c), 1)
  assert.deepEqual(tomorrow.c.airport, { name: '云岭机场', code: 'MTN', logo: 1 })
  assert.ok(tomorrow.c.bought.includes('gate'))
  s.c.credits = stylePrice - 1
  assert.equal(fitOut(s, 'A1', 'glacier'), false)
  assert.equal(s.c.credits, stylePrice - 1)
})

test('24 consecutive mixed duties with only mandatory rebooking cannot unlock A2 through passive boarding', () => {
  let s = newShift()
  let unfinished = 0,
    handovers = 0
  for (let day = 1; day <= 24; day++) {
    if (day > 1) s = nextDuty(s)
    assert.equal(s.c.day, day)
    finish(s, { neglect: true })
    if (s.report) handovers++
    assert.equal(s.c.gates, 1)
    assert.equal(s.result.unlocked, null)
    if (s.result.count < s.ps.length) {
      unfinished++
      assert.equal(s.c.level, s.result.previous)
    }
  }
  const c = s.c
  assert.ok(unfinished >= 12 && handovers >= 3)
  assert.equal(c.service.flights, 24)
  assert.equal(c.service.rebooked, handovers * 10)
  assert.equal(c.service.perfect, 24 - unfinished)
  assert.equal(c.service.cases, handovers)
  assert.ok(c.service.skills.transfer)
  assert.ok(!c.service.skills.reunion)
  assert.ok(c.level < 1 + Math.floor(c.xp / 100))
  const unmet = goals(c)
    .filter(([, have, need]) => have < need)
    .map(([key]) => key)
  assert.ok(unmet.includes('trust') && unmet.includes('rescue'))
  // Come back from low trust by consistently completing the next assignments.
  for (let i = 0; i < 10 && s.c.gates === 1; i++) s = finish(nextDuty(s))
  assert.ok(s.c.trust[0] > c.trust[0])
  assert.equal(s.c.gates, 2)
  assert.equal(s.result.unlocked, 'A2')
})
