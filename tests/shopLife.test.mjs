import test from 'node:test'
import assert from 'node:assert/strict'
import { groupAction } from '../src/groups.js'
import { internationalPractice } from './flightFixture.mjs'
import { openFlight, closeGate, boarded, settle, tick, trust, newShift } from '../src/state.js'
import { handle, prepare, review, startDuty } from '../src/dispatch.js'
import { shopVisit, shopIncome, shopServing, goods } from '../src/shopLife.js'
import {
  openGuest,
  answerGuest,
  guestPanel,
  orderReport,
  shopPanel,
  openShop,
  matchOrder,
} from '../src/arcade.js'
import { arcade, internationalFloor } from '../src/internationalHall.js'
import { groupPose } from '../src/internationalMotion.js'
import { cardGallery, passengerCards } from '../src/passengerCare.js'
const en = (x) => x,
  zh = (_, v) => v
const ui = (l) => ({ l, h2: en, line: (k, a) => k + ' ' + a, hint: en })
const resume = (s) => JSON.parse(JSON.stringify(s))
const sales = (s) => s.groups.people.filter((p) => p.sale)

test('Real travelers come to the counter, tap to pay, and leave with a purchase, regardless of an optional pickup', () => {
  let s = internationalPractice()
  const store = arcade[0]
  s.pose = { x: 38, z: store.z }
  tick(s, 9)
  assert.ok(openShop(s, store))
  assert.ok(matchOrder(s, store, s.claims[store.id]))
  assert.equal(shopIncome(s), 0)
  const p = s.groups.people.find((p) => shopVisit(s, p)?.at === 13.5)
  const cash = s.c.credits
  tick(s, 4.45)
  assert.ok(shopServing(s, store.id))
  const atTill = groupPose(s.groups, p, s.elapsed)
  assert.ok(atTill.payment > 0.9)
  assert.ok(atTill.x > 38.4 && internationalFloor(atTill.x, atTill.z))
  assert.equal(p.sale, undefined)
  s = resume(s)
  tick(s, 0.1)
  const paid = s.groups.people.find((q) => q.id === p.id)
  assert.equal(paid.sale.shop, store.id)
  assert.equal(paid.parcel, store.id)
  assert.equal(shopIncome(s), paid.sale.cut)
  assert.equal(s.c.credits, cash)
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  tick(s, 12)
  assert.equal(sales(s).length, 3)
  assert.equal(shopServing(s, store.id), false)
  tick(s, 14)
  assert.equal(sales(s).length, 6)
  assert.equal(new Set(sales(s).map((p) => p.id)).size, 6)
  const once = shopIncome(s)
  s = resume(s)
  tick(s, 14)
  assert.equal(shopIncome(s), once)
  assert.equal(s.c.credits, cash)
  assert.ok(orderReport(s, en).includes(p.name))
  assert.ok(orderReport(s, zh).includes(p.zh))
})

test('Small groups produce fewer real purchases. Every guest keeps their checked-bag tags and personal receipt', () => {
  for (const [prior, n] of [
    [0, 6],
    [1, 4],
    [2, 5],
    [3, 3],
  ]) {
    const c = internationalPractice().c
    c.signed.pacifica.flights = prior
    const s = newShift(c, 'pacifica')
    s.checkIn = 'waiting'
    assert.ok(startDuty(s))
    const tags = () => s.groups.people.map((p) => p.checked.map((b) => b.tag))
    const before = tags()
    assert.ok(prepare(s, 'cabin'))
    assert.ok(openFlight(s))
    tick(s, 40)
    assert.equal(sales(s).length, n)
    for (const p of sales(s)) {
      const v = shopVisit(s, p)
      assert.equal(p.parcel, v.shop)
      assert.equal(p.sale.at, v.at)
      assert.ok(goods[v.shop][p.sale.pick])
    }
    assert.deepEqual(tags(), before)
  }
})

test('Checking a lane and suggesting a gift are distinct. Conversations stay with names when shortened flights reassign ids', () => {
  const s = internationalPractice()
  const guest = s.groups.people.find((p) => p.name === 'Mia Lowe')
  const hidden = s.groups.people.find((p) => p.inbound)
  assert.equal(openGuest(s, hidden.id), false)
  assert.equal(answerGuest(s, hidden.id, 'trip'), false)
  const prior = s.c.trust[0]
  const v = shopVisit(s, guest)
  assert.ok(guestPanel(s, guest.id, ui(en)).includes(guest.name))
  assert.ok(guestPanel(s, guest.id, ui(zh)).includes(guest.zh))
  assert.ok(answerGuest(s, guest.id, 'item' + v.pick))
  assert.equal(answerGuest(s, guest.id, 'lane'), false)
  assert.equal(s.c.trust[0], prior + 1)
  assert.ok(answerGuest(s, guest.id - 1, 'lane'))
  assert.equal(s.c.trust[0], prior + 1)
  assert.ok(answerGuest(s, guest.id - 2, 'trip'))
  assert.equal(s.c.trust[0], prior + 1)
  assert.equal(passengerCards(s).length, 0)
  const store = arcade[0]
  s.pose = { x: 38, z: store.z }
  assert.ok(openShop(s, store))
  tick(s, 17)
  assert.ok(guestPanel(s, guest.id, ui(en)).includes('your pick'))
  const c = resume(s.c)
  c.day++
  c.signed.pacifica.flights = 1
  const next = newShift(c, 'pacifica')
  const reg = next.groups.people.find((p) => p.name === guest.name)
  assert.notEqual(reg.id, guest.id)
  assert.match(guestPanel(next, reg.id, ui(zh)), /又见面了/)
  assert.doesNotMatch(guestPanel(next, guest.id, ui(zh)), /又见面了/)
  next.pose = { x: 38, z: store.z }
  assert.ok(openShop(next, store))
  tick(next, 17)
  assert.ok(reg.sale.regular)
  assert.match(shopPanel(next, store, ui(en)), /Welcome back/)
})

test('Real boarding and settlement produce a bilingual thank-you note and exactly one shop share', () => {
  let s = internationalPractice()
  const guest = s.groups.people.find((p) => p.name === 'Mia Lowe')
  assert.ok(answerGuest(s, guest.id, 'item' + shopVisit(s, guest).pick))
  for (const [i, name] of ['luz', 'noor', 'kai', 'rui', 'luca'].entries())
    assert.ok(groupAction(s, 'assign-' + i + '-' + name))
  assert.ok(groupAction(s, 'approve-escort'))
  assert.ok(prepare(s, 'cabin'))
  assert.ok(openFlight(s))
  tick(s, 32)
  assert.ok(handle(s, 'stow', trust))
  assert.ok(groupAction(s, 'seat-aisle'))
  tick(s, 10)
  assert.ok(groupAction(s, 'repair-borrow'))
  tick(s, 13)
  assert.ok(groupAction(s, 'catch-mina'))
  s = resume(s)
  while (boarded(s) < 120 && s.elapsed < s.deadline) tick(s, 0.5)
  assert.equal(boarded(s), 120)
  assert.ok(review(s))
  assert.ok(closeGate(s))
  const cash = s.c.credits
  tick(s, 600)
  assert.equal(s.result.ledger.arcade, shopIncome(s))
  assert.equal(s.c.credits, cash + s.result.gain)
  const cards = s.c.album.at(-1).passengerCards
  assert.ok(cardGallery(cards, en).includes(guest.name))
  assert.ok(cardGallery(cards, zh).includes(guest.zh))
  const saved = resume(s)
  settle(saved)
  assert.deepEqual(saved.c.accounts, s.c.accounts)
  assert.equal(saved.c.credits, s.c.credits)
})
