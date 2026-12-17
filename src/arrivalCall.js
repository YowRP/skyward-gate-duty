// A genuine incoming flight can request help during boarding. Store names,
// passenger ids and scheduled times before the neighboring stand turns again.
import { notice, trust } from './state.js'
import { searchBusy } from './cases.js'
import { away, transferTime, supportTime } from './coordination.js'

const spare = (s) =>
  !s.cover &&
  !(s.connectionJob?.until > s.elapsed) &&
  !(s.dispatch?.blocked && s.dispatch?.jam?.choice === 'mina') &&
  !away(s) &&
  !searchBusy(s) &&
  !(s.groups?.rush?.minaUntil > s.elapsed)

const options = [
  {
    title: ['Belt change', '行李转盘变更'],
    brief: [
      'Their baggage belt changed. Who can show them the way?',
      '行李转盘临时变更。谁能为他们指路？',
    ],
    meet: ['Meet them before baggage claim', '在行李提取区前接应'],
    desk: ['Ask the claim desk', '请行李服务台接手'],
    service: ['Claim desk', '行李服务台'],
    wait: 8,
  },
  {
    title: ['Shuttle stop moved', '接驳车站点变更'],
    brief: [
      'Their hotel shuttle moved to Bay 3. They still have the old stop on their tickets.',
      '酒店接驳车改在 3 号站台上客，两人的车票上还是原来的站点。',
    ],
    meet: ['Guide them to Bay 3', '引导前往 3 号站台'],
    desk: ['Ask the shuttle dispatcher', '请接驳车调度员接手'],
    service: ['Shuttle desk', '接驳车服务台'],
    wait: 6,
  },
  {
    title: ['Tight connection', '转机时间紧'],
    brief: [
      'The gate changed for their next flight. They need directions to the transfer hall.',
      '下一班航班换了登机口，两人需要指引前往中转大厅。',
    ],
    meet: ['Show them the transfer route', '指引中转路线'],
    desk: ['Ask the transfer desk', '请中转柜台接手'],
    service: ['Transfer desk', '中转柜台'],
    wait: 12,
  },
]
const topic = (j) => options[j.topic] || options[0]
const windowSeconds = 30
const eligible = (s) => !!(s.surge && s.neighbor && s.stage === 'boarding')
export const arrivalPending = (s) => !!(eligible(s) && s.arrivalCall && !s.arrivalCall.choice)

export function nextArrivalAt(s) {
  if (!eligible(s)) return Infinity
  const j = s.arrivalCall
  const n = s.neighbor
  if (j) {
    const boundary = j.choice ? j.readyAt : j.due
    return boundary > s.elapsed + 1e-7 ? boundary : Infinity
  }
  const next = s.elapsed + n.departure + 4 - n.elapsed
  return next > s.elapsed + 1e-7 ? next : Infinity
}

function incoming(s, n) {
  if (!n.from || !n.returnPath || !n.arrivals || n.arrivals.length < 2) return
  if (
    s.ps.every((p) => p.state === 'aboard') &&
    (!s.groups || s.groups.people.every((p) => p.state === 'aboard'))
  )
    return
  const offset = s.elapsed - n.elapsed
  const at = Math.max(n.turnedAt + offset, s.openAt)
  const pair = n.arrivals.slice(-2)
  const meet = pair[0].exitAt + n.returnPath.find((q) => q.phase === 'vestibule').start + offset
  const due = Math.min(at + windowSeconds, meet - transferTime)
  // Give even a request that comes in during preparation at least 23s. Skip a stale arrival if
  // boarding opened too late to send anyone to the right part of the hall.
  if (due > s.deadline || due - at < 23 || s.elapsed < at - 1e-7) return
  const point = n.returnPath.find((q) => q.phase === 'terminal' && q.z > 0)
  return {
    topic:
      (Number(n.from.number.replace(/[^0-9]/g, '')) +
        (s.f.international ? s.c.signed?.pacifica?.flights || 0 : 0)) %
      options.length,
    number: n.from.number,
    gate: n.f.gate,
    people: pair.map((p) => ({ id: p.id, name: p.name, zh: p.zh })),
    at,
    due,
    change: [0, 0],
    meetAt: pair[1].exitAt + point.end + offset,
    handoffAt: pair[1].exitAt + n.returnPath.at(-1).end + offset,
  }
}
function bump(s, key, value) {
  const before = s.c.trust[key]
  trust(s, key, value)
  s.arrivalCall.change[key] += s.c.trust[key] - before
}
function fallback(s, early) {
  const j = s.arrivalCall
  j.choice = early ? 'handover' : 'queue'
  j.answered = early ? s.elapsed : j.due
  j.readyAt = j.handoffAt + topic(j).wait + (early ? 0 : 10)
  if (!early) {
    bump(s, 1, -2)
    bump(s, 0, -1)
    notice(s, 'arrivalHandoff')
  }
  s.event++
}

export function advanceArrivalCall(s) {
  if (!s.arrivalCall && eligible(s)) {
    const job = incoming(s, s.neighbor)
    if (!job) return
    s.arrivalCall = job
    notice(s, 'arrivalCall')
  }
  const j = s.arrivalCall
  if (!j || j.done || s.result) return
  if (!j.choice) {
    if (s.elapsed >= j.due - 1e-7 || s.stage === 'closed')
      fallback(s, s.closed != null && s.closed < j.due)
    else return
  }
  if (s.elapsed < j.readyAt - 1e-7) return
  const n = s.neighbor
  if (!n || n.from?.number !== j.number) return
  // Never invent a completed handoff. The actual party must have reached
  // the terminal, and the service desk can only help once both have exited.
  if (
    !j.people.every(({ id }) => {
      const p = n.arrivals[id]
      return p?.throughAt != null && (j.choice === 'mina' || p.phase === 'arrived')
    })
  )
    return
  j.done = true
  if (j.choice === 'mina') bump(s, 0, 2)
  if (j.choice === 'mina' || j.choice === 'desk') notice(s, 'arrivalServed')
  else s.event++
}

export function arrivalAction(s, choice) {
  if (!arrivalPending(s) || s.elapsed >= s.arrivalCall.due) return false
  const j = s.arrivalCall,
    n = s.neighbor
  if (n.from?.number !== j.number) return false
  if (choice === 'mina') {
    if (!spare(s)) return false
    n.arrivalSentAt = n.elapsed
    n.arrivalOrigin = [-2.38, -4.46]
    j.readyAt = Math.max(j.meetAt, s.elapsed + transferTime)
    n.arrivalHomeAt = n.elapsed + Math.max(supportTime, j.readyAt - s.elapsed + transferTime + 2)
  } else if (choice === 'desk') {
    j.readyAt = j.handoffAt + topic(j).wait
    bump(s, 1, -1)
  } else return false
  j.choice = choice
  j.answered = s.elapsed
  s.event++
  return true
}

const names = (j, l) => j.people.map((p) => l(p.name, p.zh)).join(l(' & ', '、'))
const timer = (s, at) =>
  '<time data-await="' + at + '">' + Math.max(0, Math.ceil(at - s.elapsed)) + 's</time>'
const subject = (j, l) => l('Arrivals', '到达旅客') + ' · ' + j.gate + ' · ' + j.number
const outcome = (j, l) =>
  ({
    mina: l('Mina', '米娜') + ' · ' + l(...topic(j).meet),
    desk: l(...topic(j).service) + ' · ' + topic(j).wait + l('s wait', ' 秒等候'),
    queue: l('Unanswered · ', '未回应 · ') + (topic(j).wait + 10) + l('s wait', ' 秒等候'),
    handover: l('Handed over at gate closure', '关闸时已交接'),
  })[j.choice]

export function arrivalNext(s, l) {
  if (!arrivalPending(s)) return null
  const j = s.arrivalCall
  return ['arrivalCall', subject(j, l), l('Two travelers need directions.', '两位旅客需要指引。')]
}

export function arrivalLink(s, l) {
  const j = s.arrivalCall
  if (!arrivalPending(s)) {
    if (
      !j ||
      !eligible(s) ||
      j.done ||
      j.readyAt <= s.elapsed ||
      !['mina', 'desk'].includes(j.choice)
    )
      return ''
    return (
      '<button type="button" data-go="arrivalCall" class="surgeLink resuming"><b>' +
      j.gate +
      '</b><span>' +
      l('Handoff', '交接中') +
      '</span>' +
      timer(s, j.readyAt) +
      '</button>'
    )
  }
  return (
    '<button type="button" data-go="arrivalCall" class="surgeLink arrivalLink"><b>' +
    j.gate +
    '</b><span>' +
    l('Arrivals', '到达求助') +
    '</span>' +
    timer(s, j.due) +
    '</button>'
  )
}

export function arrivalPanel(s, l) {
  const j = s.arrivalCall
  if (!j) return ''
  const canSend = spare(s),
    problem = topic(j)
  const choice = (arg, title, detail, tag, disabled = false) =>
    '<button type="button" data-go="arrivalCall:' +
    arg +
    '"' +
    (disabled ? ' disabled' : '') +
    '><span><b>' +
    title +
    '</b><small>' +
    detail +
    '</small></span><strong>' +
    tag +
    '</strong></button>'
  const actions = j.choice
    ? '<div role="status" class="surgeResponse"><b>' +
      outcome(j, l) +
      '</b>' +
      (j.done
        ? l('Directions delivered', '已完成指引')
        : l('Handoff in ', '交接倒计时 ') + timer(s, j.readyAt)) +
      '</div>'
    : '<div class="surgeUrgency">' +
      l('If no one answers, they wait longer and lose trust.', '不回应会延长等候时间，影响信任。') +
      '</div><div class="surgeOptions">' +
      choice(
        'mina',
        l(...problem.meet),
        canSend
          ? l('Mina away up to 63s · passenger trust +2', '米娜离岗最多 63 秒 · 旅客信任 +2')
          : l('Mina is busy', '米娜正在执行其他任务'),
        l('Mina', '米娜'),
        !canSend,
      ) +
      choice(
        'desk',
        l(...problem.desk),
        l('Extra wait · team trust −1', '额外等候 · 团队信任 −1'),
        '+' + problem.wait + 's',
      ) +
      '</div>'
  const watch = s.neighbor?.from?.number === j.number && s.neighbor.elapsed < s.neighbor.openAt + 10
  return (
    '<section class="surgeCard"><header><span>' +
    subject(j, l) +
    '</span>' +
    (!j.choice ? '<b>' + timer(s, j.due) + '</b>' : '') +
    '</header><h2>' +
    l(...problem.title) +
    '</h2><b>' +
    names(j, l) +
    '</b><p>' +
    l(...problem.brief) +
    '</p>' +
    actions +
    '<div class="surgeJump">' +
    (watch
      ? '<button type="button" data-go="watchNeighbor">' +
        l('Watch arrivals', '查看到达现场') +
        '</button>'
      : '') +
    '<button type="button" data-go="back">' +
    l('Back to gate', '返回登机口') +
    '</button></div></section>'
  )
}

export function arrivalReport(s, l) {
  const j = s.arrivalCall
  if (!j) return ''
  const facts = [outcome(j, l), j.done ? l('Helped', '已指引') : l('Handoff pending', '等待交接')]
  for (const [i, n] of j.change.entries())
    if (n)
      facts.push(
        (i ? l('Team trust ', '团队信任 ') : l('Passenger trust ', '旅客信任 ')) +
          (n > 0 ? '+' : '') +
          n,
      )
  return (
    '<div class="surgeReport"><b>' +
    subject(j, l) +
    ' · ' +
    l(...topic(j).title) +
    '</b><p>' +
    names(j, l) +
    '<br>' +
    facts.join(' · ') +
    '</p></div>'
  )
}
