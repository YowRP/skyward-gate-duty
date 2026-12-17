// Pacifica's live manifest. A manager checks a party in parallel with the
// other managers. A check releases one traveler to the shared group scanner.
// The ten individual bookings keep their own gate lane and case workflow.
import {
  newRush,
  advanceRush,
  rushPending,
  rushAction,
  releaseAfter,
  rushCause,
  confirmRush,
  rushStatus,
  rushTabs,
  rushDecision,
  minaReader,
  rushNote,
  rushReport,
  shuttleAt,
  shuttleWalk,
} from './rush.js'
import { notice, trust } from './state.js'
import { surgeHeld } from './surge.js'
import { offerReserve, speedUp } from './reserve.js'
import { waiting } from './service.js'
import {
  fullTeam,
  teamSize,
  teamOffset,
  transferStart,
  reachesReader,
  queueAtReader,
  groupPose,
} from './internationalMotion.js'

const prepTime = 6
const interval = 1.2
export const faultAfter = 42
const transferTeam = 2
const transferMember = (p) =>
  p.team === transferTeam && (p.inbound ?? p.teamIndex >= transferStart())
const hasTransfer = (g) => g.fault?.kind === 'transfer'

const skills = {
  kai: ['Kai', '凯', 'Connections', '转机'],
  luca: ['Luca', '卢卡', 'Study tours', '研学团'],
  luz: ['Luz', '露丝', 'Extra care', '特别关怀'],
  rui: ['Rui', '小芮', 'Sports gear', '运动器材'],
  noor: ['Noor', '努尔', 'Families', '亲子家庭'],
}
const teams = [
  [
    'A',
    'Seniors',
    '长者团',
    'luz',
    'Some guests need a slower briefing.',
    '部分长者需要耐心讲解。',
  ],
  [
    'B',
    'Families',
    '家庭团',
    'noor',
    'Several families need help finding their rows.',
    '几户家庭需要协助寻找座位。',
  ],
  [
    'C',
    'Transfers',
    '转机团',
    'kai',
    'Several guests have tight connections.',
    '几位旅客转机时间很紧。',
  ],
  [
    'D',
    'Swim team',
    '游泳队',
    'rui',
    'The coach is checking the equipment tags.',
    '教练正在核对器材行李牌。',
  ],
  [
    'E',
    'Students',
    '学生团',
    'luca',
    'A teacher needs a head count for the class.',
    '老师需要清点全班人数。',
  ],
]

// Pair localized names explicitly. Stable ordering keeps references, baggage
// tags, seats and debrief rows tied to the same person on save or replay.
const guestList = [
  'May Lim|林美玉',
  'Henry Goh|吴亨利',
  'Shu Fen Lam|林淑芬',
  'James Chan|陈占士',
  'Sam Ng|黄志明',
  'Yoko Abe|阿部洋子',
  'Pran Shah|普兰·沙阿',
  'Jean Noel|让·诺埃尔',
  'Rosie Hall|罗丝·霍尔',
  'Li Guo|郭丽',
  'Victor Su|苏维克',
  'Sofia Costa|索菲娅·科斯塔',
  'Bernard Tan|陈伯纳',
  'Gail Tan|陈嘉怡',
  'Dale Yip|叶德乐',
  'Mira Sen|米拉·森',
  'Harun Malik|哈伦·马利克',
  'Kay Lam|林淑琪',
  'Kian Lee|李健',
  'Mary Wong|王美莉',
  'Hideki Ono|小野英树',
  'Akiko Ono|小野秋子',
  'Hugo Ruiz|乌戈·鲁伊斯',
  'Paloma Ruiz|帕洛玛·鲁伊斯',
  'Camila Ruiz|卡米拉·鲁伊斯',
  'Teo Ruiz|特奥·鲁伊斯',
  'Zhi Yu|余智',
  'Fei Yu|余菲',
  'Ning Yu|余宁',
  'Wei Yu|余薇',
  'Clara Hart|克拉拉·哈特',
  'Ann Hart|安·哈特',
  'Petra Hart|佩特拉·哈特',
  'Arun Jain|阿伦·贾恩',
  'Diya Jain|迪娅·贾恩',
  'Ira Jain|伊拉·贾恩',
  'Linda Ho|何琳达',
  'Emi Ho|何爱美',
  'James Ho|何俊文',
  'Max Young|杨明轩',
  'Ro Young|杨柔',
  'Nathan Young|杨凯',
  'Suji Cho|赵秀智',
  'Taewoo Cho|赵泰宇',
  'Lily Chu|朱莉莉',
  'Bianca Day|比安卡·戴',
  'Val Lee|李薇',
  'Fang Liu|刘芳',
  'Wes Kim|金卫思',
  'Daan Vos|达安·沃斯',
  'Ken Yeo|杨恺',
  'Ari Park|朴雅丽',
  'Malik Rice|马利克·赖斯',
  'Owen Cho|赵欧文',
  'Izzy Tran|陈依思',
  'Grace Low|刘恩惠',
  'Ren He|何仁',
  'Tessa Reed|泰莎·里德',
  'Lin Zhao|赵林',
  'Raul Diaz|劳尔·迪亚斯',
  'Nasir Khan|纳西尔·汗',
  'Elena Li|李艾琳',
  'Louis Bell|路易·贝尔',
  'April Pang|彭艾普',
  'Meg Stone|梅格·斯通',
  'Cher Ng|吴雪儿',
  'Jin Sun|孙锦',
  'Uma Roy|乌玛·罗伊',
  'Leo Liu|刘立欧',
  'Violet Teo|张薇尔',
  'Jade Kwan|关玉',
  'Rina Mori|森莉奈',
  'Rita Wu|吴丽达',
  'Raj Nair|拉杰·奈尔',
  'Hana Lee|李花娜',
  'Tim Yang|杨添',
  'Nick King|尼克·金',
  'Evelyn Boh|莫伊雯',
  'Freya Low|刘芙雅',
  'Chris Lin|林克里斯',
  'Isla Mills|艾拉·米尔斯',
  'Kyle Goh|吴凯乐',
  'Jack Choi|崔杰克',
  'Mia Lowe|米娅·洛',
  'Zoe Han|韩卓伊',
  'Ben Foo|符彬',
  'Corey Ong|王凯瑞',
  'Audrey Ma|马奥莉',
  'Ravi Patel|拉维·帕特尔',
  'Hannah Teh|郑汉娜',
  'Ric Tan|陈立克',
  'Asha Rao|阿莎·拉奥',
  'Frank Lam|林方克',
  'Ty Lim|林泰',
  'Alya Wong|黄艾雅',
  'Dave Chen|陈大卫',
  'Anika Paul|阿妮卡·保罗',
  'Leo Chew|周立奥',
  'Naomi Kang|姜娜美',
  'Mika Ito|伊藤美香',
  'Pia Chan|陈诗雅',
  'Ryan Neo|梁瑞安',
  'Luke Sun|孙路克',
  'Lucy Chan|陈露西',
  'Bo Wen|文博',
  'Sean Yeo|杨肖恩',
  'Daisy Yee|余黛思',
  'Kira Ali|基拉·阿里',
  'Ethan Lee|李伊森',
  'Sue Koh|许诗芸',
]

export function initInternational(s) {
  // A roster suggestion can cross assignments, but approval and passenger state never do.
  const crew = s.c.album
    ?.findLast((m) => m.airline === 'pacifica' && m.teams)
    ?.teams.map((t) => t.manager)
  const reusable =
    crew?.length === teams.length &&
    new Set(crew).size === teams.length &&
    crew.every((id) => Object.hasOwn(skills, id))
  // Keep row seven and May's assistance in the same bookings. Fill A, then
  // spread the other bookings evenly among B–E. An unsold seat has no guest,
  // bag or missed-flight outcome. Names stay with their original party.
  const capacity = s.f.capacity ?? guestList.length + s.ps.length
  const booked = Math.min(s.f.bookings ?? capacity, capacity, guestList.length + s.ps.length)
  const remaining = booked - s.ps.length - fullTeam
  let offset = 0
  const roster = teams.map((_, id) => {
    const size = id === 0 ? fullTeam : Math.floor(remaining / 4) + Number(id <= remaining % 4)
    const team = {
      id,
      size,
      offset,
      manager: null,
      assignedAt: null,
      startedAt: null,
      completedAt: null,
      released: 0,
      nextAt: 0,
      gain: 0,
    }
    offset += size
    return team
  })
  return (s.groups = {
    previousCrew: reusable ? crew : null,
    dispersed: true,
    international: true,
    rush: newRush(),
    lane: null,
    support: null,
    lesson: !s.c.pacificaLesson && !s.c.pacificaTipsOff,
    dismissed: !!s.c.pacificaTipsOff,
    viewTeam: null,
    fault: null,
    nextTeam: 0,
    freeAt: 0,
    teams: roster,
    people: roster.flatMap((t) =>
      Array.from({ length: t.size }, (_, teamIndex) => {
        const inbound = t.id === transferTeam && teamIndex >= transferStart(t)
        const nameIndex = t.id * fullTeam + teamIndex + (inbound ? fullTeam - t.size : 0)
        const [name, zh] = guestList[nameIndex].split('|')
        const id = t.offset + teamIndex + s.ps.length
        return {
          id,
          name,
          zh,
          look: nameIndex,
          ref: 'PX' + s.c.day + '-' + (id + 1),
          team: t.id,
          teamIndex,
          inbound,
          seat: 1 + Math.floor(id / 6) + 'ABCDEF'[id % 6],
          state: 'waiting',
          phase: 'terminal',
          reason: null,
          startedAt: null,
          scanStart: null,
          scannedAt: null,
          boardedAt: null,
          scanTime: 1,
          passingTime: 16,
          x: 0,
          y: 0,
          z: 0,
          hidden: true,
        }
      }),
    ),
  })
}

const matched = (t) => teams[t.id][3] === t.manager
const dutyOpen = (s) => !s.result && (s.stage === 'arrival' || s.stage === 'boarding')
const decisionPending = (g) => !!g.fault && !g.fault.choice
const cannotRelease = (t) => t.startedAt != null || !t.manager

function pendingAction(g) {
  const rush = rushPending(g)
  if (rush) return rush
  if (decisionPending(g)) return 'fault'
  if (g.teams.some((t) => !t.manager)) return 'assign'
  return g.support ? null : 'support'
}
export function internationalSummary(s) {
  const g = s.groups
  const pending = dutyOpen(s) ? pendingAction(g) : null
  const count = g.people.reduce((n, p) => n + (p.state === 'aboard'), 0)
  return { count, total: g.people.length, blocked: !!pending, pending }
}

// Eight travelers on one onward service have old printed gate details. C's
// other bookings continue. Start briefing time only once these travelers
// reach their manager, even if the player prepared the plan in advance.
function scheduleTransfer(g) {
  const f = g.fault,
    t = g.teams[transferTeam]
  if (!hasTransfer(g) || !f.choice || f.until != null || t.released !== transferStart(t)) return
  // On quieter services C can reach its last eight before the shuttle
  // arrives. The briefing cannot start while the passengers are outside.
  f.briefAt = Math.max(
    f.answeredAt,
    t.nextAt,
    g.rush ? f.at - faultAfter + shuttleAt + shuttleWalk : 0,
  )
  f.until = f.briefAt + (f.choice === 'cards' ? 35 : 6)
}

export function internationalAction(s, key) {
  const g = s.groups
  const view = /^view-([0-4])$/.exec(key)
  const assign = /^assign-([0-4])-(luz|noor|kai|rui|luca)$/.exec(key)
  const release = /^release-([0-4])$/.exec(key)
  if (view || key === 'overview') {
    g.viewTeam = view ? +view[1] : null
  } else if (key === 'lesson' || key === 'skip') {
    g.lesson = key === 'lesson'
    g.dismissed = s.c.pacificaTipsOff = !g.lesson
    g.viewTeam = null
  } else if (key === 'reuse') {
    if (s.stage !== 'arrival' || !g.previousCrew || g.teams.some((t) => t.manager)) return false
    for (const team of g.teams) {
      team.manager = g.previousCrew[team.id]
      team.assignedAt = s.elapsed
    }
    g.viewTeam = null
    g.reused = true
  } else if (assign) {
    const t = g.teams[+assign[1]]
    const manager = assign[2]
    if (t.manager || g.teams.some((o) => o.manager === manager)) return false
    t.manager = manager
    t.assignedAt = s.elapsed
    g.viewTeam = null
  } else if (release) {
    const t = g.teams[+release[1]]
    if (cannotRelease(t)) return false
    t.manager = t.assignedAt = null
    g.viewTeam = null
  } else if (key === 'approve-escort' || key === 'approve-brief') {
    if (!g.teams[0].manager || g.support) return false
    g.support = key.slice(8)
    g.supportAt = s.elapsed
    g.viewTeam = null
  } else if (
    key.startsWith('seat-') ||
    key.startsWith('catch-') ||
    key.startsWith('focus-') ||
    key === 'repair-mina'
  ) {
    if (!rushAction(s, key)) return false
    g.viewTeam = null
  } else if (key === 'transfer-meet' || key === 'transfer-cards') {
    if (!hasTransfer(g) || !decisionPending(g) || s.stage !== 'boarding') return false
    g.fault.choice = key.slice(9)
    s.c.transferLesson = true
    g.fault.answeredAt = s.elapsed
    scheduleTransfer(g)
    if (g.rush?.late) {
      g.rush.late.choice = g.fault.choice
      g.rush.late.until = g.fault.until
    }
    g.viewTeam = null
  } else if (key === 'repair-tech' || key === 'repair-borrow') {
    if (hasTransfer(g) || !decisionPending(g) || s.stage !== 'boarding') return false
    g.fault.choice = key.slice(7)
    g.fault.answeredAt = s.elapsed
    g.fault.until = s.elapsed + (g.fault.choice === 'tech' ? 35 : 6)
    g.viewTeam = null
  } else return false
  // Only successful decisions count as a lesson. Opening a roster, changing
  // tabs or replaying a hint cannot acknowledge a case or reset its clock.
  if (/^(assign-|release-|reuse$|approve-|seat-|catch-|transfer-|repair-)/.test(key)) {
    g.receipt = { key, at: s.elapsed, stage: s.stage }
    if (g.support && g.teams.every((t) => t.manager)) s.c.pacificaLesson = true
    if (key.startsWith('seat-')) s.c.pacificaSeatsLesson = true
    if (key.startsWith('catch-')) s.c.pacificaShuttleLesson = true
    if (key.startsWith('repair-')) s.c.pacificaReaderLesson = true
  }
  s.event++
  return true
}

// Model the manager checks and the group scanner separately. There is never
// more than one party member at the scanner. Disruptions only hold travelers
// that have not already cleared the affected manager's station.
function readyAt(s, t, now) {
  const g = s.groups
  if (!t.manager || t.released >= teamSize(t)) return Infinity
  let ready = Math.max(now, g.freeAt, t.nextAt, Math.max(s.openAt, t.assignedAt) + 4)
  if (t.id === 0) {
    if (!g.support) return Infinity
    ready = Math.max(ready, Math.max(g.supportAt, s.openAt) + (g.support === 'brief' ? 10 : 2))
  }
  if (hasTransfer(g)) {
    if (t.id === transferTeam && t.released >= transferStart(t)) {
      if (!g.fault.choice || g.fault.until == null) return Infinity
      ready = Math.max(ready, g.fault.until)
    }
  } else if (t.id === 3 && g.fault && ready >= g.fault.at - 1e-7) {
    if (!g.fault.choice) return Infinity
    ready = Math.max(ready, g.fault.until)
  }
  return Math.max(ready, releaseAfter(g, t), reachesReader(g, t))
}

// Release at the scheduled instant within a step. Rounding each admission up
// to a rendered frame would accumulate visible lag after 110 travelers.
function admit(s, start, end) {
  const g = s.groups
  if (end + 1e-7 < g.freeAt || (s.dispatch?.kind === 'aisle' && s.dispatch.blocked)) return
  let t,
    at = Infinity
  for (let offset = 0; offset < g.teams.length; offset++) {
    const candidate = g.teams[(g.nextTeam + offset) % g.teams.length]
    if (surgeHeld(s, candidate.id)) continue
    const ready = readyAt(s, candidate, start)
    if (ready < at - 1e-7) {
      t = candidate
      at = ready
    }
  }
  if (!t || at > end + 1e-7 || at >= s.deadline) return
  const p = g.people[teamOffset(t) + t.released]
  t.startedAt ??= at
  t.released++
  const share = t.id === 4 && g.fault?.choice === 'borrow'
  if (share) g.fault.shared = true
  t.nextAt = at + (matched(t) ? 5 : 7.5) + (share ? 2 : 0) - speedUp(g, t, at)
  if (hasTransfer(g) && t.id === transferTeam) {
    scheduleTransfer(g)
    if (transferMember(p)) p.transfer = g.fault.choice
  }
  g.freeAt = at + interval
  g.nextTeam = (t.id + 1) % g.teams.length
  p.state = 'approach'
  p.startedAt = at
  p.scanStart = at + prepTime
}

function confirm(s, p, at) {
  const g = s.groups
  const t = g.teams[p.team]
  p.state = 'aboard'
  p.phase = 'inside'
  p.boardedAt = at
  confirmRush(s, p)
  p.reason = p.id === 10 ? g.support : 'scan'
  if (p.teamIndex === teamSize(t) - 1) {
    t.completedAt = at
    const before = s.c.trust[0]
    trust(s, 0, (matched(t) ? 2 : 1) + (t.id === 0 && g.support === 'brief' ? 1 : 0))
    if (t.id === transferTeam && g.fault?.choice === 'cards') trust(s, 0, 2)
    t.gain = s.c.trust[0] - before
  }
}

export function moveInternational(s, dt, now) {
  const g = s.groups
  const end = now + dt
  const live = s.stage === 'boarding' && now < s.deadline
  if (live) {
    const firstSeats = g.rush && !g.rush.seats && !s.c.pacificaSeatsLesson
    const firstShuttle = g.rush && !g.rush.late && !s.c.pacificaShuttleLesson
    if (!g.fault && end + 1e-7 >= s.openAt + faultAfter) {
      g.fault = { at: s.openAt + faultAfter, choice: null, until: null }
      g.viewTeam = null
      if (s.f.connection || s.c.signed?.pacifica?.flights % 2 === 1) {
        if (!s.c.transferLesson && !g.dismissed) g.lesson = true
        g.fault.kind = 'transfer'
        g.fault.team = transferTeam
        notice(s, 'transferChange')
      } else {
        if (!s.c.pacificaReaderLesson && !g.dismissed) g.lesson = true
        notice(s, 'readerFault')
      }
    }
    if (g.rush) {
      advanceRush(s, end)
      if (offerReserve(s, end)) {
        g.viewTeam = null
        notice(s, 'lastWave')
      }
    }
    if (
      !g.dismissed &&
      ((firstSeats && g.rush.seats) || (firstShuttle && g.rush.late && !hasTransfer(g)))
    )
      g.lesson = true
    admit(s, now, end)
  }
  for (const p of g.people) {
    if (p.state === 'passing') {
      if (end >= p.scannedAt + 3) p.z = -8
      if (end + 1e-7 >= p.scannedAt + p.passingTime) confirm(s, p, p.scannedAt + p.passingTime)
      continue
    }
    if (!live || p.state === 'aboard') continue
    if (p.state === 'approach' && end + 1e-7 >= p.scanStart) p.state = 'scan'
    if (
      p.state === 'scan' &&
      end + 1e-7 >= p.scanStart + p.scanTime &&
      p.scanStart + p.scanTime < s.deadline
    ) {
      p.scannedAt = p.scanStart + p.scanTime
      p.state = 'passing'
      p.phase = 'bridge'
    } else if (end >= s.deadline - 1e-6) {
      const team = g.teams[p.team]
      p.reason =
        !team.manager || (!g.support && !p.team)
          ? 'staffing'
          : (rushCause(g, p, s.deadline) ??
            (hasTransfer(g) &&
            transferMember(p) &&
            (!g.fault.choice || g.fault.until == null || g.fault.until > s.deadline)
              ? 'transferWait'
              : p.team === 3 &&
                  !hasTransfer(g) &&
                  g.fault &&
                  (!g.fault.choice || g.fault.until > s.deadline)
                ? 'reader'
                : 'cutoff'))
    }
  }
}

const localized = (zh) => (en, cn) => (zh ? cn : en)
const party = (g, id) => {
  const team = g.teams[id]
  const start = teamOffset(team)
  return g.people.slice(start, start + teamSize(team))
}
const aboardCount = (members) => members.filter((p) => p.state === 'aboard').length
const fullName = (t, zh) => teams[t.id][1 + +!!zh]
const owner = (t, zh) =>
  t.manager ? skills[t.manager][+!!zh] : localized(zh)('Unassigned', '未分配')
const badge = (id) => '<span class="pxBadge">' + teams[id][0] + '</span>'
const button = (key, body, cl = '') =>
  '<button type="button" class="' + cl + '" data-go="group:' + key + '">' + body + '</button>'
const member = (p, zh) => (zh ? p.zh : p.name)

function releaseStatus(s, t, zh) {
  const g = s.groups
  const l = localized(zh)
  if (t.completedAt != null) return l('Aboard', '已登机')
  if (!t.manager) return l('Needs manager', '待分配')
  if (!t.id && !g.support) return l('Needs help', '待协助')
  const status = rushStatus(s, t, zh)
  if (status) return status
  if (hasTransfer(g) && t.id === transferTeam) {
    if (!g.fault.choice) return l('Gate change', '转机口变更')
    if (g.fault.until > s.elapsed && g.fault.briefAt <= s.elapsed)
      return l('Briefing 8', '讲解转机流程')
  }
  if (t.id === 3 && !hasTransfer(g) && g.fault && (!g.fault.choice || g.fault.until > s.elapsed))
    return l('Reader down', '扫码器故障')
  if (t.id === 4 && g.fault?.choice === 'borrow' && t.released < teamSize(t))
    return l('Sharing reader', '共用扫码器')
  if (t.released === teamSize(t)) return l('Last checks', '最后核验')
  if (t.startedAt == null) return l('Ready', '已就绪')
  return l('Checking', '核验中')
}

function outcome(p, zh, final, g, at) {
  const l = localized(zh)
  if (p.state === 'aboard') {
    if (p.transfer === 'cards') return l('Aboard · Map', '已登机 · 转机图')
    if (p.transfer === 'meet') return l('Aboard · Meet', '已登机 · 接机服务')
    if (p.reason === 'brief') return l('Aboard · Print', '已登机 · 书面指引')
    if (p.reason === 'escort') return l('Aboard · Escort', '已登机 · 陪同')
    return l('Aboard', '已登机')
  }
  if (p.state === 'passing') return l('On bridge', '登机桥上')
  if (p.reason === 'transferWait') return l('No transfer plan', '未获转机指引')
  if (p.reason === 'seatWait') return l('Held for seats', '等待调座')
  if (p.reason === 'lateGroup') return l('Checks pending', '接驳未核验')
  if (p.reason === 'reader') return l('Reader down', '扫码器故障')
  if (p.reason === 'staffing') return l('No clearance', '未获放行')
  if (p.reason === 'cutoff' || final) return l('Gate closed', '登机口已关闭')
  if (p.state === 'scan') return l('Scanning', '扫码中')
  if (p.state === 'approach') return l('To scanner', '前往扫码器')
  if (g.dispersed) {
    const pose = groupPose(g, p, at)
    if (pose.outside) return l('On shuttle', '接驳车上')
    if (!pose.joining) return l('In line', '排队中')
    if (pose.pace > 0) return l('Walking over', '正在赶来')
    return pose.x > 12 ? l('In lounge', '候机厅') : l('Near gate', '登机口附近')
  }
  if (p.inbound && p.arrivedAt == null) return l('On shuttle', '接驳车上')
  return l('Waiting', '等候中')
}

const bagLabels = {
  ground: ['At stand', '待装机'],
  belt: ['On belt', '传送带上'],
  hold: ['In hold', '已装机'],
  intercepted: ['Set aside', '已拦下'],
  retrieving: ['Unloading', '正在卸下'],
  cart: ['On cart', '行李车上'],
}
export function checkedLines(p, zh) {
  if (!Array.isArray(p.checked)) return ''
  if (!p.checked.length)
    return '<small>' + localized(zh)('No checked bags', '无托运行李') + '</small>'
  return p.checked
    .map((b) => {
      const tag = String(b.tag)
        .replaceAll('&', '&amp;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;')
      const status =
        b.transferAt != null && b.status === 'ground'
          ? localized(zh)('Late transfer cart', '转运行李车晚到')
          : (bagLabels[b.status]?.[+!!zh] ?? localized(zh)('Checked', '已托运'))
      return '<small style="overflow-wrap:anywhere">' + tag + ' · ' + status + '</small>'
    })
    .join('')
}

function records(g, t, zh, final, at) {
  return party(g, t.id)
    .map(
      (p) =>
        '<div class="pxRecord' +
        (final && p.state !== 'aboard' ? ' pxMissed' : '') +
        '"><b>' +
        p.seat +
        '</b><span>' +
        member(p, zh) +
        '<small>' +
        p.ref +
        '</small>' +
        checkedLines(p, zh) +
        '</span><strong>' +
        outcome(p, zh, final, g, at) +
        '</strong></div>',
    )
    .join('')
}

function showParty(s, t, zh) {
  const g = s.groups
  const l = localized(zh)
  return (
    '<div class="pxRoster pxTeam' +
    t.id +
    '">' +
    button('overview', '‹ ' + l('All groups', '全部团队'), 'pxBack') +
    '<div class="pxLabel">' +
    badge(t.id) +
    '<b>' +
    fullName(t, zh) +
    '</b><span>' +
    owner(t, zh) +
    ' · ' +
    releaseStatus(s, t, zh) +
    '</span></div>' +
    (!cannotRelease(t)
      ? button('release-' + t.id, l('Change manager', '更换主管'), 'pxBack')
      : '') +
    records(g, t, zh, false, s.elapsed) +
    '</div>'
  )
}

function assignment(g, zh, guide) {
  const l = localized(zh)
  const t = g.teams.find((e) => !e.manager)
  const z = +!!zh
  const choices = Object.entries(skills).filter(([id]) => !g.teams.some((o) => o.manager === id))
  return (
    '<section class="pxAction pxTeam' +
    t.id +
    '">' +
    guide +
    '<div class="pxLabel">' +
    badge(t.id) +
    '<b>' +
    fullName(t, zh) +
    ' · ' +
    teamSize(t) +
    '</b><span>' +
    l('Assign', '分配') +
    ' ' +
    (6 - choices.length) +
    '/5</span></div><p>' +
    teams[t.id][4 + z] +
    '</p>' +
    '<div class="pxManagers">' +
    choices
      .map(([key, data]) =>
        button(
          'assign-' + t.id + '-' + key,
          '<b>' + data[z] + '</b><span>' + data[2 + z] + '</span>',
        ),
      )
      .join('') +
    '</div></section>'
  )
}

function assistance(g, zh, guide) {
  const l = localized(zh)
  const name = member(g.people[0], zh)
  return (
    '<section class="pxAction pxTeam0">' +
    guide +
    '<div class="pxLabel">' +
    badge(0) +
    '<b>' +
    name +
    ' · 2E</b></div><p>' +
    l(
      '“I can’t hear the boarding calls. How will I know when to go?”',
      '“我听不清广播。轮到我登机时，怎么知道呢？”',
    ) +
    '</p><div class="pxPair">' +
    button(
      'approve-escort',
      l('Escort May', '安排陪同') + '<span>' + l('2s · Individual', '2 秒 · 个人协助') + '</span>',
    ) +
    button(
      'approve-brief',
      l('Print directions', '打印指引') +
        '<span>' +
        l('10s · Trust +1', '10 秒 · 旅客信任 +1') +
        '</span>',
    ) +
    '</div></section>'
  )
}
function decision(s, zh, guide) {
  const g = s.groups
  const l = localized(zh)
  if (!hasTransfer(g)) return repair(s, zh, guide)
  const lead = g.people.find(transferMember)
  return (
    '<section class="pxAction pxTeam2 pxFault pxTransfer">' +
    guide +
    '<div class="pxLabel">' +
    badge(transferTeam) +
    '<b>' +
    member(lead, zh) +
    ' · ' +
    lead.seat +
    '</b><span>' +
    l('Onward gate', '转机口') +
    ' <s>A6</s> → D17</span></div><p>' +
    l(
      '“Eight of us have old paper passes. How do we find the new gate?”',
      '“我们八个人都拿着旧登机牌，落地后怎么找新的登机口？”',
    ) +
    '</p><div class="pxPair">' +
    button(
      'transfer-meet',
      l('Arrange a greeter', '安排专人接机') +
        '<span>' +
        l('6s · Meet on arrival', '6 秒 · 落地后带路') +
        '</span>',
    ) +
    button(
      'transfer-cards',
      l('Translate maps', '讲解双语地图') +
        '<span>' +
        l('35s · Trust +2', '35 秒 · 旅客信任 +2') +
        '</span>',
    ) +
    '</div></section>'
  )
}

function repair(s, zh, guide) {
  const l = localized(zh)
  return (
    '<section class="pxAction pxTeam3 pxFault">' +
    guide +
    '<div class="pxLabel">' +
    badge(3) +
    '<b>' +
    l('Reader offline', '扫码器离线') +
    '</b><span>' +
    queueAtReader(s.groups, 3, s.elapsed) +
    l(' in line', ' 人排队') +
    '</span></div><p>' +
    l(
      s.groups.rush
        ? 'Mina can bring a spare but can’t cover two groups.'
        : 'The swim team is on hold. E can share a reader, but the students will move more slowly.',
      s.groups.rush
        ? '米娜可取备用扫码器，但只能支援一队。'
        : '游泳队暂停验票。可与 E 队共用设备，但学生团会变慢。',
    ) +
    '</p><div class="pxPair">' +
    button(
      'repair-tech',
      l('Technician', '呼叫维修') + '<span>' + l('35s · D waits', '35 秒 · D 队等候') + '</span>',
    ) +
    button(
      'repair-borrow',
      l('Share with E', '与 E 队共用') +
        '<span>' +
        l('6s · E +2s each', '6 秒 · E 每人多 2 秒') +
        '</span>',
    ) +
    minaReader(s, zh) +
    '</div></section>'
  )
}
function faultNote(s, zh) {
  const f = s.groups.fault
  if (!f || !f.choice) return ''
  const l = localized(zh)
  if (hasTransfer(s.groups)) {
    const note =
      f.choice === 'cards'
        ? l('C · Translated maps', 'C 队 · 双语地图')
        : l('C · Arrival greeter', 'C 队 · 专人接机')
    if (f.until == null || s.elapsed < f.briefAt)
      return (
        '<div class="pxRepair"><b>' +
        note +
        '</b>' +
        l('When the 8 reach the desk', '八人到柜台后开始') +
        '</div>'
      )
    if (s.elapsed >= f.until) return ''
    return (
      '<div class="pxRepair"><b>' +
      note +
      '</b><time data-await="' +
      f.until +
      '">' +
      Math.ceil(f.until - s.elapsed) +
      's</time></div>'
    )
  }
  if (f.until <= s.elapsed) return ''
  return (
    '<div class="pxRepair"><b>' +
    (f.choice === 'mina'
      ? l('D · Mina bringing backup', 'D 队 · 米娜取备用设备')
      : f.choice === 'tech'
        ? l('D · Technician coming', 'D · 等候维修员')
        : l('D + E · Sharing reader', 'D 与 E · 共用设备')) +
    '</b><time data-await="' +
    f.until +
    '">' +
    Math.ceil(f.until - s.elapsed) +
    's</time></div>'
  )
}
// Keep action IDs, never translated text, so a mid-shift language switch or
// reload preserves the exact result and the original countdown.
function response(s, zh) {
  const g = s.groups,
    last = g.receipt,
    l = localized(zh)
  if (!last || last.stage !== s.stage || s.elapsed - last.at > 8) return ''
  const key = last.key
  if (key.startsWith('assign-')) {
    const t = g.teams[+key.split('-')[1]]
    return (
      teams[t.id][0] +
      ' · ' +
      owner(t, zh) +
      ' · ' +
      (matched(t)
        ? l('Skill match · 5s/check', '专长匹配 · 每人 5 秒')
        : l('7.5s/check', '每人 7.5 秒'))
    )
  }
  if (key.startsWith('release-'))
    return teams[+key.slice(8)][0] + l(' · Ready to reassign', ' 队 · 可重新分配')
  if (key === 'reuse') return l('Five managers reassigned', '已沿用五位主管的分工')
  if (key === 'approve-escort') return l('A · Escort arranged for May', 'A 队 · 已安排陪同林女士')
  if (key === 'approve-brief')
    return l('A · Written directions for May', 'A 队 · 已为林女士安排书面指引')
  if (key.startsWith('transfer-'))
    return key === 'transfer-cards'
      ? l('C · Maps ordered for 8', 'C 队 · 已安排 8 份转机地图')
      : l('C · Greeter booked for 8', 'C 队 · 已为 8 人安排接机')
  const until = key.startsWith('repair-')
    ? g.fault?.until
    : key.startsWith('seat-')
      ? g.rush?.seats?.until
      : g.rush?.late?.until
  if (until == null) return ''
  const time =
    '<time data-await="' + until + '">' + Math.max(0, Math.ceil(until - s.elapsed)) + 's</time>'
  if (key.startsWith('repair-'))
    return until <= s.elapsed
      ? l('D · Reader online', 'D 队 · 扫码器已恢复')
      : l('D · Reader back in ', 'D 队 · 扫码器恢复倒计时 ') + time
  if (key.startsWith('seat-'))
    return (
      'B · ' +
      (key === 'seat-window' ? '7E + 7F' : '7D + 7E') +
      (until <= s.elapsed
        ? l(' · Passes ready', ' · 登机牌已更新')
        : l(' · New passes in ', ' · 换票还需 ') + time)
    )
  return until <= s.elapsed
    ? l('C · All 8 checked', 'C 队 · 8 人核验完毕')
    : (key === 'catch-mina'
        ? l('C · Mina checking 8 · ', 'C 队 · 米娜核验 8 人 · ')
        : l('C · Desk checking 8 · ', 'C 队 · 柜台核验 8 人 · ')) + time
}
function help(s, pending, zh) {
  const g = s.groups,
    l = localized(zh)
  const result = response(s, zh)
  const tips = {
    assign: l(
      'Choose a manager. Matched skills save 2.5s per check.',
      '选择主管。专长匹配，每人快 2.5 秒。',
    ),
    support: l(
      'Give May a way to follow calls she can’t hear.',
      '让林女士听不清广播也能按时登机。',
    ),
    seating: l('How long can the line wait for a window seat?', '换靠窗座要让大家多等多久？'),
    catchup: l('Sending Mina leaves no spare help.', '派出米娜后就没有人手支援其他队了。'),
    fault: hasTransfer(g)
      ? l('Only the last eight need directions to D17.', '只需为最后八人指明去 D17 的路线。')
      : l('Weigh D’s wait against slowing down E.', '比较 D 队等候和 E 队减速的影响。'),
  }
  const next =
    s.stage === 'arrival'
      ? l('Open Flight checks to prepare your desk.', '打开航班检查，准备登机。')
      : l('Open any group to check who’s still waiting.', '点选团队，查看还有谁在等候。')
  const text = g.lesson ? tips[pending] || next : ''
  const status = result ? '<strong class="pxResult" role="status">✓ ' + result + '</strong>' : ''
  const replay = button('lesson', l('Show tips', '看提示'), 'pxTipLink')
  if (!text && !status) return replay
  return (
    '<aside class="' +
    (g.lesson ? 'pxTip' : 'pxFeedback') +
    '"><span>' +
    status +
    (text ? '<span class="pxReason">' + text + '</span>' : '') +
    '</span>' +
    (g.lesson ? button('skip', l('Skip', '跳过')) : replay) +
    '</aside>'
  )
}
function progress(s, t, zh) {
  const g = s.groups
  const members = party(g, t.id)
  const count = aboardCount(members)
  return button(
    'view-' + t.id,
    badge(t.id) +
      '<span class="pxLine"><b>' +
      fullName(t, zh) +
      '</b><span>' +
      owner(t, zh) +
      (t.manager && matched(t) ? ' ✓' : '') +
      '</span></span>' +
      '<span class="pxLevel"><b>' +
      count +
      '/' +
      members.length +
      '</b><span>' +
      releaseStatus(s, t, zh) +
      '</span></span>' +
      '<span class="pxMeter" aria-hidden="true">' +
      members.map((p) => '<i class="' + p.state + '"></i>').join('') +
      '</span><span class="pxCaret">›</span>',
    'pxRow pxTeam' + t.id,
  )
}

export function internationalUI(s, zh) {
  const g = s.groups
  const l = localized(zh)
  const { count, total, pending } = internationalSummary(s)
  const direct = aboardCount(s.ps)
  const issues =
    s.ps.filter((p) => p.issue).length + waiting(s).length + Number(!!s.dispatch?.blocked)
  const header =
    '<div class="pxStats"><b>' +
    l('Groups ', '团队 ') +
    count +
    '/' +
    total +
    '</b><span class="pxDirect">' +
    l('Desk ', '柜台 ') +
    direct +
    '/' +
    s.ps.length +
    (issues
      ? ' · ' + l(issues + (issues === 1 ? ' request' : ' requests'), issues + ' 项待处理')
      : '') +
    '</span></div>'
  const urgent = ['fault', 'seating', 'catchup'].includes(pending)
  const guide = help(s, pending, zh)
  const urgentCard = urgent
    ? rushTabs(g, pending, zh) +
      (pending === 'fault' ? decision(s, zh, guide) : rushDecision(s, pending, zh, guide))
    : ''
  if (g.viewTeam != null)
    return (
      '<div class="pxDesk">' +
      header +
      urgentCard +
      showParty(s, g.teams[g.viewTeam], zh) +
      '</div>'
    )
  const action =
    pending === 'assign'
      ? assignment(g, zh, guide)
      : pending === 'support'
        ? assistance(g, zh, guide)
        : urgentCard || guide
  const scanning = g.people.filter((p) => p.scannedAt != null).length
  const status =
    '<div class="pxKey"><span>' +
    l('Scanned ', '已扫码 ') +
    scanning +
    '</span><span>' +
    l('On bridge ', '登机桥上 ') +
    (scanning - count) +
    '</span>' +
    '<span>' +
    l('Aboard ', '已登机 ') +
    count +
    '</span></div>'
  return (
    '<div class="pxDesk">' +
    header +
    (pending === 'assign' &&
    g.previousCrew &&
    s.stage === 'arrival' &&
    !g.teams.some((t) => t.manager)
      ? button(
          'reuse',
          '<b>' +
            l('Use the previous team', '沿用上次的主管安排') +
            '</b><small>' +
            g.previousCrew.map((id, i) => teams[i][0] + ' · ' + skills[id][+!!zh]).join('　') +
            '</small>',
          'pxReuse',
        )
      : '') +
    action +
    rushNote(s, zh) +
    faultNote(s, zh) +
    status +
    g.teams.map((t) => progress(s, t, zh)).join('') +
    '</div>'
  )
}

function transferReport(s, zh) {
  const g = s.groups
  const f = g.fault
  const l = localized(zh)
  const guests = g.people.filter(transferMember)
  const moved = aboardCount(guests)
  const lead = guests[0]
  const plan =
    f.choice === 'cards' ? l('Translated maps', '双语地图') : l('Arrival greeter', '专人接机')
  const comment = !f.choice
    ? l('No transfer plan selected.', '未选择转机安排。')
    : f.until == null || f.until > s.closed
      ? plan + l(' · Gate closed before the briefing.', ' · 关门前未完成讲解。')
      : !moved
        ? plan + l(' · Too late to board.', ' · 没赶上登机。')
        : member(lead, zh) +
          l(
            f.choice === 'cards'
              ? ' · “Thanks for marking the new gate on my map.”'
              : ' · “Thank you. I know who to look for when we land.”',
            f.choice === 'cards'
              ? ' · “谢谢你在图上标好了新登机口。”'
              : ' · “谢谢，落地后我知道该找谁了。”',
          )
  return (
    '<p class="pxTransferNote"><b>' +
    l('Onward gate D17 · ', '转机口 D17 · ') +
    moved +
    '/8 ' +
    l('aboard', '已登机') +
    '</b><br>' +
    comment +
    '</p>'
  )
}
export function internationalReport(s, zh) {
  const g = s.groups
  const l = localized(zh)
  const f = g.fault
  const outcome =
    f && !f.choice
      ? l('No decision. D’s reader stayed offline.', '未收到指示，D 队扫码器一直离线。')
      : f?.choice === 'mina'
        ? l(
            'Mina brought a backup reader for D. E kept its own reader.',
            '米娜为 D 队取来备用扫码器。E 队继续独立验票。',
          )
        : f?.choice === 'tech'
          ? l(
              'D requested a 35s repair. E kept its reader.',
              'D 队申请 35 秒维修，E 队继续独立验票。',
            )
          : f?.choice === 'borrow'
            ? !f.shared
              ? l('D asked to share E’s reader.', 'D 队申请与 E 队共用设备。')
              : l(
                  'D shared E’s reader. E took 2s longer per check.',
                  'D 队与 E 队共用设备。E 队每人多用 2 秒。',
                )
            : ''
  const late = f?.until > s.closed ? l(' Gate closed first.', ' 设备就绪前，登机口已关闭。') : ''
  return (
    '<section class="pxReport"><div class="pxStats"><b>' +
    l('Group report', '团队报告') +
    '</b><b>' +
    aboardCount(g.people) +
    '/' +
    g.people.length +
    '</b></div>' +
    rushReport(s, zh) +
    (hasTransfer(g) ? transferReport(s, zh) : outcome ? '<p>' + outcome + late + '</p>' : '') +
    g.teams
      .map((t) => {
        const count = aboardCount(party(g, t.id))
        const pass = t.manager && matched(t)
        const support = !t.id && !g.support ? l(' · Support not approved', ' · 未确认协助') : ''
        return (
          '<details class="pxTeam' +
          t.id +
          '"><summary><span class="pxLabel">' +
          badge(t.id) +
          '<b>' +
          fullName(t, zh) +
          '</b><span>' +
          count +
          '/' +
          teamSize(t) +
          '</span></span>' +
          '<span class="pxDetail">' +
          owner(t, zh) +
          (pass ? l(' · Skill match', ' · 专长匹配') : '') +
          (t.gain ? l(' · Trust +', ' · 信任 +') + t.gain : '') +
          support +
          '</span></summary>' +
          records(g, t, zh, true) +
          '</details>'
        )
      })
      .join('') +
    '</section>'
  )
}
