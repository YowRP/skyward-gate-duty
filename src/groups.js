import { partyTime } from './groupPA.js'
import { surgeHeld } from './surge.js'
import {
  initInternational,
  internationalSummary,
  internationalAction,
  moveInternational,
  internationalUI,
  internationalReport,
  checkedLines,
} from './internationalGroups.js'

// Aurora 20 uses the existing ten individual bookings and two supervised
// groups. Their records live separately so the original manifest's identity,
// family rules, lift assignment and desk interactions keep their indices.
import { acrossApron } from './apron.js'
import { trust } from './state.js'

const names = [
  ['Eva Soto', '伊娃'],
  ['Ian Ross', '伊恩'],
  ['Rui He', '何蕊'],
  ['Max Lau', '麦克斯'],
  ['Sara Noor', '莎拉'],
  ['Jay Moon', '杰伊'],
  ['Ana Ruiz', '安娜'],
  ['Finn Hart', '芬恩'],
  ['Yun Bai', '白芸'],
  ['Toby Chen', '托比'],
]
const titles = [
  ['Alpine club', '登山俱乐部'],
  ['Orchestra', '管弦乐团'],
]
const leaders = { luz: ['Luz', '露丝'], kai: ['Kai', '凯'] }
const laneX = 2.28,
  turnZ = 7.33,
  end = turnZ + 3.3

export function initGroups(s) {
  if (s.groups) return s.groups
  if (s.f.international && !s.result && s.stage !== 'closed') return initInternational(s)
  if (s.f.airline !== 'aurora' || s.c.gates < 2 || s.result || s.stage === 'closed') return null
  const direct = s.ps.length
  const count = Math.min(s.f.bookings ?? 20, s.f.capacity ?? 20, direct + names.length) - direct
  const split = Math.ceil(count / 2)
  const vacant = Array.from(
    { length: s.f.capacity ?? 20 },
    (_, i) => 1 + Math.floor(i / 2) + (i % 2 ? 'B' : 'A'),
  ).filter((seat) => !s.ps.some((p) => p.seat === seat))
  const people = Array.from({ length: count }, (_, i) => {
    const team = +(i >= split),
      row = i % split
    const [name, zh] = names[team * 5 + row]
    // Keep the western edge clear of Jules' pre-boarding stroll.
    const x = team ? 3.76 + row * 1.242 : -0.81 - row * 0.927
    const z = turnZ + [0.02, 0.097, -0.064, 0.08, -0.118][row]
    return {
      id: direct + i,
      name,
      zh,
      team,
      ref: 'AU' + s.c.day + '-' + (direct + i + 1),
      seat: vacant[i],
      x,
      z,
      y: 0,
      angle: Math.atan2((team ? 3.85 : -2.7) - x, 4.07 - z),
      walk: false,
      state: 'waiting',
      phase: 'terminal',
      reason: null,
      scannedAt: null,
      boardedAt: null,
      along: -Math.abs(x - laneX),
      startZ: z,
    }
  })
  const teams = [0, 1].map((id) => ({
    id,
    size: id ? count - split : split,
    offset: id ? split : 0,
    manager: null,
    priority: null,
    startedAt: null,
    completedAt: null,
  }))
  s.groups = { teams, people, lane: null, support: null, lesson: !s.c.groupLesson }
  return s.groups
}

const ready = (g, team) => !!(team.manager && team.priority && (team.id !== 0 || g.support))
export function groupSummary(s) {
  if (s.groups?.international) return internationalSummary(s)
  const g = s.groups
  if (!g) return { count: 0, total: 0, blocked: false }
  return {
    count: g.people.filter((p) => p.state === 'aboard').length,
    total: g.people.length,
    blocked: g.teams.some((t) => !ready(g, t)),
  }
}

export function groupAction(s, arg) {
  const g = s.groups
  if (!g || s.result || !['arrival', 'boarding'].includes(s.stage) || typeof arg !== 'string')
    return false
  if (g.international) return internationalAction(s, arg)
  if (/^bags-[01]$/.test(arg)) {
    const team = Number(arg.slice(5))
    g.viewBags = g.viewBags === team ? null : team
    s.event++
    return true
  }
  if (arg === 'lesson' || arg === 'skip') {
    g.lesson = arg === 'lesson'
    s.c.groupLesson = true
  } else if (arg === 'swap') {
    if (g.teams.some((t) => !t.manager || t.startedAt != null)) return false
    const [a, b] = g.teams
    ;[a.manager, b.manager] = [b.manager, a.manager]
  } else if (arg === 'approve-escort' || arg === 'approve-brief') {
    if (!g.teams[0].priority || g.teams[0].startedAt != null || g.support === arg.slice(8))
      return false
    g.support = arg.slice(8)
  } else {
    const m = /^(assign|priority)-([01])-(luz|kai|care|flow)$/.exec(arg)
    if (!m) return false
    const [, key, i, value] = m,
      team = g.teams[Number(i)]
    if (team.startedAt != null) return false
    if (key === 'assign') {
      if (!Object.hasOwn(leaders, value) || g.teams.some((t) => t.manager === value)) return false
      team.manager = value
    } else {
      if (!team.manager || !['care', 'flow'].includes(value) || team.priority === value)
        return false
      team.priority = value
    }
  }
  if (g.teams.every((t) => ready(g, t)) && arg !== 'lesson') {
    s.c.groupLesson = true
    g.lesson = false
  }
  s.event++
  return true
}

export const groupLaneBusy = (s) => s.groups?.lane != null
function scanSeconds(g, p) {
  const t = g.teams[p.team],
    care = t.priority === 'care'
  const matched = t.manager === (care ? 'luz' : 'kai')
  // Both options provide Eva with a non-audio briefing. Printed cards take
  // longer at the desk and allow the whole party to follow along.
  const briefing = p.id === 10 ? (g.support === 'brief' ? 6 : 2) : 0
  return (care ? 1.96 : 1.07) + (matched ? 0 : 0.76) + briefing
}

function admitTeam(s, time) {
  const g = s.groups
  if (
    surgeHeld(s) ||
    g.lane != null ||
    s.queue.length ||
    // A desk caller still owns their place in the direct stream. Avoid
    // sending a whole group through just before they can rejoin.
    s.ps.some((p) => p.state === 'visiting') ||
    s.dispatch?.blocked ||
    s.ps.filter((p) => p.scannedAt != null).length < 7
  )
    return
  // Let a ready party move while the other manager awaits player instructions.
  const next = g.teams
    .filter((t) => t.startedAt == null && ready(g, t) && (!g.byHand || partyTime(g, t) <= time))
    .sort((a, b) => (partyTime(g, a) || 0) - (partyTime(g, b) || 0))[0]
  if (!next) return
  next.startedAt = time
  g.lane = next.id
  for (const p of g.people) if (p.team === next.id) p.state = 'approach'
  s.event++
}

// One path coordinate per traveler. Both groups round the back of the line
// before entering the shared lane. A stopped scanner leaves a physical queue.
function approach(p, limit, dt) {
  const next = Math.max(p.along, Math.min(limit, p.along + dt * (1.13 + 0.045 * (p.id % 3))))
  const x = laneX + (p.team ? 1 : -1) * Math.max(0, -next)
  const z = next >= 0 ? turnZ - next : turnZ + (p.startZ - turnZ) * Math.min(1, -next / 1.45)
  const dist = Math.hypot(x - p.x, z - p.z)
  if (dist > 1e-6) {
    const angle = Math.atan2(x - p.x, z - p.z) - p.angle
    p.angle += Math.max(-6 * dt, Math.min(6 * dt, Math.atan2(Math.sin(angle), Math.cos(angle))))
  }
  p.walk = dist > 1e-6
  p.x = x
  p.z = z
  p.along = next
}

function finishTeam(s, t, time) {
  if (t.completedAt != null || s.groups.people.some((p) => p.team === t.id && p.state !== 'aboard'))
    return
  t.completedAt = time
  const care = t.priority === 'care',
    type = care ? 0 : 1
  const before = s.c.trust[type]
  trust(s, type, (care ? 2 : 1) + (t.id === 0 && s.groups.support === 'brief' ? 1 : 0))
  t.gain = s.c.trust[type] - before
}

// Called on the same substeps as the main queue. Existing passers can finish
// the walk after cutoff, but a cutoff never starts another scan.
export function moveGroups(s, dt, time) {
  const g = s.groups
  if (!g || dt <= 0 || !['boarding', 'closed'].includes(s.stage)) return
  if (g.international) return moveInternational(s, dt, time)
  const boarding = s.stage === 'boarding' && time < s.deadline
  if (boarding) admitTeam(s, time)
  let limit = end,
    inLine = false
  for (const p of g.people) {
    if (p.state === 'passing') {
      if (acrossApron(s, p, dt)) {
        p.state = 'aboard'
        p.reason = p.id === 10 ? g.support : 'scan'
        p.boardedAt = time + dt
        finishTeam(s, g.teams[p.team], time + dt)
        s.event++
      }
      continue
    }
    if (!boarding) {
      p.walk = false
      continue
    }
    if (g.lane !== p.team || p.state === 'aboard') continue
    if (p.state === 'scan' && time >= p.scanUntil && !surgeHeld(s)) {
      p.state = 'passing'
      p.scannedAt = time
      s.event++
      continue
    }
    if (p.state === 'approach') {
      approach(p, limit, dt)
      if (p.along === end) {
        p.state = 'scan'
        p.walk = false
        p.angle = Math.PI
        p.scanUntil = time + dt + scanSeconds(g, p)
        s.event++
      }
    }
    limit = p.along - 1.45
    inLine = true
  }
  if (!inLine && g.lane != null) g.lane = null
  if (boarding && time + dt >= s.deadline - 1e-6) {
    for (const p of g.people) {
      if (p.state === 'passing' || p.state === 'aboard') continue
      p.walk = false
      p.reason = ready(g, g.teams[p.team]) ? 'cutoff' : 'staffing'
    }
    g.lane = null
  }
}

const translate = (zh) => (en, cn) => (zh ? cn : en)
function status(g, t, zh) {
  const l = translate(zh)
  if (!t.manager) return l('Choose a manager', '选择负责人')
  if (!t.priority) return l('Choose a priority', '设置优先事项')
  if (!ready(g, t)) return l('Needs your approval', '等待你批准协助')
  if (t.completedAt != null) return l('All aboard', '全员已登机')
  if (t.startedAt == null) return l('Waiting for a clear lane', '等候通道空闲')
  return g.lane === t.id ? l('Boarding', '正在登机') : l('Walking to the aircraft', '正在走向飞机')
}
function consequence(g, t, zh) {
  const l = translate(zh),
    z = +!!zh
  if (!t.manager) return l('No manager assigned', '未安排负责人')
  const leader = leaders[t.manager][z]
  if (!t.priority) return leader + ' · ' + l('No priority set', '未设置优先事项')
  const role =
    t.priority === 'care' ? l('Passenger care', '旅客关怀') : l('Fast checks', '快速验票')
  const support =
    t.id === 1
      ? ''
      : !g.support
        ? l(' · Assistance unconfirmed', ' · 未确认协助')
        : g.support === 'brief'
          ? l(' · Printed directions', ' · 书面指引')
          : l(' · Escort', ' · 专人陪同')
  const gain = t.gain
    ? (t.priority === 'care'
        ? l(' · Passenger trust +', ' · 旅客信任 +')
        : l(' · Team trust +', ' · 团队信任 +')) + t.gain
    : ''
  return leader + ' · ' + role + support + gain
}
function heading(g, t, zh) {
  const party = g.people.filter((p) => p.team === t.id)
  const aboard = party.filter((p) => p.state === 'aboard').length
  return (
    '<div class="groupHeading"><span>' +
    titles[t.id][+!!zh] +
    '</span><b>' +
    aboard +
    ' / ' +
    party.length +
    '</b></div>' +
    '<div class="groupTrack" aria-hidden="true">' +
    party.map((p) => '<i class="' + p.state + '"></i>').join('') +
    '</div>'
  )
}

export function groupUI(s, zh) {
  if (s.groups?.international) return internationalUI(s, zh)
  const g = s.groups
  if (!g) return ''
  const l = translate(zh),
    z = +!!zh,
    summary = groupSummary(s)
  const btn = (key, txt, selected = false, disabled = false) =>
    '<button type="button" data-go="group:' +
    key +
    '"' +
    (selected ? ' class="isChosen" aria-pressed="true"' : '') +
    (disabled || selected ? ' disabled' : '') +
    '>' +
    (selected ? '✓ ' : '') +
    txt +
    '</button>'
  const next = g.teams.find((t) => !ready(g, t))
  const instruction = !next
    ? l(
        'Keep the lane clear while both managers supervise their groups.',
        '两位负责人带领团队登机，请保持通道畅通。',
      )
    : !next.manager
      ? l('Choose a different manager for each group.', '给每队安排一位不同的负责人。')
      : !next.priority
        ? l(
            'Choose a priority. Matching the manager’s specialty shortens each scan.',
            '设置优先事项。与负责人专长匹配时，验票更快。',
          )
        : l(
            'Both options support Eva. Will you spend more time to help the whole group?',
            '两种方式都能帮助伊娃。要多花一点时间照顾全队吗？',
          )
  const intro = g.lesson
    ? '<aside class="teamLesson"><b>' +
      l(
        'Two groups · ' + summary.total + ' travelers',
        '两个团队，共 ' + summary.total + ' 位旅客',
      ) +
      '</b><p>' +
      instruction +
      '</p>' +
      btn('skip', l('Hide tip', '收起提示')) +
      '</aside>'
    : '<div class="teamHelp">' + btn('lesson', l('How groups work', '团队登机指南')) + '</div>'
  const cards = g.teams
    .map((t) => {
      const locked = t.startedAt != null || s.stage === 'closed'
      const party = g.people.filter((p) => p.team === t.id)
      const memberList = party.map((p) => (zh ? p.zh : p.name)).join(l(' · ', '、'))
      const bagCount = party.reduce((sum, p) => sum + (p.checked?.length ?? 0), 0)
      const show = g.viewBags === t.id
      const baggage = Array.isArray(party[0]?.checked)
        ? '<div class="teamHelp">' +
          btn(
            'bags-' + t.id,
            (show ? l('Hide bag tags', '收起行李牌') : l('Checked bags', '托运行李')) +
              ' · ' +
              bagCount,
          ) +
          '</div>' +
          (show
            ? party
                .map(
                  (p) =>
                    '<div class="teamRecord"><b>' +
                    p.seat +
                    ' · ' +
                    (zh ? p.zh : p.name) +
                    '</b><span>' +
                    checkedLines(p, zh) +
                    '</span></div>',
                )
                .join('')
            : '')
        : ''
      let controls = ''
      if (locked) controls = '<p>' + consequence(g, t, zh) + '</p>'
      else {
        controls =
          '<div class="teamChoice' +
          (g.lesson && next === t && !t.manager ? ' teamCue' : '') +
          '">' +
          Object.keys(leaders)
            .map((m) => {
              const taken = g.teams.some((o) => o !== t && o.manager === m)
              const label =
                leaders[m][z] +
                ' · ' +
                (taken
                  ? l('Assigned', '已分配')
                  : m === 'luz'
                    ? l('Care', '关怀专长')
                    : l('Speed', '效率专长'))
              return btn('assign-' + t.id + '-' + m, label, t.manager === m, taken)
            })
            .join('') +
          '</div>'
        if (t.manager) {
          controls +=
            '<div class="teamChoice' +
            (g.lesson && next === t && !t.priority ? ' teamCue' : '') +
            '">' +
            btn(
              'priority-' + t.id + '-care',
              l('Care · Passenger +2', '细致协助 · 旅客 +2'),
              t.priority === 'care',
            ) +
            btn(
              'priority-' + t.id + '-flow',
              l('Fast · Team +1', '快速验票 · 团队 +1'),
              t.priority === 'flow',
            ) +
            '</div>'
        }
        if (t.id === 0 && t.priority)
          controls +=
            '<div class="teamSupport"><p>' +
            l(
              'Eva can’t hear the PA. Choose how she gets boarding instructions.',
              '伊娃听不到广播。请决定如何让她了解登机流程。',
            ) +
            '</p><div class="teamChoice' +
            (g.lesson && next === t ? ' teamCue' : '') +
            '">' +
            btn('approve-escort', l('Escort · 2s', '专人陪同 · 2 秒'), g.support === 'escort') +
            btn(
              'approve-brief',
              l('Print for all · 6s · +1 trust', '全队发指引 · 6 秒 · 信任 +1'),
              g.support === 'brief',
            ) +
            '</div></div>'
      }
      return (
        '<section class="teamBox team' +
        t.id +
        '">' +
        heading(g, t, zh) +
        '<small>' +
        memberList +
        '</small><strong>' +
        status(g, t, zh) +
        '</strong>' +
        controls +
        baggage +
        '</section>'
      )
    })
    .join('')
  return (
    '<div class="teamPanel"><div class="teamIntro"><b>Aurora 20</b><span>' +
    l('Groups', '团队') +
    ' · ' +
    summary.count +
    '/' +
    summary.total +
    '</span></div>' +
    intro +
    '<p>' +
    l(
      'Groups follow the main queue. Each completed group earns trust.',
      '主队列通过后安排团队登机。每队全员登机可获得信任。',
    ) +
    '</p>' +
    cards +
    (g.teams.every((t) => t.manager && t.startedAt == null) && s.stage !== 'closed'
      ? '<div class="teamHelp">' + btn('swap', l('Swap managers', '对调负责人')) + '</div>'
      : '') +
    '</div>'
  )
}

export function groupReport(s, zh) {
  if (s.groups?.international) return internationalReport(s, zh)
  const g = s.groups
  if (!g) return ''
  const l = translate(zh),
    z = +!!zh
  return g.teams
    .map((t) => {
      const party = g.people.filter((p) => p.team === t.id)
      const aboard = party.filter((p) => p.state === 'aboard').length
      const rows = party
        .map((p) => {
          const outcome =
            p.state === 'aboard'
              ? l('Aboard', '已登机')
              : p.state === 'passing'
                ? l('On apron at departure', '起飞时仍在机坪')
                : !ready(g, t)
                  ? l('Awaiting decision', '等待决定')
                  : p.state === 'scan'
                    ? l('Scan incomplete', '扫码未完成')
                    : l('Gate closed', '登机口已关闭')
          return (
            '<div class="teamRecord"><span>' +
            p.seat +
            ' · ' +
            (zh ? p.zh : p.name) +
            checkedLines(p, zh) +
            '</span><b>' +
            outcome +
            '</b></div>'
          )
        })
        .join('')
      return (
        '<details class="teamBox team' +
        t.id +
        '"' +
        (aboard < party.length ? ' open' : '') +
        '><summary>' +
        titles[t.id][z] +
        ' · ' +
        aboard +
        ' / ' +
        party.length +
        '</summary><p>' +
        consequence(g, t, zh) +
        '</p>' +
        rows +
        '</details>'
      )
    })
    .join('')
}
