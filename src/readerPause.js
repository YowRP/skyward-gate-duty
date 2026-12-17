import { away } from './coordination.js'
import { searchBusy } from './cases.js'

// Opt in on clock-in only. Old duties keep their original sequence. A new
// gate doesn't need synthetic queue members, a timer penalty or another job.
export const eligibleReader = (s) =>
  !s.f.quiet &&
  !s.groups &&
  !['calm', 'cancel', 'medical', 'international'].includes(s.f.kind) &&
  (s.c.day === 1 || s.c.day % 3 === 0)

export const onReader = (s) =>
  s.stage === 'boarding' && s.dispatch?.blocked && s.dispatch?.jam?.choice === 'mina'
// One availability check shared by cover, radio, reader and in-person help.
export function minaTask(s) {
  if (s.cover) return 'cover'
  if (s.connectionJob?.until > s.elapsed) return 'radio'
  if (away(s)) return 'neighbor'
  if (searchBusy(s)) return 'search'
  if (onReader(s)) return 'reader'
  if (s.groups?.rush?.minaUntil > s.elapsed) return 'group'
  return null
}
export const canSendMina = (s) => minaTask(s) == null
export function busyMessage(task, l) {
  switch (task) {
    case 'search':
      return l('Mina is searching the terminal', '米娜正在候机厅找人')
    case 'radio':
      return l('Mina is calling Transfers', '米娜正在联系中转组')
    case 'reader':
      return l('Mina is at the scanner', '米娜正在处理扫码器故障')
    case 'group':
      return l('Mina is helping a group at B1', '米娜正在 B1 协助团体旅客')
    case 'neighbor':
      return l('Mina is at another gate', '米娜正在其他登机口帮忙')
    default:
      return l('Mina is covering the gate', '米娜正在代班')
  }
}

export function trackLull(s, t) {
  const d = s.dispatch
  if (!d?.watchLane || d.jam || s.stage !== 'boarding') return
  if (
    s.pa ||
    s.assistance ||
    (s.delay && !s.updated) ||
    s.ps.some((p) => p.issue) ||
    (d.kind && !d.solved) ||
    s.surge?.current ||
    s.incident?.until > t ||
    (s.arrivalCall && !s.arrivalCall.done && !s.arrivalCall.choice) ||
    s.readerDemo
  ) {
    delete d.calmAt
    return
  }
  d.calmAt ??= t
}

// Called only on a real attempted scan. Use the same stop flag, reader
// light, retry animation and counter controls as the other gate holds.
export function tryReader(s, p, time, notice) {
  const d = s.dispatch
  if (!d?.watchLane) return
  if (!d.jam) {
    if (
      (s.connectionJob && !s.connectionJob.choice) ||
      d.calmAt == null ||
      time - d.calmAt < 3 ||
      time - s.openAt < 17 ||
      s.deadline - time < 75 ||
      s.jobs?.some((j) => ['walking', 'waiting'].includes(j.status)) ||
      s.ps.filter((q) => q.scannedAt != null).length < 4 ||
      d.blocked ||
      (s.surge && s.surge.history.length < s.surge.waves)
    )
      return
    d.jam = { id: p.id, at: time, backupAt: time + 26 }
    d.blocked = true
    d.stopped = time
    delete d.waitUntil
    notice(s, 'jam', p.id)
  }
  const j = d.jam
  if (j.cleared != null) return true
  if (!j.choice && time >= j.backupAt - 0.8) {
    j.choice = 'tech'
    d.waitUntil = j.backupAt
    s.event++
  }
  if (j.id !== p.id || !j.choice || time < d.waitUntil) return false
  d.blocked = false
  j.cleared = time
  notice(s, 'restarted', p.id)
  return true
}

export function fixReader(s, action) {
  const d = s.dispatch,
    j = d?.jam
  if (
    s.stage !== 'boarding' ||
    !d?.blocked ||
    !j ||
    j.choice ||
    s.queue[0] !== j.id ||
    s.ps[j.id].state !== 'scan'
  )
    return false
  if (action === 'reset' && !j.reset) {
    j.reset = true
    j.backupAt = Math.max(j.backupAt, s.elapsed + 8)
  } else if (action === 'retry' && j.reset) {
    j.choice = 'self'
    d.waitUntil = s.elapsed + 1.4
  } else if (action === 'delegate' && !j.reset && canSendMina(s)) {
    j.choice = 'mina'
    j.sent = s.elapsed
    d.waitUntil = s.elapsed + 8
  } else return false
  s.event++
  return true
}

export function readerPose(s) {
  if (!onReader(s)) return
  const age = s.elapsed - s.dispatch.jam.sent
  const k = Math.min(1, age / 3, (8 - age) / 3)
  return [
    -2.38 + 3.89 * k,
    -4.46 + 0.38 * k,
    age < 3 ? 1.47 : age > 5 ? -1.67 : 0.5,
    k < 1 ? 'Walk' : 'Idle',
  ]
}

export function readerPanel(s, { l, name, line, primary }) {
  const d = s.dispatch,
    j = d.jam,
    p = s.ps[j.id]
  const end = d.waitUntil ?? j.backupAt
  const clock = '<time data-await="' + end + '">' + Math.ceil(end - s.elapsed) + 's</time>'
  const title =
    j.choice === 'mina'
      ? l('Mina is resetting the reader', '米娜正在重启扫码器')
      : j.choice === 'tech'
        ? l('Support is reconnecting', '技术员正在恢复连接')
        : j.choice === 'self'
          ? l('Checking the pass…', '正在核对登机牌…')
          : j.reset
            ? l('Ready for a second scan', '请重新扫码')
            : l('Reader stuck', '扫码器卡住了')
  const info = j.choice
    ? l('Boarding resumes in ', '恢复登机还需 ')
    : l('Automatic restart in ', '自动恢复还需 ')
  return (
    '<section class="dispatch laneRetry" aria-live="polite"><strong>' +
    title +
    '</strong>' +
    '<div class="retryPass"><b>' +
    name(j.id) +
    '</b><b>' +
    p.seat +
    '</b></div>' +
    (j.choice
      ? ''
      : j.reset
        ? primary('handle:retry', l('Rescan this pass', '重扫这张登机牌'), 'check')
        : line('handle:reset', l('Reset here · then rescan', '自己重启，再扫码')) +
          line(
            'handle:delegate',
            canSendMina(s)
              ? l('Send Mina · no cover for 8s', '派米娜处理 · 8 秒内无法代班')
              : l('Mina is busy', '米娜正忙'),
            'staff',
            !canSendMina(s),
          )) +
    '<small>' +
    info +
    clock +
    '</small></section>'
  )
}

export function readerReport(s, l) {
  const j = s.dispatch?.jam
  if (!j) return ''
  const text =
    j.cleared == null
      ? l('Reader still blocked at cutoff', '截止时扫码器仍未恢复')
      : j.choice === 'mina'
        ? l('Mina reset the reader', '米娜重启了扫码器')
        : j.choice === 'self'
          ? l('You reset the reader and rescanned the pass', '你重启了扫码器并重新扫码')
          : l('The reader restarted automatically', '扫码器已自动恢复')
  return (
    '<div class="radioCard readerResult"><strong>' +
    text +
    '</strong>' +
    s.ps[j.id].seat +
    ' · ' +
    l('Line paused ', '队伍暂停 ') +
    Math.round((j.cleared ?? s.deadline) - j.at) +
    l('s', ' 秒') +
    '</div>'
  )
}
