// An optional conversation before the PA. The airline can confirm what it
// actually accepted for check-in. Nothing here creates or moves a bag.
import { people, trust } from './state.js'

const available = (s) =>
  s.stage === 'arrival' &&
  !s.result &&
  s.checkIn !== 'waiting' &&
  s.c.day > 1 &&
  !s.f.international &&
  !s.f.quiet &&
  !s.groups &&
  s.f.kind !== 'cancel'

const identity = (p) => p.name || people[p.id][0]
function request(s) {
  if (!available(s)) return
  if (s.earlyRequest) return s.earlyRequest
  const pool = s.ps.filter(
    (p) =>
      p.id < 7 &&
      p.state === 'waiting' &&
      !p.issue &&
      p.checked?.length &&
      p.checked.every((b) => b.owner === p.id),
  )
  if (!pool.length) return
  // Honest mistakes, correct requests, and pressure to overstate a count
  // all lead to the same verification tool. No one receives queue priority.
  const kind = ['mistake', 'accurate', 'pressure'][s.c.day % 3]
  const p = pool[(s.c.day * 5 + 1) % pool.length]
  const actual = p.checked.length
  return {
    id: p.id,
    ref: p.ref,
    kind,
    claim: actual + Number(kind !== 'accurate'),
    delta: 0,
    previous: s.c.earlyHistory?.[identity(p)],
  }
}

function change(s, r, n) {
  const before = s.c.trust[0]
  trust(s, 0, n)
  r.delta += s.c.trust[0] - before
}
function remember(s, r, tone) {
  r.outcome = tone
  r.finished = s.elapsed
  const history = (s.c.earlyHistory ??= {})
  history[identity(s.ps[r.id])] = { tone, day: s.c.day }
}

export function earlyTick(s) {
  const r = s.earlyRequest
  if (r?.due == null || r.outcome) return
  if (s.stage !== 'arrival') {
    if (!r.late) change(s, r, -2)
    remember(s, r, 'missed')
    s.event++
  } else if (!r.late && s.elapsed >= r.due) {
    r.late = true
    change(s, r, -2)
    s.event++
  }
}

export function earlyAction(s, key) {
  earlyTick(s)
  const r = request(s)
  if (!r) return false
  const p = s.ps[r.id]
  if (!p || p.ref !== r.ref || p.issue || p.state !== 'waiting') return false
  if (key === 'open') {
    s.earlyRequest ??= r
    return true
  }
  if (!s.earlyRequest || r.outcome) return false
  if (key === 'check' && r.due == null) {
    if (!p.checked?.length || p.checked.some((b) => b.owner !== p.id)) return false
    r.due = s.elapsed + 35
    r.tags = p.checked.map((b) => b.tag)
  } else if (
    !r.tags ||
    p.checked.length !== r.tags.length ||
    !p.checked.every((b, i) => b.owner === p.id && r.tags[i] === b.tag)
  )
    return false
  else if (key === 'review' && r.disputed && !r.reviewed) {
    r.reviewed = true
    r.count = r.tags.length
  } else if (!r.disputed && r.count == null && /^count-[1-4]$/.test(key)) {
    const n = Number(key.slice(-1))
    if (!counts(r).includes(n)) return false
    if (n !== r.tags.length) {
      r.disputed = true
      change(s, r, -1)
    } else r.count = n
  } else if (r.count != null && replies(r).includes(key)) {
    // The written confirmation goes only to the requesting booking.
    // A spoken referral alone never constitutes a receipt.
    if (key !== 'refer') r.receipt = { ref: r.ref, checked: r.count, tags: r.tags.slice() }
    if (key === 'apology') change(s, r, Math.min(2, -r.delta))
    else if (key === 'explain') change(s, r, 2)
    remember(s, r, key)
  } else return false
  s.event++
  return true
}

const counts = (r) => {
  const n = r.tags.length
  const other = n === r.claim ? (n > 1 ? n - 1 : n + 1) : r.claim
  return (r.id + n) % 2 ? [other, n] : [n, other]
}
const replies = (r) => (r.disputed || r.late ? ['apology', 'brief'] : ['explain', 'refer'])
const amount = (n, l) => l(n + ' checked bag' + (n === 1 ? '' : 's'), n + ' 件托运行李')
function question(r, l) {
  if (r.kind === 'pressure')
    return l(
      'My hotel reimburses per bag. Can you put ' + r.claim + ' on the receipt?',
      '酒店按件报销。能在证明上写 ' + r.claim + ' 件吗？',
    )
  return l(
    'My hotel needs a receipt. I checked ' + r.claim + (r.claim === 1 ? ' bag.' : ' bags.'),
    '酒店要看托运证明。我托运了 ' + r.claim + ' 件。',
  )
}
function past(r, l) {
  if (!r.previous) return ''
  switch (r.previous.tone) {
    case 'missed':
      return l('Last time I never heard back.', '上次我一直没等到回复。')
    case 'explain':
      return l('You helped me before!', '上次也是你帮我的！')
    case 'apology':
      return l('Thanks for coming back to me last time.', '谢谢你上次特意回来跟我解释。')
    case 'brief':
      return l('I felt rushed last time.', '上次有点匆忙。')
    default:
      return l('Last time you sent me to baggage services.', '上次你让我去了行李服务台。')
  }
}
const remaining = (s, r) =>
  '<time data-await="' + r.due + '">' + Math.ceil(r.due - s.elapsed) + 's</time>'
export function earlyLink(s, { l, line, name }) {
  const r = request(s)
  if (!r || r.outcome) return ''
  const status = r.late
    ? l('Waiting for your reply', '正在等你回复')
    : r.disputed && !r.reviewed
      ? l('Supervisor requested', '请求主管协助')
      : r.due != null
        ? l('Reply in ', '请及时回复 ') + remaining(s, r)
        : l('Optional · Receipt', '可选 · 托运证明')
  return line('early:open', name(r.id) + ' · ' + status, 'bag')
}
function response(r, l) {
  if (r.outcome === 'missed')
    return l(
      'Boarding began before you replied. The unkept promise affected your grade.',
      '开始登机时仍未答复，失约影响了本班评级。',
    )
  if (r.outcome === 'refer')
    return l(
      'You explained where to request proof. No receipt issued.',
      '已指引旅客前往行李服务台，未开具证明。',
    )
  const count = amount(r.count, l)
  if (r.outcome === 'apology')
    return l('Apology accepted. Receipt matches ', '旅客接受道歉，证明已核实为 ') + count
  if (r.outcome === 'brief')
    return (
      l('Receipt sent without addressing the concern. ', '已发送证明，但未回应旅客的不满。') + count
    )
  return (
    (r.kind === 'pressure'
      ? l('You declined the extra bag and confirmed ', '你婉拒了多报一件的请求，如实确认了 ')
      : r.kind === 'mistake'
        ? l('You explained the mix-up and confirmed ', '你解释了件数差异，确认了 ')
        : l('You verified the claim and confirmed ', '你核实了旅客的说法，确认了 ')) + count
  )
}
export function earlyReport(s, l) {
  const r = s.earlyRequest
  if (!r?.outcome) return ''
  const p = s.ps[r.id]
  const who = l(p.name || people[p.id][0], p.zh || people[p.id][1])
  const cause =
    (r.disputed ? l('Draft blocked. ', '草稿与记录不符。') : '') +
    (r.late ? l('Promise overdue. ', '未能按时回复。') : '')
  return (
    '<section class="earlyReport"><b>' +
    who +
    ' · ' +
    l('Before boarding', '登机前') +
    (r.delta ? l(' · Trust ', ' · 信任 ') + (r.delta > 0 ? '+' : '') + r.delta : '') +
    '</b><p>' +
    cause +
    response(r, l) +
    '</p></section>'
  )
}

export function earlyPanel(s, { l, line, name, pic, hint, primary }) {
  const r = request(s),
    leave = line('desk', l('Return to desk', '返回柜台'), 'return')
  if (!r) return leave
  const p = s.ps[r.id]
  const header =
    '<div class="earlyHead">' +
    pic(r.id) +
    '<strong>' +
    name(r.id) +
    '<small>' +
    p.ref +
    '　·　' +
    p.seat +
    '</small></strong></div>'
  if (r.outcome) {
    const reply = {
      refer: l('All right. I’ll stop by the baggage desk.', '好的，我去行李服务台问问。'),
      brief: l('I have it now. I wish you’d explained.', '收到了。要是你能解释一下就好了。'),
      apology: l(
        'Thanks for sorting it out. I appreciate the apology.',
        '谢谢你愿意道歉，也帮我解决了。',
      ),
      explain:
        r.kind === 'pressure'
          ? l('Fair enough. I’ll send the hotel the actual count.', '好吧，我就按实际件数报销。')
          : l('That’s just what the hotel needs. Thanks!', '这就是酒店要的证明。谢谢！'),
    }
    return header + hint('“' + reply[r.outcome] + '”') + earlyReport(s, l) + leave
  }
  if (!r.tags) {
    const history = past(r, l)
    return (
      header +
      hint('“' + (history ? history + ' ' : '') + question(r, l) + '”') +
      hint(
        l(
          'Only confirm checked bags. Reply before boarding.',
          '只核实已托运的行李。请在登机前回复。',
        ),
      ) +
      primary(
        'early:check',
        l('“I’ll check and reply in 35s.”', '“我查一下，35 秒内回复。”'),
        'list',
      ) +
      leave
    )
  }
  const pressure = r.late
    ? '<p class="earlyAlert">' +
      l('“You said 35 seconds. Did you forget me?”', '“说好 35 秒，你是不是忘了我？”') +
      '</p>'
    : '<p class="earlyClock">' +
      l('Reply before boarding · ', '登机前请回复 · ') +
      remaining(s, r) +
      '</p>'
  const tags =
    '<section class="earlyTags"><b>' +
    l('Ground crew · Checked tags', '地勤 · 托运行李牌') +
    '</b>' +
    r.tags.map((t) => '<code>' + t + '</code>').join('') +
    (p.carryOn
      ? '<small>' + l('Cabin bag · Carried on board', '随身行李 · 带入客舱') + '</small>'
      : '') +
    '</section>'
  let body
  if (r.disputed && !r.reviewed) {
    body =
      hint(
        l(
          'The draft didn’t match the tags. “Could I speak to a supervisor?”',
          '草稿与行李牌不符。“能请主管来一下吗？”',
        ),
      ) + primary('early:review', l('Ask the supervisor', '请主管复核'), 'staff')
  } else if (r.count == null) {
    body =
      hint('“' + question(r, l) + '”') +
      tags +
      '<div class="draftChoices">' +
      counts(r)
        .map((n) => line('early:count-' + n, l('Draft · ', '草稿 · ') + amount(n, l), 'bag'))
        .join('') +
      '</div>'
  } else {
    const detail = r.reviewed
      ? l('Supervisor verified ', '主管已核实 ')
      : l('Verified · ', '已核实 · ')
    const signal =
      r.kind === 'pressure'
        ? l('“Can’t you just add my carry-on?”', '“把随身行李也算上，不行吗？”')
        : r.kind === 'mistake'
          ? l('“Oh, I counted my carry-on too.”', '“哦，我把随身行李也算进去了。”')
          : l('“Can you send that to me?”', '“能发给我吗？”')
    const labels = {
      apology: l('Apologize, explain and send', '道歉、说明并发送'),
      brief: l('Just send the receipt', '只发送证明'),
      explain:
        r.kind === 'pressure'
          ? l('Decline extra · Send verified count', '婉拒多报 · 发送实际件数')
          : l('Explain and send receipt', '解释并发送证明'),
      refer: l('Offer the baggage desk instead', '改为指引至行李服务台'),
    }
    body =
      '<div class="earlyTags">' +
      detail +
      amount(r.count, l) +
      '</div>' +
      hint(signal) +
      '<div class="replyChoices">' +
      replies(r)
        .map((key) => line('early:' + key, labels[key]))
        .join('') +
      '</div>'
  }
  return header + pressure + body + leave
}
