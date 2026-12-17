import test from 'node:test'
import assert from 'node:assert/strict'
import { newShift, career, openFlight, tick, trust, notice, total, manifest } from '../src/state.js'
import { interpret, serve, openRequest } from '../src/service.js'
import { passengerCards, passengerReport, cardGallery, careDesk } from '../src/passengerCare.js'
import { albumUI } from '../src/album.js'
import { rosterUI } from '../src/rosterUI.js'
import { traffic } from '../src/bookings.js'

const en = (a) => a,
  zh = (_, b) => b
const restore = (s) => JSON.parse(JSON.stringify(s))
function start(day) {
  const s = newShift({ ...career(), day })
  assert.ok(openFlight(s))
  tick(s, 30)
  return s
}
function request(s) {
  const j = s.jobs.find((job) => job.special)
  assert.ok(j)
  assert.equal(openRequest(s, j.id), j)
  return j
}
function panel(s, j, l) {
  const button = (key, text) => '<button data-go="' + key + '">' + text + '</button>'
  return careDesk(s, j, { l, pic: () => '', name: () => '', button, primary: button, hint: en })
}

test('A foreign-language desk visit needs a real translation action and survives a language switch and resume', () => {
  for (const [day, right, before, after, cn] of [
    [2, 'print', /móvil/, /phone died/, /手机没电/],
    [6, 'map', /aéroport/, /changing flights/, /我要转机/],
  ]) {
    const s = start(day)
    const j = request(s)
    const deadline = s.deadline,
      due = j.due
    assert.match(panel(s, j, en), before)
    assert.match(panel(s, j, zh), /用工作平板翻译/)
    assert.doesNotMatch(panel(s, j, en), /issue:print/)
    assert.equal(serve(s, j.id, right, trust, notice), false)
    assert.ok(!interpret(s, 8))
    tick(s, 1.5)
    assert.ok(interpret(s, j.id))
    assert.equal(j.interpretedAt, 31.5)
    const r = restore(s),
      job = request(r)
    assert.equal(job.due, due)
    assert.equal(r.deadline, deadline)
    assert.equal(interpret(r, job.id), false)
    assert.match(panel(r, job, en), after)
    assert.match(panel(r, job, zh), cn)
    assert.equal(serve(r, j.id, 'receipt', trust, notice), false)
    assert.ok(serve(r, j.id, right, trust, notice))
    assert.equal(job.earned, 5)
    assert.equal(r.queue.filter((id) => id === j.id).length, 1)
    assert.deepEqual(passengerCards(r), [])
    tick(r, 500)
    assert.equal(r.ps[j.id].state, 'aboard')
    const cards = r.c.album.at(-1).passengerCards
    assert.equal(cards.length, 1)
    assert.equal(cards[0].id, j.id)
    assert.match(passengerReport(r, en), /A note from Ivy Lin/)
    assert.match(albumUI(r, true), /感谢卡 · 艾薇/)
    assert.equal(serve(r, j.id, right, trust, notice), undefined)
  }
})
test('VIP keeps the ordinary queue position. The checked instrument uses its actual bag tag. Both can send a souvenir.', () => {
  for (const day of [4, 5]) {
    const s = start(day)
    const j = request(s)
    const oldQueue = [...s.queue]
    const checked = restore(s.ps[j.id].checked)
    if (day === 4) {
      assert.equal(j.special, 'vip')
      assert.match(panel(s, j, zh), /隐私|歌迷/)
      assert.ok(serve(s, j.id, 'private', trust, notice))
    } else {
      assert.equal(j.special, 'instrument')
      assert.ok(checked.some((b) => b.tag === j.bagTag))
      assert.ok(panel(s, j, en).includes(j.bagTag))
      assert.ok(serve(s, j.id, j.pickup, trust, notice))
    }
    assert.deepEqual(s.queue, [...oldQueue, j.id])
    assert.deepEqual(s.ps[j.id].checked, checked)
    tick(s, 500)
    const cards = s.c.album.at(-1).passengerCards
    const gallery = cardGallery(cards, en)
    assert.match(gallery, day === 4 ? /Festival tour pin/ : /Signed concert ticket/)
    assert.equal(cards[0].id, j.id)
    assert.match(cardGallery(restore(cards), zh), day === 4 ? /巡演徽章/ : /签名音乐会门票/)
  }
})
test('Declining an early VIP request never skips a check. A missed flight or kiosk gives no note.', () => {
  const s = start(4),
    j = request(s)
  const oldQueue = [...s.queue]
  assert.equal(serve(s, j.id, 'early', trust, notice), false)
  assert.deepEqual(oldQueue, s.queue)
  assert.equal(j.status, 'waiting')
  assert.match(panel(s, j, en), /boarding group/)
  assert.ok(serve(s, j.id, 'private', trust, notice))
  s.deadline = s.elapsed + 0.01
  tick(s, 500)
  assert.notEqual(s.ps[j.id].state, 'aboard')
  assert.deepEqual(s.c.album.at(-1).passengerCards, [])
  const r = start(2),
    k = request(r)
  tick(r, 500)
  assert.equal(k.status, 'kiosk')
  assert.equal(interpret(r, k.id), false)
  assert.deepEqual(passengerCards(r), [])
  assert.equal(cardGallery(undefined, en), '')
})
test('Christmas and weekly peaks lift actual bookings, capped by equipment. Quiet A1 stays gentle.', () => {
  const counts = []
  for (const day of [11, 14, 9]) {
    const c = {
      ...career(),
      day,
      gates: 6,
      signed: { pacifica: { flights: 3 }, aurora: { flights: 2 } },
    }
    const jet = newShift(c, 'pacifica')
    const regional = newShift(c, 'aurora')
    counts.push([total(jet), total(regional)])
    for (const s of [jet, regional]) {
      assert.equal(s.f.bookings, total(s))
      assert.ok(total(s) <= s.f.capacity)
      assert.equal(new Set(manifest(s).map((p) => p.seat)).size, total(s))
      assert.ok(manifest(s).every((p) => p.checked.every((b) => b.owner === p.id)))
      assert.equal(s.neighbor.ps.length, s.neighbor.f.bookings)
    }
    if (traffic(c) === 'holiday') {
      assert.equal(jet.neighbor.f.bookings, 10)
      assert.match(rosterUI(jet, false, 'page'), /Holiday rush/)
      assert.match(rosterUI(jet, true, 'page'), /圣诞出行高峰/)
    }
  }
  assert.deepEqual(counts, [
    [96, 16],
    [108, 18],
    [120, 20],
  ])
  const quiet = newShift({ ...career(), day: 9 }, 'quiet')
  assert.equal(total(quiet), 10)
  assert.ok(openFlight(quiet))
  assert.equal(quiet.jobs[0].special, undefined)
  assert.equal(start(1).jobs[0].special, undefined)
})
