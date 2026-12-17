// One named booking needs a protected onward ride. The transfer desk's
// clock runs alongside the physical queue. The journey is never stranded.
import { canSendMina } from './readerPause.js'
export const radioBusy = (s) => s.stage === 'boarding' && (s.connectionJob?.until ?? 0) > s.elapsed
export function openConnection(s) {
  const rush = s.f.plan?.rush
  if (!rush) return
  const candidates = s.ps.filter((p) => p.issue == null && p.id < 8)
  const who = candidates[rush.seed % candidates.length]
  if (!who) return
  const at = s.openAt + rush.at
  s.connectionJob = { id: who.id, type: rush.type, at, due: at + rush.duration, fee: 0, change: 0 }
}
export function connectionAt(s) {
  const r = s.connectionJob
  if (!r) return Infinity
  if (!r.live) return r.at
  if (!r.choice) return r.due
  if (r.until && !r.done) return r.until
  return Infinity
}
function change(s, r, delta, trust) {
  const before = s.c.trust[0]
  trust(s, 0, delta)
  r.change += s.c.trust[0] - before
}
export function connectionStep(s, notice, trust) {
  const r = s.connectionJob
  if (!r || !['boarding', 'closed'].includes(s.stage)) return
  if (!r.live && s.elapsed >= r.at) {
    r.live = true
    notice(s, 'rides', r.id)
  }
  if (!r.live) return
  if (!r.choice && (s.elapsed >= r.due || s.stage === 'closed')) {
    r.choice = 'later'
    r.fee = 14
    change(s, r, -2, trust)
    notice(s, 'rideLate', r.id)
  }
  if (r.until && !r.done && s.elapsed >= r.until) {
    r.done = true
    change(s, r, 2, trust)
    notice(s, 'rideHeld', r.id)
  }
}
export function protectRide(s, choice, notice, trust) {
  const r = s.connectionJob
  if (!r?.live || s.stage !== 'boarding') return false
  if (choice === 'sorry' && r.choice === 'later' && !r.apology) {
    r.apology = true
    change(s, r, 1, trust)
    notice(s, 'rideRepaired', r.id)
    return true
  }
  if (r.choice || s.elapsed >= r.due) return false
  if (choice === 'mina' && canSendMina(s)) {
    r.until = s.elapsed + (r.type === 'coach' ? 16 : 21)
    notice(s, 'rideMina', r.id)
  } else if (choice === 'voucher') {
    r.fee = 8
    change(s, r, 1, trust)
    notice(s, 'rideTaxi', r.id)
  } else return false
  r.choice = choice
  r.answered = s.elapsed
  return true
}
const timer = (end, s) =>
  '<time data-await="' + end + '">' + Math.max(0, Math.ceil(end - s.elapsed)) + 's</time>'
const kind = (r, l) =>
  r.type === 'train' ? l('Last train', '末班列车') : l('Hotel shuttle', '酒店接驳车')
export function connectionLink(s, l) {
  const r = s.connectionJob
  if (!r?.live || s.stage !== 'boarding' || r.done || r.apology || r.choice === 'voucher') return ''
  const label =
    r.choice === 'later'
      ? l('Apologize', '向旅客致歉')
      : r.choice === 'mina'
        ? l('Mina on radio', '米娜通话中')
        : kind(r, l)
  return (
    '<button class="rideLink ' +
    (r.choice ? 'callOk' : 'callHot') +
    '" data-go="ride"><b>' +
    s.ps[r.id].seat +
    '</b>' +
    label +
    ' ' +
    (r.choice === 'later' ? '' : timer(r.until || r.due, s)) +
    '</button>'
  )
}
export function connectionPanel(s, { l, h2, hint, line, name, pic }) {
  const r = s.connectionJob
  const header =
    '<div class="persona">' + pic(r.id) + h2(name(r.id) + ' · ' + s.ps[r.id].seat) + '</div>'
  if (r.choice === 'later' && !r.apology)
    return (
      header +
      hint(
        l(
          'We missed the booking window. Transfers paid 14 for a later ride.',
          '错过预订时间，中转组已花 14 点安排下一班。',
        ),
      ) +
      line('protect:sorry', l('Apologize & confirm the ride', '致歉并确认接送'))
    )
  if (r.choice)
    return header + connectionReport(s, l) + line('back', l('Back to boarding', '返回登机口'))
  const seconds = r.type === 'coach' ? 16 : 21
  return (
    header +
    '<div class="radioCard"><strong>' +
    kind(r, l) +
    ' · ' +
    timer(r.due, s) +
    '</strong>' +
    l(
      'I might miss my ride after landing. Can you hold my seat?',
      '落地后我可能赶不上车，能帮我留个座吗？',
    ) +
    '</div>' +
    '<div class="rideChoices">' +
    line(
      'protect:mina',
      canSendMina(s)
        ? l('Ask Mina to call · ' + seconds + 's', '请米娜打电话 · 需 ' + seconds + ' 秒')
        : l('Mina is busy', '米娜正忙'),
      'staff',
      !canSendMina(s),
    ) +
    line('protect:voucher', l('Issue taxi voucher · −8', '发出租车券 · −8 点')) +
    '</div>' +
    hint(
      l('After cutoff, Transfers books a later ride for 14.', '超时后中转组会花 14 点安排下一班。'),
    )
  )
}
export function connectionReport(s, l) {
  const r = s.connectionJob
  if (!r?.live) return ''
  const story =
    r.choice === 'later'
      ? r.apology
        ? l('Later ride · You apologized', '安排下一班 · 已致歉')
        : l('Late reply · Later ride booked', '未及时回应 · 改乘下一班')
      : r.choice === 'mina'
        ? r.done
          ? l('Mina kept the booking', '米娜帮旅客留好了座位')
          : l('Mina on the radio', '米娜正在协调') + ' ' + timer(r.until, s)
        : l('Taxi voucher issued', '已发出租车券')
  return (
    '<div class="radioCard"><strong>' +
    s.ps[r.id].seat +
    ' · ' +
    kind(r, l) +
    '</strong>' +
    story +
    (r.fee ? ' · −' + r.fee + l(' credits', ' 点') : '') +
    (r.change ? l(' · Trust ', ' · 信任 ') + (r.change > 0 ? '+' : '') + r.change : '') +
    '</div>'
  )
}
