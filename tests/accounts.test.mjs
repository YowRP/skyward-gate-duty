import test from 'node:test'
import assert from 'node:assert/strict'
import { closeBooks, resumeIncome, yearSummary, yearBanner } from '../src/accounts.js'
const row = (day) => ({ day, grade: 'S', ledger: { service: 40, payroll: -6 }, gain: 34 })
const hour = 3600000
test('one capped rent credit per saved interval, only with duty history, no time or career progress', () => {
  const s = {
    savedAt: 1000,
    c: { gates: 6, tenant: 'books', day: 4, credits: 180, xp: 20, accounts: [] },
    clock: 83,
  }
  assert.equal(resumeIncome(s, 1000 + hour), 0)
  s.c.accounts.push(row(3))
  assert.equal(resumeIncome(s, 800), 0)
  assert.equal(resumeIncome(s, 1000 + hour / 2), 0)
  assert.equal(resumeIncome(s, 1000 + hour), 4)
  assert.equal(resumeIncome(s, 1000 + hour), 0)
  assert.equal(resumeIncome(s, 1000 + hour * 50), 32)
  assert.equal(s.c.credits, 216)
  assert.equal(s.c.xp, 20)
  assert.equal(s.clock, 83)
  assert.equal(s.c.years[1].away, 36)
  assert.equal(resumeIncome({ ...s, savedAt: undefined }, 1000 + hour * 80), 0)
})
test('reports survive rolling history, re-opening, and a closed year followed by offline rent', () => {
  const c = { accounts: [], credits: 0 },
    s = { c, savedAt: 1000 }
  for (c.day = 1; c.day <= 365; c.day++) {
    s.result = {}
    c.accounts.push(row(c.day))
    if (c.accounts.length > 90) c.accounts.shift()
    closeBooks(s)
    closeBooks(s)
  }
  c.day = 365
  assert.equal(c.years[1].duties, 365)
  assert.equal(c.years[1].income, 365 * 40)
  assert.equal(c.years[1].costs, 365 * 6)
  assert.match(
    yearBanner(s, (a) => a),
    /Passenger service/,
  )
  assert.match(
    yearSummary(c, (_, b) => b),
    /旅客服务奖/,
  )
  assert.equal(resumeIncome(s, 1000 + hour), 1)
  assert.equal(c.years[1].away, 0)
  assert.equal(c.years[2].away, 1)
})
