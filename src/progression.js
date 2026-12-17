// Trial balance. Tune cumulative XP separately from the experiences that
// qualify someone for more responsibility. No real-time or date gates.
export const thresholds = [
  0, 100, 200, 320, 500, 730, 1000, 1300, 1650, 2050, 2530, 3110, 3790, 4570, 5450, 6430, 7530,
  8750, 10100, 11600,
]
export const targetXP = (level) =>
  thresholds[level - 1] ?? thresholds.at(-1) + Math.max(0, level - thresholds.length) * 1500
export const serviceSteps = [
  [3, 1],
  [5, 2],
  [9, 3],
  [13, 4],
  [19, 5],
  [20, 6],
]
export const varietyXP = 20
const skillNames = {
  seats: ['Family seating', '家庭调座'],
  reunion: ['Find a traveler', '寻回旅客'],
  delay: ['Delay updates', '延误通知'],
  assist: ['Boarding assistance', '登机协助'],
  transfer: ['Rebooking', '航班改签'],
  medical: ['Medical support', '医疗支援'],
  ramp: ['Resolve a boarding hold', '处理登机暂停'],
  teams: ['Lead a group', '带领团队'],
  international: ['International service', '国际航班'],
  express: ['Express bags', '加急行李'],
}

// A one-time offset preserves a returning player's earned level, the
// fraction toward the next rank and any banked XP, without rewriting XP.
function carry(c) {
  if (c.rankCredit != null) return c.rankCredit
  const start = targetXP(c.level),
    old = Math.max(0, (c.xp || 0) - 100 * (c.level - 1))
  const migrated =
    start +
    Math.floor((Math.min(100, old) * (targetXP(c.level + 1) - start)) / 100) +
    Math.max(0, old - 100)
  return Math.max(0, migrated - (c.xp || 0))
}
export function rankProgress(c) {
  const level = c.level + 1,
    start = targetXP(c.level),
    target = targetXP(level)
  const have = (c.xp || 0) + carry(c)
  const skills = Object.keys(c.service?.skills || {}).filter((k) => c.service.skills[k])
  const required = serviceSteps.filter(([n]) => n <= level).at(-1)?.[1] || 0
  const cases = c.service?.cases || 0,
    need = level < 3 ? 0 : Math.ceil(c.level / 3)
  const portion = Math.max(0, Math.min(have - start, target - start))
  return {
    level,
    skills,
    required,
    cases,
    need,
    earned: portion,
    cost: target - start,
    percent: Math.floor((portion * 100) / (target - start)),
    ready:
      have >= target &&
      skills.length >= required &&
      cases >= need &&
      c.trust[0] >= 40 &&
      c.trust[1] >= 35,
  }
}

export function applyXP(s, base, all, grade) {
  const { c } = s
  c.rankCredit ??= carry(c)
  const category = s.f.international
    ? 'international'
    : s.groups
      ? 'teams'
      : s.report
        ? 'transfer'
        : (s.ps.find((p) => ['assist', 'medical', 'seats'].includes(p.reason))?.reason ??
          (s.delay && s.updated ? 'delay' : s.dispatch?.solved ? 'ramp' : null))
  let extra = 0
  if (all && ['A', 'S'].includes(grade) && category) {
    const recent = (c.service.recentWork ??= [])
    if (c.level >= 4 && recent.length && !recent.includes(category)) extra = varietyXP
    recent.push(category)
    if (recent.length > 2) recent.shift()
  }
  c.xp += base + extra
  return extra
}

export function nextRank(c, l) {
  const r = rankProgress(c)
  const goal = (text, a, b) =>
    '<span class="' +
    (a >= b ? 'qualified' : '') +
    '">' +
    text +
    ' <b>' +
    a +
    '/' +
    b +
    '</b></span>'
  const next = Object.keys(skillNames)
    .filter((k) => !r.skills.includes(k))
    .slice(0, 2)
  const hint =
    r.skills.length < r.required && next.length
      ? l('Try ', '可以尝试') + next.map((k) => l(...skillNames[k])).join(' · ')
      : r.ready
        ? l('Finish a full flight to advance.', '妥善安排所有旅客即可升级。')
        : c.level >= 4
          ? l(
              'Try a different service case for +' + varietyXP + ' XP on A or S flights.',
              '轮换服务类型，获 A 或 S 级可多得 ' + varietyXP + ' XP。',
            )
          : ''
  return (
    '<section class="rankPath"><div class="runwayXP"><b>' +
    l('Next level', '下一等级') +
    ' · ' +
    r.level +
    '</b><span>' +
    r.earned +
    ' / ' +
    r.cost +
    ' XP</span><i><em style="width:' +
    r.percent +
    '%"></em></i></div>' +
    '<div class="rankCriteria">' +
    (r.required
      ? goal(l('Skills', '技能'), r.skills.length, r.required) +
        goal(l('Cases', '服务案例'), r.cases, r.need)
      : '') +
    goal(l('Travelers', '旅客信任'), c.trust[0], 40) +
    goal(l('Team', '团队信任'), c.trust[1], 35) +
    '</div>' +
    (hint ? '<small>' + hint + '</small>' : '') +
    '</section>'
  )
}
