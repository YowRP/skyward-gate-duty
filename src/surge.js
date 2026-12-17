import { aisleStopped } from './incident.js'
// The aircraft can suspend new admissions without interrupting the walk
// of passengers already cleared to the apron or bridge.
import { people, notice, trust } from './state.js'
import { releaseAfter } from './rush.js'
import { teamOffset, teamSize, reachesReader } from './internationalMotion.js'

const cases = [
  {
    title: ['Aisle blocked', '过道拥堵'],
    message: [
      'The cabin aisle is full. How should we guide the next travelers?',
      '客舱过道堵住了。下一批旅客怎么引导？',
    ],
    care: ['Escort by row', '按排数逐一引导'],
    rapid: ['Call a second usher', '临时加派引导员'],
    rapidCost: 1,
    time: [14, 5],
  },
  {
    title: ['Crowded bins', '行李架拥挤'],
    message: [
      'People are stopping to find overhead space. The rear rack is clear.',
      '旅客正在过道里找空位放行李。后舱还有空位。',
    ],
    care: ['Make room near their seats', '整理座位附近的行李架'],
    rapid: ['Use the rear rack', '引导使用后舱行李架'],
    rapidCost: 0,
    time: [16, 4],
  },
  {
    title: ['Tight connections', '转机时间紧'],
    message: [
      'Travelers are stopping at the door to ask where to transfer after landing.',
      '旅客堵在舱门口，询问落地后怎么转机。',
    ],
    care: ['Explain each connection', '逐一说明转机路线'],
    rapid: ['Hand out terminal maps', '发放航站楼地图'],
    rapidCost: 0,
    time: [13, 6],
  },
  {
    title: ['Mixed-up rows', '座位排数混乱'],
    message: [
      'Passengers are turning back in the aisle. Their seats are valid but hard to find.',
      '座位号有效，但旅客找不到对应的排数，在过道来回折返。',
    ],
    care: ['Mark rows on passes', '在登机牌上标注排数'],
    rapid: ['Post staff at each turn', '抽调人员分段引导'],
    rapidCost: 1,
    time: [12, 4],
  },
  {
    title: ['Boarding crowd', '登机通道拥挤'],
    message: [
      'Two parties have reached the door together. Crew need a clear path for the next arrivals.',
      '两拨旅客同时到达舱门。乘务组需要疏通后续登机通道。',
    ],
    care: ['Guide each party in turn', '分批引导两组旅客'],
    rapid: ['Send a floor marshal', '临时调派现场引导员'],
    rapidCost: 1,
    time: [15, 5],
  },
]

export function initSurge(s) {
  if (
    s.surge ||
    s.c.day <= 1 ||
    s.f.kind === 'cancel' ||
    (s.f.plan && s.f.kind === 'calm') ||
    s.f.quiet
  )
    return
  const partner = s.c.signed?.[s.f.airline]?.flights || 0
  s.surge = {
    seed: s.f.plan?.wave ?? (s.c.day + s.f.port + partner * 2) % cases.length,
    waves: s.c.level >= 13 ? 2 : 1,
    relief: s.c.level >= 20,
    history: [],
    current: null,
  }
}

export function surgeHeld(s, team, time) {
  if (s.stage === 'boarding' && aisleStopped(s, time)) return true
  const call = s.surge?.current
  return (
    s.stage === 'boarding' && !!call && (team == null || call.lane == null || call.lane === team)
  )
}

function change(s, job, type, amount) {
  const before = s.c.trust[type]
  trust(s, type, amount)
  job.change[type] += s.c.trust[type] - before
}

// Wait for an actual traveler who still needs admission. A queue can clear
// early or come to a standstill while another case is open. Never manufacture
// a phantom customer or remove the passenger from their current party.
function nextTraveler(s, time) {
  const { surge: wave, groups: g } = s
  const second = wave.history.length > 0
  const age = time - s.openAt
  if (s.f.international) {
    if (!g?.rush || age < (wave.waves > 1 ? 86 : 104) - 1e-7) return
    if (second) {
      const remaining = g.teams.reduce((n, t) => n + teamSize(t) - t.released, 0)
      if (time < wave.history[0].until + 4 || (remaining > 7 && age < 151)) return
    }
    // Only select a managed line with a real traveler at the front. A reader
    // failure, transfer briefing or outstanding approval has its own response.
    let next,
      busiest = -Infinity
    for (let offset = 0; offset < g.teams.length; offset++) {
      const t = g.teams[(offset + wave.seed) % g.teams.length]
      if (!t.manager || t.released >= teamSize(t) || (t.id === 0 && !g.support)) continue
      if (releaseAfter(g, t) > time || reachesReader(g, t) > time) continue
      const p = g.people[teamOffset(t) + t.released]
      if (p.state !== 'waiting' || p.startedAt != null || p.id === wave.history[0]?.id) continue
      if (p.inbound && p.arrivedAt == null) continue
      const fault = g.fault?.kind === 'transfer' ? p.inbound : t.id === 3
      if (fault && (!g.fault?.choice || g.fault.until > time)) continue
      // The fastest line has filled the aisle. Avoid piling the first hold
      // onto a lane already dealing with a fault, late shuttle or reserve.
      const load =
        t.released -
        (t.id === g.rush.reserve?.choice ? 50 : 0) -
        ([1, 2, 3].includes(t.id) ? 25 : 0)
      if (load > busiest) {
        busiest = load
        next = p
      }
    }
    return next
  }
  if (s.dispatch?.blocked) return
  if (g) {
    const waiting = g.people.filter((p) => p.scannedAt == null)
    if (waiting.length > (second ? 2 : wave.waves > 1 ? g.people.length - 1 : 4)) return
    return waiting.find((p) => p.state === 'scan')
  }
  const lead = s.ps[s.queue[0]]
  if (!lead || lead.state !== 'scan') return
  const left = s.ps.reduce((n, p) => n + Number(p.scannedAt == null), 0)
  if (left > (second ? 1 : wave.waves > 1 ? 4 : 2)) return
  return lead
}

export function finishSurge(s, time = s.elapsed) {
  if (!s.surge) return
  for (const j of s.surge.history) {
    if (j.boardedAt != null) continue
    const p = s.ps[j.id] || s.groups?.people.find((p) => p.id === j.id)
    if (p?.state !== 'aboard') continue
    j.boardedAt = p.boardedAt ?? time
    // The player's promise only earns trust when the named person arrives.
    if (j.choice === 'care' || j.choice === 'relief') change(s, j, 0, j.lost + 1)
  }
}

export function advanceSurge(s, time) {
  const wave = s.surge
  if (!wave || s.stage !== 'boarding' || aisleStopped(s, time)) return
  finishSurge(s, time)
  const j = wave.current
  if (j) {
    if (!j.choice && !j.concern && time >= j.warnAt - 1e-7) {
      j.concern = true
      change(s, j, 0, -2)
      j.lost = -j.change[0]
      s.event++
    }
    if (!j.choice && j.takeoverAt != null && time >= j.takeoverAt - 1e-7) {
      j.choice = 'crew'
      j.answered = j.takeoverAt
      j.until = j.takeoverAt + 4
      change(s, j, 1, -2)
      s.event++
    }
    if (j.choice && time >= j.until - 1e-7) {
      j.cleared = true
      wave.history.push(j)
      wave.current = null
      notice(s, 'surgeClear')
    }
    return
  }
  if (wave.history.length >= wave.waves) return
  const p = nextTraveler(s, time)
  if (!p) return
  const second = wave.history.length > 0
  const advanced = wave.waves > 1
  wave.current = {
    id: p.id,
    lane: s.f.international && !second ? p.team : null,
    name: p.name ? [p.name, p.zh] : people[p.id].slice(0, 2),
    seat: p.seat,
    kind: (wave.seed + (second ? 2 : 0)) % cases.length,
    at: time,
    warnAt: time + (advanced ? 17 : 21),
    takeoverAt: advanced ? null : time + 24,
    change: [0, 0],
    lost: 0,
  }
  // The shared PA formatter only accepts direct manifest ids. The panel
  // and call record always use the full managed passenger identity.
  notice(s, 'surge', p.id < s.ps.length ? p.id : undefined)
}

export function surgeAction(s, choice) {
  if (!s.surge?.current || !surgeHeld(s) || s.elapsed >= s.deadline) return false
  const wave = s.surge,
    j = wave.current
  if (j.choice || !['rapid', 'care', 'relief'].includes(choice)) return false
  if (choice === 'relief' && !wave.relief) return false
  const item = cases[j.kind]
  if (choice === 'relief') wave.relief = false
  if (choice === 'rapid') change(s, j, item.rapidCost, -1)
  j.choice = choice
  j.answered = s.elapsed
  j.until = s.elapsed + (choice === 'relief' ? 2 : item.time[+(choice === 'rapid')])
  s.event++
  return true
}

const heldTitle = (j, l) =>
  (j.lane == null ? '' : 'ABCDE'[j.lane] + ' · ') + l(...cases[j.kind].title)
const holdScope = (j, l) =>
  j.lane == null ? l('Boarding hold', '登机暂停') : l('Lane hold', '通道暂停')
const who = (j, l) => l(...j.name) + ' · ' + j.seat
const timer = (s, at) =>
  '<time data-await="' + at + '">' + Math.max(0, Math.ceil(at - s.elapsed)) + 's</time>'
const response = (j, choice, l) => {
  if (!choice) return l('No response', '未回复')
  if (choice === 'relief') return l('Relief crew', '机动支援组')
  if (choice === 'crew') return l('Crew took over', '乘务组接手')
  return l(...cases[j.kind][choice])
}

export function surgeNext(s, l) {
  if (!s.surge?.current || !surgeHeld(s)) return null
  const j = s.surge.current
  if (j.choice) return null
  return ['surge', heldTitle(j, l), holdScope(j, l) + ' · ' + who(j, l)]
}

export function surgeLink(s, l) {
  if (!s.surge?.current || !surgeHeld(s)) return ''
  const j = s.surge.current
  return (
    '<button type="button" data-go="surge" class="surgeLink ' +
    (j.choice ? 'resuming' : '') +
    '"><b>' +
    (j.choice ? '✓' : '!') +
    '</b><span>' +
    (j.choice ? l('Crew working', '乘务组处理中') : heldTitle(j, l)) +
    '</span>' +
    (j.choice ? timer(s, j.until) : ' ›') +
    '</button>'
  )
}

const jump = (s, l) =>
  '<div class="surgeJump">' +
  (s.groups
    ? '<button type="button" data-go="groups">' + l('Group desk', '团队柜台') + '</button>'
    : '') +
  '<button type="button" data-go="back">' +
  l('Back to gate', '返回登机口') +
  '</button></div>'

export function surgePanel(s, l) {
  const wave = s.surge
  if (!wave) return ''
  const j = wave.current ?? wave.history.at(-1)
  if (!j) return ''
  const item = cases[j.kind]
  const decision = (key, hint, time) =>
    '<button type="button" data-go="surge:' +
    key +
    '"><span><b>' +
    response(j, key, l) +
    '</b><small>' +
    hint +
    '</small></span><strong>' +
    time +
    's</strong></button>'
  const prompt = !j.choice
    ? (j.concern
        ? l('Passengers waiting · trust −', '旅客久等 · 信任 −') + j.lost
        : l('Trust at risk in ', '信任下降倒计时 ') + timer(s, j.warnAt)) +
      (j.takeoverAt != null
        ? l(' · Crew takeover ', ' · 乘务组接手 ') + timer(s, j.takeoverAt)
        : l(' · Your call', ' · 等你决定'))
    : ''
  return (
    '<section class="surgeCard"><header><span>' +
    (j.cleared ? l('Boarding resumed', '恢复登机') : holdScope(j, l)) +
    '</span><b>' +
    l('Gate closes ', '关闸倒计时 ') +
    timer(s, s.deadline) +
    '</b></header><h2>' +
    heldTitle(j, l) +
    '</h2><b>' +
    who(j, l) +
    '</b><p>' +
    l(...item.message) +
    (j.lane == null ? '' : l(' Other lanes can board.', '其他通道继续登机。')) +
    '</p>' +
    (j.choice
      ? '<div role="status" class="surgeResponse"><b>' +
        response(j, j.choice, l) +
        '</b><span>' +
        (j.cleared
          ? l('Cleared to continue', '已获准继续登机')
          : l('Resuming in ', '恢复倒计时 ') + timer(s, j.until)) +
        '</span></div>'
      : '<div class="surgeUrgency">' +
        prompt +
        '</div><div class="surgeOptions">' +
        decision(
          'care',
          j.lost
            ? l('Recover trust on boarding', '登机后挽回信任')
            : l('Passenger trust +1 on boarding', '登机后旅客信任 +1'),
          item.time[0],
        ) +
        decision(
          'rapid',
          item.rapidCost
            ? l('Team trust −1', '团队信任 −1')
            : l('Passenger trust −1', '旅客信任 −1'),
          item.time[1],
        ) +
        (wave.relief
          ? decision(
              'relief',
              l('Once per flight · trust +1 on boarding', '每班一次 · 登机后信任 +1'),
              2,
            )
          : '') +
        '</div>') +
    jump(s, l) +
    '</section>'
  )
}

export function surgeReport(s, l) {
  if (!s.surge) return ''
  const calls = s.surge.history.concat(s.surge.current || [])
  if (!calls.length) return ''
  return (
    '<div class="surgeReport"><b>' +
    l('Cabin calls', '客舱呼叫') +
    '</b>' +
    calls
      .map((j) => {
        const passenger =
          (s.people || s.ps || []).find((p) => p.id === j.id) ||
          s.groups?.people.find((p) => p.id === j.id)
        const signed = (n) => (n > 0 ? '+' : '') + n
        const trust = []
        if (j.change[0]) trust.push(l('Passenger trust ', '旅客信任 ') + signed(j.change[0]))
        if (j.change[1]) trust.push(l('Team trust ', '团队信任 ') + signed(j.change[1]))
        return (
          '<p><b>' +
          who(j, l) +
          ' · ' +
          heldTitle(j, l) +
          '</b><br>' +
          [
            response(j, j.choice, l),
            j.cleared
              ? Math.ceil(j.until - j.at) + l('s hold', ' 秒暂停')
              : l('Still held at cutoff', '关闸前未放行'),
            passenger?.state === 'aboard' || j.boardedAt != null
              ? l('Aboard', '已登机')
              : l('Missed', '未登机'),
            ...trust,
          ].join(' · ') +
          '</p>'
        )
      })
      .join('') +
    '</div>'
  )
}
