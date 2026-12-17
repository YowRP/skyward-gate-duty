// The ordinary automated call is still available. On manual days, each call
// gives a party its own departure time from the lounge. Keep the same time
// for motion, scanner admission, and the report, including across a reload.
const local = [
  ['Alpine club', '登山俱乐部'],
  ['Orchestra', '管弦乐团'],
]
const jet = [
  ['Seniors', '长者团'],
  ['Families', '家庭团'],
  ['Transfers', '转机团'],
  ['Swim team', '游泳队'],
  ['Students', '学生团'],
]
const name = (g, i, l) =>
  (g.international ? 'ABCDE'[i] + ' · ' : '') + l(...(g.international ? jet : local)[i])
export const partyTime = (g, t) => t?.calledAt ?? g.backupAt ?? g.callAt
export function startCalls(s) {
  const g = s.groups
  if (!g) return
  g.callAt = s.openAt
  if (g.byHand) g.backupAt = s.openAt + 25
}
export function groupPA(s, id) {
  const g = s.groups
  if (!g || s.result) return false
  if (id === 'toggle' && s.stage === 'arrival') {
    g.byHand = !g.byHand
  } else {
    const t = g.teams[Number(id)]
    if (
      !g.byHand ||
      !t ||
      s.stage !== 'boarding' ||
      s.elapsed >= g.backupAt ||
      t.calledAt != null ||
      s.pa ||
      s.elapsed < s.paAt
    )
      return false
    t.calledAt = s.elapsed
    s.paAt = s.elapsed + 3.5
  }
  s.event++
  return true
}
export function callCaption(s, id, l) {
  const who = name(s.groups, +id, l)
  return l(
    who + ', please come to gate ' + s.f.gate + ' for boarding.',
    who + ' 的旅客，请前往 ' + s.f.gate + ' 登机口登机。',
  )
}
export function callPanel(s, l, button, line) {
  const g = s.groups
  if (!g) return ''
  if (s.stage === 'arrival')
    return (
      '<div class="groupPA">' +
      line(
        'partyPA:toggle',
        g.byHand
          ? l('Group PA · You call', '分组广播 · 手动')
          : l('Group PA · Automatic', '分组广播 · 自动'),
        'mic',
      ) +
      '<small>' +
      (g.byHand
        ? l(
            'After opening, call each group here. The gate calls any others after 25s.',
            '开始登机后在这里逐组广播。25 秒后自动呼叫其余团队。',
          )
        : l('Tap to choose who walks up first.', '点击切换为手动，决定哪个团队先出发。')) +
      '</small></div>'
    )
  if (
    !g.byHand ||
    s.stage !== 'boarding' ||
    s.elapsed >= g.backupAt ||
    g.teams.every((t) => t.calledAt != null)
  )
    return ''
  const wait = Math.max(0, Math.ceil(s.paAt - s.elapsed))
  return (
    '<div class="groupPA"><b>' +
    l('Group PA · Auto in ', '分组广播 · 自动接手 ') +
    Math.ceil(g.backupAt - s.elapsed) +
    's</b><div>' +
    g.teams
      .map((t) =>
        button(
          'partyPA:' + t.id,
          (t.calledAt != null ? '✓ ' : '') + name(g, t.id, l),
          '',
          t.calledAt != null || wait || s.pa ? 'disabled' : '',
        ),
      )
      .join('') +
    '</div><small>' +
    (s.pa
      ? l('Passenger call pending', '正在呼叫旅客')
      : wait
        ? l('Microphone busy · ', '话筒使用中 · ') + wait + 's'
        : l(
            'Called groups head to their lane. Checks still apply.',
            '被呼叫的团队会前往通道，仍须核验。',
          )) +
    '</small></div>'
  )
}
export function callReport(s, l) {
  const g = s.groups
  if (!g?.byHand) return ''
  const ordered = [...g.teams].sort((a, b) => partyTime(g, a) - partyTime(g, b))
  return (
    '<details class="groupPA"><summary>' +
    l('Group announcements', '分组广播') +
    '</summary>' +
    ordered
      .map(
        (t) =>
          '<p>' +
          name(g, t.id, l) +
          ' · ' +
          (t.calledAt != null ? l('You', '你') : l('Automatic', '系统')) +
          ' +' +
          Math.round(partyTime(g, t) - s.openAt) +
          's</p>',
      )
      .join('') +
    '</details>'
  )
}
