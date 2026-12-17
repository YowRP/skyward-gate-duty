import test from 'node:test'
import assert from 'node:assert/strict'
import {
  career,
  newShift,
  nextDuty,
  openFlight,
  tick,
  assist,
  page,
  updateDelay,
  missing,
  found,
  fundTraining,
  purchase,
} from '../src/state.js'
import { recordFlight, sign, rankBenefit } from '../src/career.js'
import { progressCareer } from '../src/profession.js'
import { reservedForGate, grantQuote, grantPanel, grantPrompt } from '../src/grant.js'
import { buyTenant } from '../src/retail.js'
import { journey } from '../src/journey.js'

function first(options = {}, help = true) {
  const s = Object.assign(newShift(), options)
  openFlight(s)
  if (help) {
    assist(s, '5B')
    page(s, 0)
    tick(s, 8)
    updateDelay(s)
  }
  tick(s, 600)
  return s
}

function localize(zh = false) {
  const label = (key, text) => text,
    identity = (x) => x
  return {
    l: (en, cn) => (zh ? cn : en),
    h2: identity,
    hint: identity,
    line: label,
    primary: label,
    button: label,
    small: identity,
    icon: () => '',
    wings: '',
    coin: '',
  }
}
function render(s, zh = false) {
  return journey({ s, opt: { zh }, celebrate: true }, localize(zh))
}

test('Missed guided flight keeps XP, credits and a bilingual make-up goal, then a fully served regional awards graduation once', () => {
  const s = first({}, false)
  assert.equal(s.result.count, 7)
  assert.equal(s.c.level, 1)
  assert.equal(s.c.trainingPending, true)
  assert.equal(s.result.starter, 0)
  assert.ok(s.c.xp > 0 && s.c.xp < 100)
  assert.ok(s.c.credits > 0)
  assert.match(render(s).reward(), /TRAINING IN PROGRESS/)
  assert.match(render(s, true).reward(), /帮助有需要的旅客/)
  const t = nextDuty(structuredClone(s))
  t.c.trust = [10, 10]
  openFlight(t)
  assist(t, 'assist')
  t.cover = true
  for (const p of missing(t)) found(t, p.id)
  tick(t, 15)
  updateDelay(t)
  tick(t, 600)
  assert.equal(t.result.training, 'recovered')
  assert.equal(t.result.count, t.ps.length)
  assert.equal(t.c.xp, 100 + s.c.xp)
  assert.equal(t.c.level, 2)
  assert.equal(t.result.starter, 100)
  assert.equal(t.c.trainingPending, undefined)
  assert.equal(t.c.credits, s.c.credits + t.result.gain)
  assert.equal(t.result.gain, 100 + Object.values(t.result.ledger).reduce((a, b) => a + b, 0))
  const replay = structuredClone(t)
  fundTraining(replay)
  assert.deepEqual(t, replay)
  assert.equal(sign(t, 'pine'), true)
  assert.equal(purchase(t, 'gate'), true)
  assert.equal(reservedForGate(t.c), 0)
  assert.equal(nextDuty(t, 'pine').c.trainingPaid, true)
})
test('Passive scans, older incomplete first days and skipped training never pay training rewards', () => {
  const v = newShift({ ...career(), day: 5, xp: 100, trainingPending: true })
  openFlight(v)
  tick(v, 600)
  assert.equal(v.result.count, v.ps.length)
  assert.equal(v.result.training, 'pending')
  assert.equal(v.c.level, 1)
  const old = first({}, false)
  delete old.result.training
  delete old.c.trainingPending
  fundTraining(old)
  assert.equal(old.c.trainingPending, true)
  assert.equal(old.c.level, 1)
  const solo = first({ skippedTraining: true, guided: false }, false)
  assert.equal(solo.c.level, 1)
  assert.equal(solo.result.training, 'solo')
  assert.equal(solo.result.starter, 0)
  assert.equal(solo.c.trainingPending, undefined)
  assert.equal(reservedForGate(solo.c), 0)
  assert.equal(first({ skippedTraining: false, guided: false }).result.training, 'complete')
})
test('Alternative spending quotes leave all preview data intact and offer an explicit, reversible choice', () => {
  const s = first()
  assert.equal(reservedForGate(s.c), 100)
  const game = { s, panel: 'shop', previewGate: 'A1', previewFinish: 'cedar' }
  assert.equal(grantQuote(game, 'tenant:books'), undefined)
  Object.assign(s.c, {
    credits: 145,
    facilities: { A1: 'glacier' },
    tenant: 'souvenir',
    shopDisplays: {},
    deferredGate: true,
  })
  const before = structuredClone(s)
  assert.deepEqual(grantQuote(game, 'tenant:books'), {
    raw: 'tenant:books',
    amount: 85,
    remaining: 60,
    short: 40,
  })
  for (const raw of ['fitOut', 'staffFit:briefing', 'buy:hall'])
    assert.ok(grantQuote(game, raw), raw)
  assert.equal(grantQuote(game, 'buy:gate'), undefined)
  assert.equal(grantQuote(game, 'sign:pine'), undefined)
  assert.deepEqual(s, before)
  const run = (raw) =>
    grantPrompt(
      game,
      raw,
      (id) => (game.panel = id),
      () => {},
      (key) => {
        assert.equal(key, 'tenant:books')
        assert.ok(buyTenant(s, 'books'))
      },
    )
  for (const key of ['back', 'keepGrant']) {
    assert.ok(run('tenant:books'))
    assert.equal(game.panel, 'grant')
    assert.match(grantPanel(game, localize()), /40 more credits/)
    assert.match(grantPanel(game, localize(true)), /还差 40 点/)
    assert.ok(run(key))
    assert.equal(game.panel, 'shop')
    assert.deepEqual(s, before)
  }
  run('tenant:books')
  run('useGrant')
  run('useGrant')
  assert.equal(s.c.credits, 60)
  assert.equal(s.c.tenant, 'books')
  assert.equal(reservedForGate(s.c), 0)
  assert.ok(sign(s, 'pine'))
})
test('Graduation and free gate ceremonies describe the actual milestone in either language', () => {
  const s = first()
  assert.match(render(s).reward(), /TRAINING COMPLETE/)
  assert.match(render(s, true).reward(), /培训完成/)
  assert.match(render(s).reward(), /Delay vouchers/)
  assert.match(render(s, true).rewards(), /航司信任/)
  s.result.previous = 2
  s.result.training = undefined
  s.result.unlocked = 'A2'
  assert.match(render(s).reward(), /GATE EARNED/)
  assert.doesNotMatch(render(s, true).reward(), /职位晋升/)
})
test('Role benefits require successful service and pay only at the rank actually worked', () => {
  function run(level, { choice = 'care', all = true, trust = 65 } = {}) {
    const s = newShift(
      {
        ...career(),
        level,
        day: 5,
        xp: 0,
        signed: { pine: { trust, flights: 0, plan: 'steady' } },
      },
      'pine',
    )
    recordFlight(s, all ? 10 : 8, 10)
    s.neighbor = { verified: 2, departures: 1 }
    s.surge = {
      history: [
        { choice, boardedAt: 8 },
        { choice: 'care', boardedAt: 9 },
      ],
    }
    const ledger = { service: 100 }
    const assessment = progressCareer(s, all ? 10 : 8, 100, ledger, all)
    return { ledger, assessment, trust: s.c.signed.pine.trust }
  }
  assert.equal(run(8).ledger.support, 6)
  assert.equal(run(9).ledger.support, 36)
  assert.equal(run(13).ledger.support, 61)
  assert.equal(run(13, { choice: 'crew' }).ledger.support, 36)
  assert.equal(run(19, { all: false }).ledger.support, 6)
  assert.equal(run(18).trust, 71)
  assert.equal(run(19).trust, 75)
  assert.equal(run(19, { trust: 93 }).trust, 100)
  assert.equal(run(19, { trust: 93 }).assessment.benefits.partnership, 1)
  for (const level of [2, 3, 5, 9, 13, 19, 20])
    for (const z of [0, 1]) assert.ok(rankBenefit(level, z))
})
