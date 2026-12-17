import { earlyAction } from './earlyRequest.js'
import { preboard, preboardText } from './briefing.js'
import { ribbon } from './milestone.js'
import { capture } from './flightPhotos.js'
import { improveStaff, deckAction } from './staffSpaces.js'
import { resumeIncome } from './accounts.js'
import { invited, acceptClub, musicInvite, signStudio } from './club.js'
import { groupPA, callCaption } from './groupPA.js'
import { reportDue, incidentAction } from './incident.js'
import { snap } from './flightPhotos.js'
import { practiceStep, stuckPrompt } from './fieldDevice.js'
import { beginArrival, atRoster, staffTarget } from './staffSpaces.js'
import { grantPrompt } from './grant.js'
import { atComputer, deskRoute, firstDemo, startDemo, stepDuty } from './firstDay.js'
import { arrivalAction } from './arrivalCall.js'
import { openGuest, answerGuest, byShop, storeTrip, matchOrder, openShop } from './arcade.js'
import { surgeAction } from './surge.js'
import { updateRamp } from './baggageUI.js'
import { sendReserve, reserveOpen } from './reserve.js'
import { advanceBoarding, quietLane } from './international.js'
import { groupAction, groupSummary } from './groups.js'
import { manifest, total } from './state.js'
import { partner, signed } from './career.js'
import { souvenir } from './album.js'
import { buyTenant, installWindow } from './retail.js'
import { turnDuty, swapDuty, extraDuty, orderOffload, reconcile } from './duty.js'
import { radioBusy, protectRide } from './connection.js'
import { fixReader, onReader, canSendMina } from './readerPause.js'
import { startDuty, prepare, handle, review } from './dispatch.js'
import { rename, reply, fitOut } from './profession.js'
import { initCases, caseAction, searchBusy, caseBusy } from './cases.js'
import { ensureRoster, available, coordinate, otherX, away, homeTime } from './coordination.js'
import { giveTip, markLesson, revealTeachingTarget } from './lessons.js'
import { gateX, nearCafe, nearestBay } from './layout.js'
import { sign, claim } from './career.js'
import { initBags, capacity, returnedCount, pieces } from './bags.js'
import { handlingTime, loadCount } from './handling.js'
import { cues, finished, stageAt, stepTime, unveiling, hits, impact } from './buildTime.js'
import { interpret, waiting, serve, cafeAction, openRequest } from './service.js'
import { updateCounters } from './counter.js'
import { view } from './view.js'
import lines from './lines.json'
import { taxiTime, ease } from './apron.js'
import {
  gates,
  career,
  newShift,
  areas,
  nextDuty,
  fundTraining,
  openFlight,
  tick,
  offerRest,
  active,
  boarded,
  finalCall,
  assist,
  updateDelay,
  notice,
  missing,
  found,
  page,
  arrange,
  report,
  closeGate,
  purchase,
  nowTime,
  trust,
} from './state.js'
import { ui } from './ui.js'
import { audio } from './audio.js'
import { path } from './path.js'
const $ = (x) => document.getElementById(x)
const key = 'skyward.gate.v1'
function read(k) {
  try {
    return JSON.parse(localStorage.getItem(k))
  } catch {
    return null
  }
}
const opt = {
  zh: false,
  audio: true,
  eco: matchMedia('(pointer:coarse)').matches,
  xp: true,
  transactions: true,
  ...read(key + '.settings'),
  taught: false,
}
const l = (a, b) => (opt.zh ? b : a)
const S = audio(opt)
let v,
  faces = {},
  u,
  previous = 0,
  prevDraw = 0,
  walk = [],
  goal = null,
  travel = null,
  saveAt = 0,
  saveWarned = false,
  lastShown = ''
const saved = read(key)
let game = {
  title: true,
  near: -2,
  panel: null,
  person: 0,
  saved: saved?.v === 1 ? saved : null,
  opt,
  s: newShift(),
  portrait(id) {
    return faces[id] ?? (faces[id] = v.portrait(id))
  },
}
let s = game.s
const keys = new Set(),
  pointers = new Map(),
  stick = { x: 0, y: 0 }
function resetInput() {
  keys.clear()
  pointers.clear()
  stick.x = stick.y = 0
  $('stick').style.display = 'none'
  walk = []
  goal = null
  travel = null
}
function toast(str, duration = 3200) {
  const a = document.createElement('div')
  a.className = 'toast'
  a.textContent = str
  const el = $('notices')
  el.replaceChildren(a)
  setTimeout(() => a.remove(), duration)
}
function save() {
  try {
    localStorage.setItem(key + '.settings', JSON.stringify(opt))
    if (!game.title && !game.demo && !game.trial) {
      s.savedAt = Math.max(s.savedAt || 0, Date.now())
      localStorage.setItem(key, JSON.stringify(s))
      game.saved = s
    }
  } catch {
    if (!saveWarned) {
      saveWarned = true
      toast(l('Local saving unavailable in this browser.', '当前浏览器不支持本地存档。'))
    }
  }
}
function rebuild() {
  document.documentElement.lang = opt.zh ? 'zh-CN' : 'en'
  v.setup(s, game.title, game)
  prevDraw = 0
  previous = performance.now()
}
// Each 24 m gate bay has a window-side work area and a public aisle.
function behindDesk() {
  return s.pose.z < -3.85 || (s.pose.z < -2.45 && Math.abs(s.pose.x - nearestBay(s.pose)) > 3.3)
}
function canWalkOut() {
  return !s.ramp && !game.panel && !walk.length && behindDesk()
}
function hallTrip() {
  const bay = nearestBay(s.pose)
  return [bay - 4.2, 0.75, null, [bay - 1.3, 2.95]]
}
function needsCover() {
  return active(s) && !s.cover && boarded(s) < total(s)
}
let resumeTrip = null
function refresh(reset = false) {
  document.documentElement.dataset.souvenir = s.c.souvenirTheme || 'base'
  const listScroll = document.querySelector('.manifestList')?.scrollTop || 0
  const tags = document.querySelector('.bagRecord')
  const tagsOpen = !reset && tags?.open
  const tagsScroll = tags?.querySelector('.tagList')?.scrollTop || 0
  $('hud').classList.toggle(
    'introductory',
    s.c.day === 1 &&
      !s.skippedTraining &&
      s.guided !== false &&
      s.checkIn !== 'waiting' &&
      !s.result &&
      !s.earlyNews &&
      !s.cover &&
      !game.title &&
      !game.trial &&
      !s.ramp &&
      !game.lookout &&
      !s.skipping &&
      (s.stage === 'arrival' || firstDemo(s)),
  )
  const expanded = reset
    ? []
    : [
        ...document.querySelectorAll(
          'details.staffSchedule[open],details.pocketList[open],details.practiceLinks[open]',
        ),
      ].map((n) => n.classList[0])
  const namesOpen = document.querySelector('.rosterNames')?.open
  const oldScroll = document.querySelector('.scroll')?.scrollTop || 0
  game.canWalkOut = canWalkOut()
  game.walkingToDesk = (travel === 'desk' || travel === 'ops') && !game.panel
  game.walkingToStaff = travel === 'staff' && !game.panel
  game.atRoster = s.checkIn === 'waiting' && atRoster(s)
  game.atComputer = atComputer(s)
  u = ui(game)
  game.speech = null
  $('hud').innerHTML = u.hud()
  $('sheet').innerHTML = u.panel()
  for (const group of expanded) {
    const el = document.querySelector('details.' + group)
    if (el) el.open = true
  }
  if (namesOpen && document.querySelector('.rosterNames'))
    document.querySelector('.rosterNames').open = true
  const register = document.querySelector('.bagRecord')
  if (tagsOpen && register) {
    register.open = true
    register.querySelector('.tagList').scrollTop = tagsScroll
  }
  giveTip(game, u.hand, S)
  const party = document.querySelector('.confetti')
  if (party) $('sheet').appendChild(party)
  if (game.panel === 'debrief' && opt.audio && !game.demo && s.guided !== false) {
    const cue = document.querySelector('[data-lesson]')?.dataset.lesson
    if (lines[cue] && !s.c.heard?.[cue]) {
      ;(s.c.heard ??= {})[cue] = true
      S.announce(lines[cue][+opt.zh], false, cue)
    }
  }
  if (game.panel === 'career') {
    const backdrop = $('landscape').cloneNode(false)
    backdrop.removeAttribute('id')
    backdrop.hidden = false
    backdrop.alt = ''
    backdrop.className = 'mountains'
    document.querySelector('.careerSky').appendChild(backdrop)
  }
  const sc = document.querySelector('.scroll')
  if (sc && !reset) {
    sc.scrollTop = oldScroll
    const list = sc.querySelector('.manifestList')
    if (list) list.scrollTop = listScroll
    sc.closest('.panel').style.animation = 'none'
  }
  revealTeachingTarget(game)
  lastShown = stamp()
}
function panel(id, play = false, retain = false) {
  resetInput()
  if (s.result && !game.title && !id && game.construction == null && !game.tour) id = 'debrief'
  document.querySelectorAll('.transient').forEach((el) => el.remove())
  if (game.title && id === 'pause') id = 'settings'
  if (id === 'desk' && s.stage === 'cancel') id = 'rebook'
  game.panel = id
  game.justOpened = null
  if (id !== 'coverCheck') resumeTrip = null
  if (id !== 'person') game.near = -2
  refresh(!retain)
  if (play && game.speech) S.announce(game.speech, false, game.clip)
}
function scanCount() {
  let count = 0
  for (const p of s.ps) if (p.scannedAt != null) count++
  if (s.groups) for (const p of s.groups.people) if (p.scannedAt != null) count++
  return count
}
function stamp() {
  const teams = s.groups && groupSummary(s)
  return [
    game.panel,
    game.panel === 'ops' &&
      [loadCount(s), s.neighbor?.ps.filter((p) => p.state === 'aboard').length].join('-'),
    game.panel === 'groups' && active(s) && s.groups?.international && Math.floor(s.elapsed),
    s.neighbor?.stage,
    s.neighbor?.departures,
    s.neighbor?.arrived,
    s.neighbor && boarded(s.neighbor),
    s.watchNeighbor,
    s.offload && returnedCount(s),
    ['person', 'desk', 'groups'].includes(game.panel) &&
      pieces(s).find((b) => b.status === 'belt')?.index,
    s.rampSpeed,
    !!s.bagClearance,
    s.offload?.started,
    s.offload?.started != null && s.elapsed >= s.offload.started,
    s.offload?.cleared,
    (game.panel === 'roster' || String(s.watchNeighbor).startsWith('network-')) &&
      Math.floor(s.elapsed),
    (s.watchNeighbor || game.panel === 'roster') && s.neighbor && loadCount(s.neighbor),
    s.watchNeighbor && s.neighbor?.ps.filter((p) => p.state === 'passing').length,
    s.neighbor && game.panel === 'roster' ? s.neighbor.ps.map((p) => p.state).join() : '',
    available(s),
    canSendMina(s),
    away(s),
    travel === 'desk' || travel === 'ops',
    travel === 'staff',
    s.checkIn === 'waiting' && atRoster(s),
    firstDemo(s),
    atComputer(s),
    canWalkOut(),
    s.stage,
    s.event,
    s.warned,
    finalCall(s),
    active(s) || s.stage === 'closed' ? loadCount(s) + '/' + capacity(s) : 0,
    s.ramp && handlingTime(s) < 10,
    nearCafe(s),
    byShop(s)?.id,
    game.panel === 'arcade' && Math.floor(s.elapsed),
    s.delay,
    s.missed,
    s.reminded,
    s.paAt > s.elapsed,
    s.groups?.byHand && (game.panel === 'ops' || game.panel === 'desk') && Math.floor(s.elapsed),
    s.cover,
    manifest(s)
      .map((p) => p.state)
      .join(),
    s.groups?.rush?.reserve?.checks,
    s.groups?.rush?.reserve?.starts <= s.elapsed,
    s.groups?.rush?.reserve?.ends <= s.elapsed,
    teams?.pending,
    teams?.blocked,
    quietLane(s),
    !!reserveOpen(s),
    game.panel === 'person' ? Math.max(0, Math.ceil(s.paAt - s.elapsed)) : 0,
  ].join('/')
}
function notify(last) {
  // The group card already contains the event and its response. On
  // narrow touch layouts a duplicate notice can obscure the tabs.
  if (
    game.panel === 'groups' &&
    ['lastWave', 'familySeats', 'lateParty', 'readerFault', 'transferChange'].includes(last.key)
  )
    return
  const msg = u.message(last)
  // Weather and the family's reply are separate entries in the same action.
  // Keep the PA notice in the log without swallowing Mei's voice on screen.
  const seatNote = last.key === 'firstFog' ? s.notice.at(-2) : last
  if (['window', 'seats', 'split'].includes(seatNote?.key)) toast(u.message(seatNote), 4700)
  else toast(msg)
  const id =
    last.key === 'firstFog'
      ? 'delay'
      : last.key === 'paged'
        ? 'page' + last.id
        : last.key === 'repair'
          ? 'update'
          : last.key
  if (['bell', 'rides', 'rideHeld', 'jam', 'hold'].includes(id)) S.scan()
  if (['seats', 'assist', 'medical'].includes(id)) return
  if (lines[id])
    S.announce(msg, ['boarding', 'update', 'paged', 'cancel', 'repair'].includes(last.key), id)
}
function enter(next, title = false, trial = false) {
  resetInput()
  $('notices').replaceChildren()
  game.construction = null
  game.buildPaused = false
  game.opening = false
  game.demo = false
  game.trial = trial
  game.tour = false
  game.celebrate = false
  game.lookout = null
  game.previewBay = null
  game.storeTour = false
  game.gala = game.renamingOpening = game.studioTour = game.clubTour = false
  game.arrival = null
  game.drill = null
  game.takeoff = null
  if (
    next.entering &&
    !title &&
    !trial &&
    !matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    game.arrival = { time: 0, duration: next.c.day === 1 ? 6.8 : next.f.inaugural ? 2.6 : 1.8 }
    game.lookout = 'arriving'
    game.bay = gates.indexOf(next.f.gate)
  }
  delete next.entering
  game.title = title
  const savedProfile = next === game.saved
  const income = !title && !trial && savedProfile ? resumeIncome(next, Date.now()) : 0
  game.s = s = next
  if (s.stage === 'arrival' && s.groups?.international) s.groups.dispersed = true
  initBags(s, true)
  if (s.stage === 'closed' && !s.report && !s.noShows) reconcile(s)
  if (s.neighbor) initBags(s.neighbor, true)
  if (!title) {
    fundTraining(s)
    ensureRoster(s)
    initCases(s)
    // A pre-0.4 save might still describe the old copy of the café at the assigned gate.
    for (const p of s.ps)
      if (p.issue === 'missing' && p.area === 0 && p.x > -12 && gateX(s) < 0) {
        p.area = gateX(s) === -24 ? 0 : 4
        const [x, z] = areas[p.area]
        p.x = x + (p.area === 0 ? gateX(s) : 0)
        p.z = z
        p.home = [p.x, z]
      }
  }
  game.person = 0
  game.edit = false
  game.near = -2
  game.panel = s.result ? 'debrief' : null
  if (s.stage === 'cancel') game.person = s.ps.find((p) => !s.arrangements[p.id])?.id || 0
  rebuild()
  refresh(true)

  if (!title) {
    save()
    if (income && opt.transactions) toast(l('Rent while away +', '离线租金 +') + income, 4500)
    if (game.arrival) {
      if (s.f.inaugural) S.promotion()
      return
    }
    if (s.checkIn === 'waiting' && s.exploring) return
    if (s.checkIn === 'waiting') S.announce(lines.teachStaff[+opt.zh], false, 'teachStaff')
    else if (s.stage === 'arrival' && s.mentor)
      S.announce(
        lines[s.c.day === 1 ? 'welcome' : 'next'][+opt.zh],
        false,
        s.c.day === 1 ? 'welcome' : 'next',
      )
  }
}
function aim(x, z, dt = 0.22, pitch = -0.06) {
  const p = s.pose,
    delta = Math.atan2(p.x - x, p.z - z) - p.yaw
  const k = 1 - Math.exp(-dt * 9)
  p.yaw += Math.atan2(Math.sin(delta), Math.cos(delta)) * k
  p.pitch += (pitch - p.pitch) * k
}
function go(x, z, then, target) {
  if (s.stage === 'closed') s.departureView = 'floor'
  panel(null)
  walk = path(s.pose, x, z, v.valid)
  travel = then
  goal = target
  if (!walk.length) finishWalk()
  else if (then === 'desk' || then === 'ops' || then === 'staff' || game.canWalkOut) refresh()
}
function finishWalk() {
  const next = travel,
    target = goal
  travel = null
  goal = null
  if (target) aim(...target, 1)
  if (next) action(next, true)
}
function person(id) {
  const p = s.ps[id]
  if (waiting(s).some((j) => j.id === id)) return action('request:' + id)
  if (!p || ['aboard', 'resolved'].includes(p.state)) return
  const dx = s.pose.x - p.x,
    dz = s.pose.z - p.z,
    d = Math.hypot(dx, dz)
  if (d > 2.8) {
    const scale = 1.64 / d
    go(p.x + dx * scale, p.z + dz * scale, 'talk:' + id, [p.x, p.z])
    return
  }
  game.near = id
  game.person = id
  aim(p.x, p.z, 0.3, -0.06)
  panel('person', true)
}
function startShow(userRequested = false) {
  game.construction = 0
  game.buildPaused = !userRequested && matchMedia('(prefers-reduced-motion: reduce)').matches
  game.reducedStart = game.buildPaused
  game.firstBuildFrame = true
  prevDraw = 0
  panel(null)
  if (!game.buildPaused) S.construction(0)
}
function previewBuild(project) {
  // Use a separate, disposable scene. Never charge or advance a career on preview.
  game.demo = true
  game.title = false
  game.s = s = newShift()
  game.opening = project === 'wing'
  game.tour = false
  s.result = { count: 10 }
  if (game.opening) {
    Object.assign(s.c, { gates: 2, bought: ['gate', 'cafe', 'hall'] })
    s.result.unlocked = 'A2'
  } else s.c.works = project
  s.stage = 'debrief'
  for (const p of s.ps) p.state = 'aboard'
  rebuild()
  startShow(true)
}
function enterStaffRoom() {
  if (!game.arrival) return
  game.arrival = null
  game.lookout = null
  v.observeScene()
  resetInput()
  refresh(true)
  if (!s.exploring) S.announce(lines.teachStaff[+opt.zh], false, 'teachStaff')
  save()
}
function arriveAtWork(shift, entering = true) {
  shift.entering = entering
  shift.checkIn = 'waiting'
  beginArrival(shift, entering)
  return shift
}
function filmOpening() {
  const record = s.c.inauguration
  if (!game.gala || game.ribbonTime == null || !record || record.image || game.capturedOpening)
    return
  game.capturedOpening = true
  const photo = capture($('world'))
  if (photo) {
    record.image = photo
    save()
  }
}
function action(raw, automatic = false) {
  if (game.gala && !raw.startsWith('gala:')) return
  const [key, arg] = raw.split(':'),
    id = Number(arg),
    old = s.event,
    balance = s.c.credits,
    initial = s,
    startTrust = s.changes[0],
    oldNotes = s.notice.at(-1)
  if (key === 'snap' && (game.takeoff || (s.stage === 'closed' && !s.report)) && !game.panel) {
    const ok = snap(s, $('world'), () => v.draw(0, false))
    if (ok === true) {
      S.click()
      save()
      const flash = document.createElement('div')
      flash.className = 'photoFlash'
      document.body.append(flash)
      setTimeout(() => flash.remove(), 270)
      toast(l('Saved to Flight album', '已存入航班相册'))
      refresh()
    } else
      toast(
        ok === 'full'
          ? l(
              'Eight photos saved. Remove one in the album.',
              '已保存八张照片，请先在相册中删除一张。',
            )
          : l('Could not capture the view', '未能拍摄当前画面'),
      )
    return
  }
  if (key === 'dropPrint' && game.panel === 'album' && Number.isInteger(id) && s.c.photos?.[id]) {
    delete s.c.photos[id]
    save()
    refresh()
    return
  }
  if (game.takeoff) {
    if (key === 'skipTakeoff') showReport()
    return
  }
  if (!automatic) {
    game.idleSince = performance.now()
    document.querySelector('.minaHelp')?.remove()
    S.init()
    S.click()
  }
  if (!game.title && !game.panel && !opt.taught) opt.taught = true
  if (!['ramp', 'bags', 'stairs', 'pause', 'back', 'volume', 'language', 'xp', 'eco'].includes(key))
    s.ramp = false
  if (
    game.construction != null &&
    ![
      'gala',
      'finishBuild',
      'debrief',
      'watchAgain',
      'inspect',
      'buildToggle',
      'demo',
      'endDemo',
    ].includes(key)
  )
    return
  if (
    s.watchNeighbor &&
    !['watchNeighbor', 'pause', 'back', 'volume', 'language', 'xp', 'eco', 'skipTip'].includes(key)
  )
    s.watchNeighbor = false
  if (
    reportDue(s) &&
    !game.title &&
    ['next', 'operate', 'overtime', 'inaugural', 'turnDuty'].includes(key)
  )
    return panel('debrief')
  if (game.celebrate) game.celebrate = false
  if (
    s.checkIn === 'waiting' &&
    ['desk', 'ops', 'open', 'request', 'person', 'cover', 'coordinate', 'roster'].includes(key)
  )
    return action('staff')
  if (game.panel === 'grant' && ['keepGrant', 'useGrant'].includes(key)) markLesson(game, key, arg)
  if (grantPrompt(game, raw, panel, refresh, action)) return
  if (
    ![
      'desk',
      'flightList',
      'handle',
      'open',
      'group',
      'reserve',
      'staff',
      'prepare',
      'clockIn',
      'pickup',
    ].includes(key)
  )
    markLesson(game, key, arg)
  if (key === 'debrief') {
    game.construction = null
    game.tour = false
    if (game.opening) {
      game.opening = false
      rebuild()
    }
  }
  switch (key) {
    case 'advanceTeams':
      if (advanceBoarding(s)) {
        if (s.stage === 'boarding' && !s.ramp && game.panel === 'groups' && s.dispatch?.blocked)
          panel('desk')
        else refresh(true)
      }
      break
    case 'roster':
      if (s.neighbor && !s.result) panel('roster')
      break
    case 'otherPerson':
      if (s.neighbor?.ps[id] && !s.result) {
        game.visitor = id
        panel('visitor')
      }
      break
    case 'coordinate':
      if (coordinate(s, arg)) {
        S.scan()
        save()
      }
      refresh()
      break
    case 'watchNeighbor':
      if (s.neighbor && !s.result) {
        s.watchNeighbor =
          arg === 'back'
            ? false
            : arg?.startsWith('network-')
              ? arg
              : ['apron', 'bags'].includes(arg)
                ? arg
                : 'gate'
        panel(null)
      }
      break
    case 'walkNeighbor': {
      if (!s.neighbor || s.result) break
      const x = otherX(s)
      const trip = [x - 0.4, 3.93, null, [x + 0.24, -3.26]]
      if (needsCover()) {
        resumeTrip = trip
        panel('coverCheck')
      } else go(...trip)
      break
    }
    case 'demo':
      previewBuild(arg)
      return
    case 'endDemo':
      S.quiet()
      enter(newShift(), true)
      return
    case 'buildToggle':
      game.buildPaused = !game.buildPaused
      if (game.reducedStart && !game.buildPaused) S.construction(0)
      game.reducedStart = false
      game.firstBuildFrame = true
      refresh()
      break
    case 'finishBuild':
      game.buildPaused = false
      game.construction = finished
      prevDraw = 0
      S.win()
      refresh()
      break
    case 'opening':
      if (s.result?.unlocked && s.c.gates > 1) {
        game.opening = true
        rebuild()
        startShow()
      }
      break
    case 'watchAgain':
      startShow(true)
      break
    case 'inspect':
      game.tour = true
      game.construction = null
      s.pose = game.opening
        ? { x: gateX(s, s.c.gates - 1) - 19.1, z: 5.98, yaw: -Math.PI / 2, pitch: 0.046 }
        : {
            gate: { x: gateX(s), z: 4.2, yaw: 0.06, pitch: 0.07 },
            cafe: { x: gateX(s) - 5.7, z: 2.12, yaw: Math.PI / 2, pitch: 0.071 },
            hall: { x: gateX(s) - 6.8, z: 3.12, yaw: Math.PI, pitch: 0.071 },
          }[s.c.works]
      game.panel = null
      refresh()
      break
    case 'tourGate':
      if (game.tour && game.opening) {
        const newest = gateX(s, s.c.gates - 1)
        const x = arg === 'new' ? newest : newest - 24
        go(x - 0.84, 4.24, null, [x - 0.84, -3.3])
      }
      break
    case 'language':
      $('notices').replaceChildren()
      opt.zh = !opt.zh
      S.quiet()
      if (opt.audio) S.init()
      rebuild()
      refresh()
      break
    case 'volume':
      opt.audio = !opt.audio
      if (opt.audio) {
        S.init()
        S.scan()
      } else S.quiet()
      refresh()
      break
    case 'eco':
      opt.eco = !opt.eco
      v.resize()
      refresh()
      break
    case 'transactions':
      opt.transactions = !opt.transactions
      refresh()
      break
    case 'xp':
      opt.xp = !opt.xp
      refresh()
      break
    case 'reportJump': {
      if (game.panel !== 'debrief') return
      const area = document.querySelector('.debrief .scroll')
      const target = area?.querySelector(
        arg === 'people' ? '.outcomesTitle' : arg === 'money' ? '.payout' : '.careerActions',
      )
      if (arg === 'money' && target) target.open = true
      if (arg === 'next' && area?.querySelector('.lessonAction,.lessonGroup')) {
        game.tipFocus = null
        revealTeachingTarget(game, true)
      } else (target || area?.querySelector('.stats'))?.scrollIntoView({ block: 'start' })
      return
    }
    case 'skipTip':
      if (arg === 'firstScan') delete s.readerDemo
      refresh()
      break
    case 'resumeTask': {
      const [next] = u.doNext()
      if (next && next !== 'help') return action(next)
      return panel(null)
    }
    case 'drill':
      if (practiceStep(arg, l)) {
        game.drill = { id: arg }
        panel('drill')
      }
      break
    case 'drillPick':
      if (
        game.panel === 'drill' &&
        game.drill &&
        [1, 3].includes(id) &&
        practiceStep(game.drill.id, l)?.[id]
      ) {
        game.drill.pick = id
        S.scan()
        refresh()
      }
      break
    case 'fieldTip':
      game.fieldTip = arg
      refresh()
      document.querySelector('.practiceLinks .lessonTip')?.scrollIntoView({ block: 'nearest' })
      break
    case 'replayTip': {
      if (arg === 'staff' || arg === 'clockIn') {
        if (s.checkIn !== 'waiting') return action('drill:' + arg)
        if (s.c.learned) delete s.c.learned[arg]
        if (arg === 'staff') {
          s.exploring = true
          return panel(null)
        }
        return action('staff')
      }
      s.c.replay = arg
      if (
        ['groups', 'international', 'managers', 'recovery', 'relief'].includes(arg) &&
        s.groups &&
        !s.result
      ) {
        groupAction(s, 'lesson')
        if (['groups', 'international'].includes(arg)) delete s.c.replay
        if (arg === 'recovery') delete s.c.heard?.[(opt.zh ? 'zh-' : 'en-') + 'teachRush']
        if (arg === 'managers') delete s.c.heard?.[(opt.zh ? 'zh-' : 'en-') + 'teachManager']
        panel('groups')
        return
      }
      if (arg === 'album') {
        s.c.albumGuideHidden = false
        panel('album')
        return
      }
      if ((arg === 'fleet' || arg === 'aerial') && (s.result || s.stage === 'arrival')) {
        game.panel = s.result ? 'debrief' : 'map'
        action(arg === 'fleet' ? 'observe:fleet' : 'observe:bird', true)
        return
      }
      const live = {
        tablet: !s.result && 'help',
        desk: s.stage === 'arrival' && 'live',
        flightList: s.stage === 'arrival' && !s.groups && 'desk',
        firstScan: active(s) && s.c.day === 1 && 'live',
        radioOrder: active(s) && s.earlyNews && !s.earlyNews.first && 'live',
        jetOpen: s.f.international && s.stage === 'arrival' && 'desk',
        tenant: s.result && 'shop',
        apology: s.result && 'office',
        offload: s.offload && !s.offload.cleared && 'desk',
        rampReady: s.stage === 'arrival' && 'desk',
        cabinReady: s.stage === 'arrival' && 'desk',
        reader: s.stage === 'arrival' && 'desk',
        checkFlight: active(s) && boarded(s) === total(s) && 'desk',
        office: s.result && 'debrief',
        holdQueue:
          active(s) && s.dispatch?.blocked && !s.dispatch.waitUntil && !s.dispatch.jam && 'desk',
        protectRide: active(s) && s.connectionJob?.live && !s.connectionJob.choice && 'ride',
        paperJam:
          active(s) && s.dispatch?.blocked && s.dispatch?.jam && !s.dispatch.jam.choice && 'desk',
        open: s.stage === 'arrival' && 'desk',
        seat: active(s) && s.ps[9]?.issue === 'seats' && 'seats',
        expand: s.result && 'debrief',
        contract: s.result && 'debrief',
        studioVisit: s.result && 'airlines',
        staffFit: s.result && 'office',
        refit: s.result && 'shop',
        gala: s.result && s.c.gates >= 6 && 'debrief',
        clubVisit: s.result && 'airlines',
        early: s.stage === 'arrival' && !s.groups && 'desk',
        preboard: s.stage === 'arrival' && 'ops',
        partyPA: s.groups && s.stage === 'arrival' && 'ops',
        clearance: active(s) && boarded(s) === total(s) && 'live',
        roster: s.neighbor && !s.result && 'live',
        coordinate: available(s) && 'roster',
        network: s.network && !s.result && 'roster',
        watchNeighbor: s.neighbor && !s.result && 'roster',
        walk: !s.result && 'map',
        claim: 'rewards',
        opening: s.result?.unlocked && 'debrief',
        income: s.result && 'debrief',
        renew: s.result && 'debrief',
        manifest: active(s) && boarded(s) === total(s) && 'desk',
        delay: active(s) && s.delay && !s.updated && 'ops',
        book: s.stage === 'cancel' && 'rebook',
        departureView: s.stage === 'closed' && !s.report ? 'live' : false,
        walkOut: active(s) && s.cover && behindDesk() ? 'live' : false,
      }
      if (live[arg] === 'desk' && s.stage === 'arrival' && !atComputer(s)) return action('desk')
      if (live[arg] === 'live' && arg === 'firstScan' && !s.ps.some((p) => p.scannedAt != null))
        delete s.c.learned?.firstScan
      panel(live[arg] && live[arg] !== 'live' ? live[arg] : null)
      if (
        !document.getElementById('tip-' + arg) &&
        !document.querySelector('.scanLesson') &&
        practiceStep(arg, l)
      ) {
        delete s.c.replay
        return action('drill:' + arg)
      }
      if (!document.querySelector('.tryLesson'))
        toast(
          l('Mina will show this tip when the action is available.', '可操作时，米娜会再次提示。'),
        )
      break
    }
    case 'lesson':
      game.lesson = id
      refresh()
      break
    case 'skipTraining':
      if (s.stage === 'arrival' && s.c.day === 1) s.skippedTraining = true
      s.guided = false
      panel(null)
      break
    case 'guided':
    case 'noGuide':
      if (game.title) {
        if (!game.saved) {
          panel('intake')
          return
        }
        const shift = game.saved
        shift.guided = true
        enter(shift)
      } else {
        if (s.c.day === 1 && s.skippedTraining == null) s.skippedTraining = s.guided === false
        s.guided = key === 'guided'
        panel(null)
        save()
      }
      return
    case 'skipIntro':
      if (game.arrival) beginArrival(s, false)
      enterStaffRoom()
      return
    case 'begin':
      panel('intake')
      return
    case 'turnDuty': {
      const next = turnDuty(s)
      if (next) enter(arriveAtWork(next, false), false, game.trial)
      return
    }
    case 'swap':
    case 'overtime': {
      const next = key === 'swap' ? swapDuty(s) : extraDuty(s)
      if (next) enter(arriveAtWork(next, false), false, game.trial)
      return
    }
    case 'offload':
      if (orderOffload(s)) {
        s.departureView = 'film'
        panel(null)
      }
      break
    case 'register':
    case 'rename': {
      const c = key === 'register' ? career() : s.c
      if (
        !rename(
          c,
          $('stationName')?.value,
          $('stationCode')?.value,
          document.querySelector('input[name=crest]:checked')?.value,
        )
      ) {
        toast(
          l(
            'Enter a name and three letters, like ALP.',
            '请填写机场名称及三位字母代码，例如 ALP。',
          ),
        )
        return
      }
      if (key === 'register') {
        c.rosterSeed = crypto.getRandomValues(new Uint32Array(1))[0]
        enter(arriveAtWork(newShift(c)))
      } else if (game.renamingOpening) {
        save()
        return action('gala:start', true)
      } else {
        rebuild()
        panel('office')
        save()
      }
      return
    }
    case 'incident':
      if (!arg) panel('incident')
      else if (incidentAction(s, arg)) {
        S.scan()
        save()
        panel(s.result ? 'debrief' : 'incident')
      }
      break
    case 'arrivalCall':
      if (!arg) panel('arrivalCall')
      else if (arrivalAction(s, arg)) {
        S.scan()
        refresh(true)
        save()
      }
      break
    case 'surge':
      if (!arg) panel('surge')
      else if (surgeAction(s, arg)) {
        S.scan()
        refresh(true)
        save()
      }
      break
    case 'lanes':
      if (!s.f.international || s.result || (!active(s) && s.stage !== 'arrival')) return
      s.ramp = true
      s.camera = 'lanes'
      s.loungeView = arg === 'lounge'
      panel(null)
      break
    case 'skipTeams':
      if (s.f.international && game.panel === 'desk' && s.stage === 'arrival') {
        groupAction(s, 'skip')
        markLesson(game, 'skipTip', 'international')
        refresh(true)
      }
      break
    case 'reserve':
      if (sendReserve(s, arg)) {
        markLesson(game, 'relief')
        S.scan()
        refresh(true)
      }
      break
    case 'preboard':
      if (preboard(s)) {
        const message = preboardText(s, l)
        S.announce(message, true)
        toast(message)
        refresh()
      }
      break
    case 'early':
      if (earlyAction(s, arg)) panel('early')
      break
    case 'partyPA':
      if (groupPA(s, arg)) {
        if (arg !== 'toggle') {
          const message = callCaption(s, arg, l)
          S.announce(message, true)
          toast(message)
        }
        refresh()
      }
      break
    case 'groups':
      if (s.groups) {
        if (s.f.international && arg === 'reserve') groupAction(s, 'overview')
        if (s.f.international && /^view-[0-4]$/.test(arg)) groupAction(s, arg)
        if (s.f.international && arg?.startsWith('focus-')) {
          groupAction(s, 'overview')
          groupAction(s, arg)
        }
        panel('groups')
      }
      break
    case 'group':
      if (s.groups) {
        if (groupAction(s, arg)) {
          if (s.f.international && /^(assign-|reuse)/.test(arg)) markLesson(game, 'managers')
          if (!s.f.international) {
            if (arg.startsWith('assign-')) markLesson(game, 'assignPair')
            if (arg.startsWith('priority-')) markLesson(game, 'priorityPair')
            if (arg.startsWith('approve-')) markLesson(game, 'supportPair')
          }
          if (/^(repair-|transfer-|catch-|seat-)/.test(arg)) markLesson(game, 'recovery')
          if (arg === 'skip' && ['managers', 'recovery'].includes(s.c.replay)) delete s.c.replay
          if (s.f.international) S.scan()
          refresh(!!s.f.international)
        }
      }
      break
    case 'inaugural': {
      const featured = s.result?.unlocked === 'B1' ? 'pacifica' : 'aurora'
      if (!s.result || game.demo) break
      game.tour = false
      game.opening = false
      if (signed(s.c, partner(featured))) {
        const next = nextDuty(s, featured)
        if (next) enter(arriveAtWork(next), false, game.trial)
        return
      }
      game.offer = featured
      game.offerFrom = 'debrief'
      panel('terms')
      break
    }
    case 'staffFit':
      if (improveStaff(s, arg)) {
        rebuild()
        S.promotion()
        action('observe:staffFit', true)
      }
      break
    case 'deck':
      if (game.lookout === 'deck') {
        deckAction(game, arg)
        refresh()
      }
      break
    case 'observe':
      game.deck = null
      game.lookout = arg
      game.bay = gates.indexOf(s.f.gate)
      game.bearing = 0.29
      game.elevation = 6.1
      game.model = s.f.airline || 'home'
      game.source = game.panel
      game.panel = null
      resetInput()
      v.observeScene()
      refresh()
      break
    case 'lens':
      game.deck = null
      game.lookout = arg
      v.observeScene()
      refresh()
      break
    case 'bay':
      game.bay = id
      refresh()
      break
    case 'model':
      game.model = arg
      v.observeScene()
      refresh()
      break
    case 'eyeExit':
      game.deck = null
      game.lookout = null
      v.observeScene()
      panel(game.source)
      break
    case 'gala': {
      if (!s.result || s.c.gates < 6 || reportDue(s)) break
      if (arg === 'start') {
        if (!game.renamingOpening) game.galaSource = game.panel === 'album' ? 'album' : 'debrief'
        game.gala = true
        game.opening = game.tour = game.renamingOpening = game.capturedOpening = false
        game.panel = game.construction = game.ribbonTime = null
        game.replayingOpening = !!s.c.inauguration
        game.reduceGala = matchMedia('(prefers-reduced-motion: reduce)').matches
        resetInput()
        rebuild()
        refresh()
      } else if (game.gala && arg === 'cut' && game.ribbonTime == null) {
        game.ribbonTime = game.reduceGala ? 2.4 : 0
        ribbon(s)
        S.promotion()
        refresh()
      } else if (game.gala && arg === 'rename' && !s.c.inauguration) {
        game.gala = false
        game.renamingOpening = true
        panel('editAirport')
      } else if (game.gala && arg === 'end') {
        if (game.ribbonTime != null && !game.capturedOpening) {
          game.ribbonTime = 1.6
          v.draw(0.01, false)
          filmOpening()
        }
        game.gala = false
        rebuild()
        panel(game.galaSource)
      }
      break
    }
    case 'album':
      panel('album')
      break
    case 'souvenir':
      if (souvenir(s, arg)) {
        if (!['guide', 'dismiss'].includes(arg)) S.win()
        refresh()
      }
      break
    case 'replayFlight':
      game.replayFlight = id
      S.promotion()
      panel('replay')
      break
    case 'shop':
      if (s.result || s.c.tenant) panel('shop')
      break
    case 'refit':
      if (installWindow(s)) {
        S.promotion()
        rebuild()
        game.tour = game.storeTour = true
        game.panel = null
        s.pose = { x: gateX(s) - 8.904, z: 11.66, yaw: 1.8, pitch: 0 }
        refresh()
      }
      break
    case 'tenant':
      if (!buyTenant(s, arg)) break
      S.promotion()
      rebuild()
    // Enter a newly fitted shop automatically.
    case 'tourShop':
      if (!s.result || !s.c.tenant) break
      game.tour = true
      game.storeTour = true
      game.panel = null
      s.pose = { x: gateX(s) - 11.06, z: 10.64, yaw: -2.11, pitch: 0.01 }
      refresh()
      break
    case 'studioVisit':
      if (!s.result || !(s.c.studio || musicInvite(s.c))) break
      game.studioTour = game.tour = true
      game.panel = null
      s.pose = {
        x: gateX(s, 1) - 1.57,
        z: innerWidth / innerHeight < 0.95 ? 3.66 : 1.35,
        yaw: 0,
        pitch: -0.045,
      }
      rebuild()
      refresh()
      break
    case 'studioSign':
      if (game.studioTour && signStudio(s)) {
        S.promotion()
        rebuild()
        refresh()
      }
      break
    case 'studioEnd':
      game.studioTour = game.tour = false
      rebuild()
      panel('airlines')
      break
    case 'clubVisit':
      if (!s.result || !(s.c.club || invited(s.c))) break
      game.clubTour = game.tour = true
      game.panel = null
      s.pose = { x: gateX(s, 5) + 26.35, z: 24.96, yaw: -0.786, pitch: -0.016 }
      rebuild()
      refresh()
      break
    case 'clubSign':
      if (game.clubTour && acceptClub(s)) {
        S.promotion()

        rebuild()
        refresh()
      }
      break
    case 'clubEnd':
      game.clubTour = game.tour = false
      rebuild()
      panel('airlines')
      break
    case 'shopEnd':
      game.tour = false
      game.storeTour = false
      panel('shop')
      break
    case 'quickStaff':
      if (s.checkIn === 'waiting') {
        beginArrival(s, false)
        markLesson(game, 'staff')
        panel(null)
      }
      break
    case 'staff':
      if (s.result) break
      if (s.checkIn === 'waiting' && !atRoster(s) && !automatic) {
        go(...staffTarget)
        break
      }
      if (s.checkIn === 'waiting' && !atRoster(s))
        return toast(l('Walk closer to the roster.', '请走近排班表。'))
      markLesson(game, 'staff')
      panel('staff')
      if (s.checkIn === 'waiting' && s.c.day === 1)
        S.announce(lines.teachStaff[+opt.zh], false, 'teachStaff')
      break
    case 'explore':
      s.exploring = true
      panel(null)
      break
    case 'clockIn':
    case 'startSolo':
      if (startDuty(s)) {
        if (key === 'clockIn') markLesson(game, 'clockIn')
        if (key === 'startSolo') {
          s.skippedTraining = true
          s.guided = false
        }
        s.exploring = false
        aim(0, 9, 1, -0.03)
        panel(null)
        const cue = s.c.day === 1 ? 'welcome' : 'next'
        if (!s.skippedTraining) S.announce(lines[cue][+opt.zh], false, cue)
      }
      break
    case 'prepare':
      if (atComputer(s) && prepare(s, arg)) {
        markLesson(game, 'prepare', arg)
        S.scan()
        refresh()
      }
      break
    case 'ride':
      if (active(s) && s.connectionJob?.live) panel('ride')
      break
    case 'protect':
      if (protectRide(s, arg, notice, trust)) {
        markLesson(game, 'protectRide')
        panel(null)
      } else refresh()
      break
    case 'handle':
      if (s.dispatch?.jam) {
        if (fixReader(s, arg)) {
          if (arg !== 'reset') markLesson(game, 'paperJam')
          S.click()
          refresh()
        }
        break
      }
      if (handle(s, arg, trust)) {
        if (s.dispatch.waitUntil) {
          markLesson(game, key, arg)
          S.scan()
        }
        // The old choice list is taller than the result. Keep the response in view.
        refresh(true)
      }
      break
    case 'checkFlight':
      if (review(s)) {
        S.scan()
        refresh()
      }
      break
    case 'office':
      game.accountTab = 'standing'
      panel('office')
      break
    case 'account':
      game.accountTab = arg
      panel('office')
      break
    case 'editAirport':
      panel('editAirport')
      break
    case 'apology':
      if (reply(s, id)) {
        S.scan()
        refresh()
        toast(l('Reply sent · Passenger trust +1', '已回复 · 旅客信任 +1'))
      }
      break
    case 'design':
      if (!s.result || !gates[id] || s.c.gates <= id) break
      game.previewBay = id
      game.previewGate = gates[id]
      game.previewFinish = s.c.facilities?.[gates[id]] || 'base'
      game.tour = true
      game.panel = null
      s.pose = { x: gateX(s, id) - 2.2, z: 5.83, yaw: -0.168, pitch: 0.12 }
      rebuild()
      refresh()
      break
    case 'finish':
      if (game.previewBay != null) {
        game.previewFinish = arg
        rebuild()
        refresh()
      }
      break
    case 'fitOut':
    case 'finishExit': {
      if (game.previewBay == null) break
      const bought = key === 'fitOut' && fitOut(s, game.previewGate, game.previewFinish)
      game.previewBay = null
      game.tour = false
      rebuild()
      panel('office')
      if (bought) {
        S.promotion()
        toast(l('New interior installed · ', '装修完成 · ') + game.previewGate)
      }
      break
    }
    case 'duration':
      if (game.panel === 'terms' && [3, 5, 8].includes(+arg)) {
        ;(s.c.durations ??= {})[game.offer] = +arg
        refresh()
      }
      break
    case 'terms':
      ;(s.c.terms ??= {})[game.offer] = arg
      refresh()
      break
    case 'resume':
      if (game.saved) enter(game.saved)
      return
    case 'claim': {
      const paid = claim(s, arg)
      if (paid) {
        game.justOpened = arg
        S.win()
        refresh()
      }
      break
    }
    case 'sign':
      game.offer = arg
      game.offerFrom = game.panel
      panel('terms')
      break
    case 'stamp':
      if (arg === game.offer && sign(s, arg)) {
        panel(game.offerFrom === 'debrief' ? 'debrief' : 'airlines')
        S.promotion()
        refresh()
        if (game.panel !== 'debrief') toast(l('Signed · ', '已签约 · ') + partner(arg).type)
      }
      break
    case 'next':
    case 'operate': {
      const next = nextDuty(s, key === 'operate' ? arg : null)
      if (next) enter(arriveAtWork(next, !game.trial), false, game.trial)
      return
    }
    case 'home':
      save()
      S.quiet()
      enter(newShift(), true)
      return
    case 'back':
      if (game.panel === 'drill') return panel('help')
      if (game.panel === 'replay') {
        panel('album')
        break
      }
      if (game.panel === 'editAirport') {
        if (game.renamingOpening) return action('gala:start', true)
        panel('office')
        break
      }
      if (game.panel === 'terms') {
        panel('airlines')
        break
      }
      if (game.panel === 'groups' && s.stage === 'arrival') {
        panel('desk')
        break
      }
      if (game.panel === 'seats') {
        panel('person')
        break
      }
      if (game.panel === 'pause' && opt.audio) S.init()
      panel(null)
      break
    case 'pause':
      if (s.result) return
      panel(game.panel === 'pause' ? null : 'pause')
      if (game.panel === 'pause') S.quiet()
      break
    case 'flightList':
      if (game.panel === 'desk' && s.stage === 'arrival') {
        markLesson(game, 'flightList')
        refresh(true)
      }
      break
    case 'open':
      if (atComputer(s) && openFlight(s)) {
        markLesson(game, 'open')
        startDemo(s)
        if (active(s) && !s.f.international) {
          // Stand by the aisle end of the counter. From here the back of the
          // reader's display cannot hide the passenger's hand and optical pad.
          Object.assign(
            s.pose,
            firstDemo(s)
              ? { x: 0.73, z: -4.33, yaw: -Math.PI + 1.02, pitch: -0.17 }
              : { x: 0.7, z: -4.79, yaw: -Math.PI + 0.77, pitch: -0.13 },
          )
        }
        panel(s.stage === 'cancel' ? 'rebook' : s.groups?.byHand ? 'ops' : null)
      }
      break
    case 'person':
      if (waiting(s).some((j) => j.id === id)) return action('request:' + id)
      game.person = id
      if (s.stage === 'cancel') {
        game.edit = true
        panel('rebook')
        break
      }
      if (s.ps[id]?.issue === 'seats') game.person = 9
      panel('person', true)
      break
    case 'talk':
      if (Math.hypot(s.ps[id].x - s.pose.x, s.ps[id].z - s.pose.z) < 3.4) person(id)
      else toast(l('They moved. Tap again to catch up.', '旅客已移动，请再次点击。'))
      break
    case 'seat':
    case 'keep':
    case 'promise':
    case 'assist':
    case 'medical':
      assist(s, key === 'seat' ? arg : key)
      panel(null)
      break
    case 'rest':
      offerRest(s)
      panel(null)
      break
    case 'delay':
      updateDelay(s)
      panel(null)
      break
    case 'voucher':
      if (!s.gift && s.delay && s.c.level >= 2) {
        s.gift = true
        trust(s, 0, 2)
        notice(s, 'redeem')
      }
      panel(null)
      break
    case 'walkOut':
      if (needsCover()) {
        resumeTrip = hallTrip()
        panel('coverCheck')
      } else go(...hallTrip())
      break
    case 'case':
      caseAction(s, arg)
      save()
      refresh()
      break
    case 'retake': {
      if (!active(s) || !s.cover || !s.groups?.rush) break
      const distance = Math.hypot(s.pose.x + 0.72, s.pose.z + 1.58)
      if (distance > 2.4 && !automatic) {
        go(-0.72, -1.58, 'retake', [-0.81, -3.27])
      } else if (distance <= 2.4) {
        s.cover = false
        panel('groups')
        toast(l('You have the desk. Mina is free.', '你已接班，米娜可以支援其他队伍了。'))
      } else {
        toast(l('Move closer to B1 to take over.', '请走近 B1 柜台接班。'))
      }
      break
    }
    case 'cover': {
      if (radioBusy(s)) {
        toast(l('Mina is calling Transfers.', '米娜正在联系中转组。'))
        break
      }
      if (onReader(s)) {
        toast(
          l(
            'Mina is at the reader. Wait for the green light.',
            '米娜正在处理扫码器，请等绿灯亮起。',
          ),
        )
        break
      }
      if (s.groups?.rush?.minaUntil > s.elapsed) {
        toast(l('Mina is helping a group at B1.', '米娜正在 B1 协助旅客。'))
        break
      }
      if (searchBusy(s)) {
        caseBusy(s)
        panel(null)
        break
      }
      if (away(s)) {
        panel('coverCheck')
        break
      }
      const trip = resumeTrip || (behindDesk() ? hallTrip() : null)
      if (!s.cover) {
        s.cover = true
        notice(s, 'cover')
      }
      if (trip) go(...trip)
      else panel(null)
      break
    }
    case 'page':
      page(s, id)
      panel(null)
      break
    case 'found':
      if (searchBusy(s)) {
        caseBusy(s)
        panel(null)
        break
      }
      if (!s.cover && !canSendMina(s)) {
        panel('coverCheck')
        break
      }
      if (game.near !== id || Math.hypot(s.ps[id].x - s.pose.x, s.ps[id].z - s.pose.z) > 3.4) return
      s.cover = true
      found(s, id)
      panel(null)
      break
    case 'select':
      game.edit = true
      game.person = id
      panel('rebook')
      break
    case 'book':
      if (arrange(s, game.person, arg)) {
        game.edit = false
        game.person = s.ps.find((p) => !s.arrangements[p.id])?.id ?? 0
        panel('rebook')
      }
      break
    case 'report':
      if (arg === 'handover' && away(s)) {
        panel('coverCheck')
        break
      }
      if (report(s, arg)) panel(null)
      break
    case 'manifest':
      if (active(s) && boarded(s) === total(s)) return action('desk')
      break
    case 'departureView':
      if (s.stage === 'closed' && !s.report) {
        s.departureView = s.departureView === 'film' ? 'floor' : 'film'
        panel(null)
      }
      break
    case 'closegate':
      if (closeGate(s)) apronView()
      panel(null)
      break
    case 'bags':
    case 'stairs':
    case 'ramp':
      if (!active(s)) return
      resetInput()
      s.ramp = key === 'ramp' ? !s.ramp : true
      s.camera = key === 'ramp' ? (s.f.international ? 'ramp' : null) : key
      panel(null)
      break
    case 'rampSpeed':
      if (s.offload?.started != null && !s.offload.cleared) s.rampSpeed = s.rampSpeed ? 0 : 8
      break
    case 'fast':
      if (s.stage === 'closed' && !s.skipping && (!s.offload || s.offload.cleared)) {
        if (!s.report) {
          s.departureView ??= 'film'
          tick(
            s,
            Math.max(
              0,
              s.departure - s.elapsed - (manifest(s).some((p) => p.state === 'passing') ? 36 : 16),
            ),
          )
        }
        s.skipping = true
        panel(null)
      }
      break
    case 'project':
      if (s.result) {
        panel('upgrade')
        document.querySelector('[data-site="' + arg + '"]')?.scrollIntoView({ block: 'nearest' })
      }
      break
    case 'buy':
      if (purchase(s, arg)) {
        rebuild()
        startShow()
      }
      break
    case 'later':
      if (arg) (s.c.deferredOffers ??= {})[arg] = true
      else {
        s.tip = true
        s.c.deferredGate = true
      }
      refresh()
      break
    case 'request': {
      const j = openRequest(s, id)
      if (!j) break
      game.job = id
      panel('request')
      if (!j.special) S.announce(lines[j.kind][+opt.zh], false, j.kind)
      break
    }
    case 'issue': {
      const j = waiting(s).find((j) => j.id === game.job)
      if (!j) break
      if (arg === 'interpret') {
        if (interpret(s, game.job)) S.scan()
        refresh()
        save()
        break
      }
      if (serve(s, game.job, arg, trust, notice)) {
        S.win()
        const clip = ['power', 'quiet'].includes(j.kind) ? 'thank' : 'thanks'
        S.announce(lines[clip][+opt.zh], false, clip)
      }
      refresh()
      break
    }
    case 'pack':
    case 'pour':
    case 'handoff': {
      if (cafeAction(s, key, id, notice)) S.win()
      else if (key === 'pour') S.scan()
      refresh()
      break
    }
    case 'extra':
    case 'cafe':
      go(gateX(s) - 6.19, 1.63, 'arrived', [gateX(s) - 10, 1.66])
      break
    case 'arrived':
      panel('cafe')
      S.announce(lines.cafe[+opt.zh], false, 'cafe')
      break
    case 'visitShop': {
      const trip = storeTrip(s, arg)
      if (!trip) break
      if (needsCover()) {
        resumeTrip = trip
        panel('coverCheck')
      } else go(...trip)
      break
    }
    case 'shopDesk':
      go(...deskRoute('desk'))
      break
    case 'guest':
      if (openGuest(s, id)) {
        game.guest = id
        panel('guest')
      }
      break
    case 'guestReply':
      if (game.panel === 'guest' && answerGuest(s, game.guest, arg)) {
        S.scan()
        refresh(true)
      }
      break
    case 'arcade': {
      const shop = byShop(s)
      if (shop?.id === arg && openShop(s, shop)) {
        panel('arcade')
        save()
      }
      break
    }
    case 'pickup': {
      if (game.panel !== 'arcade') break
      const ok = matchOrder(s, byShop(s), id)
      if (ok) {
        markLesson(game, 'pickup')
        S.win()
        save()
        refresh(true)
      } else
        toast(
          ok === false
            ? l('Check the seat and receipt again.', '再核对一下座位和取货单。')
            : l('This traveler has left the shop.', '这位旅客已离开商店。'),
        )
      break
    }
    case 'visitGate': {
      if (s.stage !== 'arrival' || !gates[id] || id >= s.c.gates) break
      const x = gateX(s, id)
      go(x, 3.98, null, [x, -3.26])
      break
    }
    case 'walk': {
      const targets = {
        staff: [1.85, 12.85, 3.09, 10.28],
        desk: [-1.04, -4.88, -1.68, -3.29],
        lounge: [5.45, 4.75, 5.44, -1],
        store: [gateX(s) - 10.68, 11.07, gateX(s) - 7.65, 13],
        cafe: [gateX(s) - 6.065, 2.55, gateX(s) - 9.5, 2.62],
      }
      let [x, z, a, b] = targets[arg]
      go(x, z, null, [a, b])
      break
    }
    case 'desk':
    case 'ops':
      if (!automatic && !s.result && s.stage !== 'cancel' && !atComputer(s)) {
        go(...deskRoute(key))
        break
      }
      if (s.stage === 'arrival' && !atComputer(s)) {
        toast(l('Use the open end of the counter.', '从柜台左侧绕到电脑前。'))
        break
      }
      if (key === 'desk') markLesson(game, key)
      panel(key)
      break
    case 'mentor':
    case 'help':
      game.lesson = null
      game.fieldTip = null
      panel(key)
      break
    case 'reset':
    case 'settings':
    case 'debrief':
    case 'tasks':
    case 'map':
    case 'seats':
    case 'upgrade':
    case 'career':
    case 'rewards':
    case 'airlines':
    case 'rebook':
      panel(key)
      break
  }
  if (
    initial === s &&
    opt.transactions &&
    balance !== s.c.credits &&
    [
      'buy',
      'tenant',
      'fitOut',
      'staffFit',
      'claim',
      'clubSign',
      'studioSign',
      'refit',
      'souvenir',
    ].includes(key)
  ) {
    const delta = s.c.credits - balance
    toast(
      (delta > 0 ? '+' : '−') +
        Math.abs(delta) +
        l(' credits · Balance ', ' 点 · 余额 ') +
        s.c.credits,
      2600,
    )
    $('notices').firstChild?.classList.add('accountPopup')
  }
  if (s.event !== old && oldNotes !== s.notice.at(-1)) notify(s.notice.at(-1))
  if (s.changes[0] !== startTrust || (key === 'page' && s.earlyNews?.first === 'page')) trustBar()
  save()
}
function trustBar() {
  document.querySelectorAll('.intro.transient').forEach((el) => el.remove())
  const div = document.createElement('div')
  div.className = 'intro transient'
  div.innerHTML = u.trust()
  div.style.pointerEvents = 'none'
  document.body.appendChild(div)
  setTimeout(() => div.remove(), 2800)
}
// Touch may synthesize a click on the newly opened dialogue under a lifted finger.
// A live count update must never replace the target between touch-down and click.
const heldControls = new Set()
for (const type of ['pointerup', 'pointercancel'])
  document.addEventListener(type, (e) => heldControls.delete(e.pointerId), true)
window.addEventListener('blur', () => heldControls.clear())
let startedInWorld = false
function trigger(e) {
  if (e.detail && startedInWorld) return
  if (e.target.closest('.payout summary')) {
    markLesson(game, 'income')
    document.querySelector('.payout .tapCue')?.remove()
    document.querySelector('[data-go="skipTip:income"]')?.parentElement.remove()
    save()
  }
  if (e.target.closest('.pocketList summary')) {
    markLesson(game, 'tablet')
    const control = e.target.closest('summary')
    control.classList.remove('lessonAction')
    control.querySelector('.tapCue')?.remove()
    document.querySelector('#tip-tablet')?.remove()
    save()
  }
  const btn = e.target.closest('[data-go]')
  if (btn && !btn.disabled) {
    e.preventDefault()
    action(btn.dataset.go)
  } else if (e.target.hasAttribute('data-shade') && game.panel !== 'debrief') action('back')
}
function down(e) {
  if (game.gala) return
  if (
    game.takeoff ||
    game.panel ||
    game.title ||
    e.button !== 0 ||
    s.watchNeighbor ||
    (s.ramp && s.camera !== 'lanes') ||
    (s.stage === 'closed' && s.departureView === 'film') ||
    game.construction != null
  )
    return
  S.init()
  $('world').setPointerCapture(e.pointerId)
  const move = e.pointerType !== 'mouse' && e.clientX < innerWidth * 0.43
  pointers.set(e.pointerId, {
    x: e.clientX,
    y: e.clientY,
    lx: e.clientX,
    ly: e.clientY,
    move,
    drag: false,
  })
}
function motion(e) {
  const a = pointers.get(e.pointerId)
  if (!a || game.panel) return
  let dx = e.clientX - a.x,
    dy = e.clientY - a.y
  if (!a.drag && Math.hypot(dx, dy) < 6) return
  a.drag = true
  if (s.ramp && s.camera === 'lanes') return
  if (game.lookout) {
    if (game.lookout === 'fleet' && document.querySelector('#tip-fleet')) {
      markLesson(game, 'model')
      refresh()
    }
    game.bearing -= (e.clientX - a.lx) * 0.009
    game.elevation = Math.min(17, Math.max(1.95, game.elevation + (e.clientY - a.ly) * 0.05))
    a.lx = e.clientX
    a.ly = e.clientY
    return
  }
  if (!opt.taught) {
    opt.taught = true
    refresh()
  }
  if (a.move) {
    const k = Math.max(34, Math.hypot(dx, dy))
    stick.x = dx / k
    stick.y = dy / k
    const c = $('stick')
    c.style.display = 'block'
    c.style.left = a.x + 'px'
    c.style.top = a.y + 'px'
    c.firstChild.style.transform = 'translate(' + stick.x * 32 + 'px,' + stick.y * 32 + 'px)'
    walk = []
    goal = null
    travel = null
  } else {
    const k = e.pointerType === 'mouse' ? 0.004 : 0.0065
    s.pose.yaw -= (e.clientX - a.lx) * k
    s.pose.pitch = Math.max(-1.1, Math.min(0.92, s.pose.pitch - (e.clientY - a.ly) * k))
    walk = []
    goal = null
    travel = null
  }
  a.lx = e.clientX
  a.ly = e.clientY
}
function up(e) {
  const a = pointers.get(e.pointerId)
  pointers.delete(e.pointerId)
  if (!a) return
  if (a.move) {
    stick.x = stick.y = 0
    $('stick').style.display = 'none'
  }
  if (game.lookout) return
  if (e.type !== 'pointerup' || a.drag || game.panel || game.title) return
  const hit = v.pick(e.clientX, e.clientY)
  if (!hit) return
  if (s.ramp && s.camera === 'lanes') {
    if (hit.what.startsWith('groups:view-')) action(hit.what)
    return
  }
  opt.taught = true
  if (game.tour && hit.what !== 'walk') {
    if (game.opening && !game.demo && hit.what === 'desk') action('inaugural')
    return
  }
  if (hit.what === 'walk') {
    go(hit.x, hit.z)
    const m = $('tapmark')
    m.style.left = e.clientX + 'px'
    m.style.top = e.clientY + 'px'
    m.style.display = 'block'
    setTimeout(() => (m.style.display = 'none'), 480)
  } else if (hit.what.startsWith('person')) person(+hit.what.split(':')[1])
  else action(hit.what)
}
function keydown(e) {
  if (game.gala) {
    if (e.code === 'Escape') action('gala:end')
    return
  }
  if (e.target instanceof HTMLInputElement) return
  if (game.arrival || game.takeoff) {
    if (['Escape', 'Space', 'Enter'].includes(e.code)) {
      e.preventDefault()
      action(game.takeoff ? 'skipTakeoff' : 'skipIntro')
    }
    return
  }
  if (game.lookout) {
    if (
      game.lookout === 'deck' &&
      !e.repeat &&
      ['ArrowLeft', 'ArrowRight', 'Enter'].includes(e.code)
    )
      action('deck:' + { ArrowLeft: 'prev', ArrowRight: 'next', Enter: 'sit' }[e.code])
    if (e.code === 'Escape') action('eyeExit')
    return
  }
  if (game.studioTour && e.code === 'Escape') return action('studioEnd')
  if (game.clubTour && e.code === 'Escape') return action('clubEnd')
  if (game.storeTour && e.code === 'Escape') return action('shopEnd')
  if (game.previewBay != null && e.code === 'Escape') return action('finishExit')
  if (game.construction != null) {
    if (!e.repeat && e.code === 'Escape')
      action(game.demo ? 'endDemo' : game.construction >= unveiling ? 'debrief' : 'finishBuild')
    return
  }
  if (game.tour && e.code === 'Escape') {
    action(game.demo ? 'endDemo' : 'debrief')
    return
  }
  if (s.watchNeighbor && !game.panel && e.code === 'Escape') {
    action('watchNeighbor:back')
    return
  }
  if (s.ramp && e.code === 'Escape' && !game.panel) {
    action(s.camera === 'lanes' ? 'groups' : 'ramp')
    return
  }
  if (game.title || e.altKey || e.ctrlKey || e.metaKey) return
  if (e.code === 'Escape') {
    if (e.repeat) return
    action(game.panel ? 'back' : 'pause')
    return
  }
  if (game.panel) return
  keys.add(e.code)
  S.init()
  if (!opt.taught) {
    opt.taught = true
    refresh()
  }
}
function apronView() {
  s.ramp = false
  s.pose = { x: 4.55, z: -6.1, yaw: 0.04, pitch: 0.044 }
}
function checkCoverage(lastSupervised) {
  if (needsCover() && Math.hypot(s.pose.x + 0.05, s.pose.z + 3.45) > 4.75) {
    const dest = walk.at(-1)
    resumeTrip = dest ? [dest.x, dest.z, travel, goal] : null
    s.pose = lastSupervised
    panel('coverCheck')
    return
  }
}
function walkFrame(dt) {
  if (
    game.panel ||
    game.lookout ||
    game.title ||
    s.ramp ||
    s.watchNeighbor ||
    (s.stage === 'closed' && s.departureView === 'film')
  )
    return false
  const belt = v.walkway?.() || 0
  if (belt && !s.c.learned?.walkway) {
    ;(s.c.learned ??= {}).walkway = true
    toast(l('Ride the arrows. Step sideways to leave.', '顺箭头乘坐，向侧面走即可离开。'))
  }
  const pose = s.pose,
    press = (k) => +keys.has(k)
  let x = press('KeyD') - press('KeyA') + stick.x,
    z = press('KeyS') + press('ArrowDown') - press('KeyW') - press('ArrowUp') + stick.y
  const norm = Math.hypot(x, z),
    a = pose.yaw
  pose.yaw += (press('ArrowLeft') - press('ArrowRight')) * dt * 2
  if (norm > 0.055) {
    walk = []
    travel = null
    goal = null
    const k =
      (dt * (keys.has('ShiftLeft') || Math.hypot(stick.x, stick.y) > 0.94 ? 4.4 : 2.47)) /
      Math.max(1, norm)
    v.move(
      (Math.cos(a) * x + Math.sin(a) * z) * k + dt * belt,
      (Math.cos(a) * z - Math.sin(a) * x) * k,
    )
    return true
  }
  if (walk.length) {
    const b = walk[0],
      dx = b.x - pose.x,
      dz = b.z - pose.z,
      dist = Math.hypot(dx, dz),
      d = Math.min(dist, dt * (3.9 + (belt * dx) / Math.max(0.01, dist)))
    if (dist > 0.01) {
      aim(b.x, b.z, dt, -0.07)
      pose.x += (dx * d) / dist
      pose.z += (dz * d) / dist
    }
    if (dist <= d + 0.01) walk.shift()
    if (!walk.length) finishWalk()
    return true
  }
  if (belt) {
    v.move(dt * belt, 0)
    return true
  }
  return false
}
function showEarnings() {
  const counter = document.querySelector('.receipt .amount')
  if (!counter || matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const amount = counter.lastChild,
    start = performance.now(),
    end = s.c.credits,
    gain = s.result.gain
  function count(t) {
    if (!counter.isConnected) return
    const progress = Math.max(0, Math.min(1, (t - start - 210) / 1040))
    amount.nodeValue = String(end - Math.round(gain * (1 - progress) ** 2))
    if (progress < 1) requestAnimationFrame(count)
  }
  count(start)
}
function showReport() {
  game.takeoff = null
  if (s.result.earned?.length || s.result.unlocked) rebuild()
  $('notices').replaceChildren()
  game.celebrate = s.c.level > s.result.previous || !!s.result.unlocked
  if (game.celebrate || s.result.yearEnd) S.promotion()
  else S.win()
  if (s.result.perfectDeparture) S.perfect()
  game.paying = true
  panel('debrief')
  game.paying = false
  showEarnings()
  save()
}
// The simulation stays live while reading records. Only touch the DOM
// when a visible digit changes, especially inside live status regions.
function setLabel(el, text) {
  if (el.textContent !== text) el.textContent = text
}
function frame(now) {
  const elapsed = previous ? Math.max(0, (now - previous) / 1000) : 0
  previous = now
  if (!document.hidden) {
    let moving = false
    if (game.takeoff) {
      game.takeoff.t += elapsed
      if (game.takeoff.t >= game.takeoff.duration) showReport()
    }
    if (game.arrival) {
      game.arrival.time += elapsed
      if (game.arrival.time >= game.arrival.duration) enterStaffRoom()
    }
    if (game.gala && game.ribbonTime != null) game.ribbonTime += Math.min(0.14, elapsed)
    if (game.tour) {
      moving = walkFrame(Math.min(0.135, elapsed))
      if (game.canWalkOut !== canWalkOut()) refresh()
    }
    if (!game.title && !s.result && game.panel !== 'pause') {
      const scans = scanCount()
      const old = s.notice.at(-1),
        oldTrust = s.changes[0],
        wasActive = active(s),
        wasAway = away(s),
        otherDepartures = s.neighbor?.departures || 0
      stepDuty(
        s,
        elapsed * (s.skipping ? (s.report ? 24 : 2.55) : s.rampSpeed || 1),
        game.panel,
        tick,
      )
      if (wasAway && !away(s) && !s.result)
        toast(l('Mina is back · Cover available', '米娜已返回，可以代班'))
      if (s.neighbor?.departures > otherDepartures && s.neighbor.lastDeparture && !s.result) {
        toast(
          s.neighbor.f.gate +
            ' · ' +
            s.neighbor.lastDeparture.number +
            l(' departed · +', ' 已离港 · +') +
            s.neighbor.lastDeparture.amount +
            l(' at debrief', ' 点，结算时入账'),
        )
      }
      if (active(s) && s.camera === 'bags' && loadCount(s) === capacity(s)) s.camera = 'stairs'
      if (wasActive && !active(s) && !s.result) {
        s.watchNeighbor = false
        panel(null)
        apronView()
      }
      const lastSupervised = { ...s.pose }
      moving = walkFrame(Math.min(0.135, elapsed))
      if (moving) checkCoverage(lastSupervised)
      if (s.result) {
        if (game.lookout) {
          game.lookout = null
          v.observeScene()
        }
        if (
          s.f.international &&
          !s.report &&
          s.departureView === 'film' &&
          !matchMedia('(prefers-reduced-motion: reduce)').matches
        ) {
          // The flight has settled. Reloading mid-film resumes at the report.
          resetInput()
          game.panel = null
          $('notices').replaceChildren()
          game.takeoff = { t: 0, duration: 12 }
          save()
          refresh(true)
        } else showReport()
      } else {
        if (scans !== scanCount()) {
          S.scan()
          if (scans === 0 && s.c.day === 1 && s.guided !== false && !s.c.learned?.firstScan) {
            $('notices').replaceChildren()
            if (s.c.replay === 'firstScan') delete s.c.replay
          }
        }
        if (stamp() !== lastShown && !heldControls.size) {
          const alert =
            game.panel === 'groups' &&
            s.groups?.viewTeam == null &&
            s.groups &&
            ((['fault', 'seating', 'catchup'].includes(groupSummary(s).pending) &&
              !document.querySelector('.pxFault')) ||
              (!groupSummary(s).blocked && reserveOpen(s) && !document.querySelector('.lastWave')))
          refresh(alert)
        }
        if (old !== s.notice.at(-1)) notify(s.notice.at(-1))
        if (oldTrust !== s.changes[0]) trustBar()
        document.querySelectorAll('[data-clock]').forEach((el) => {
          setLabel(el, nowTime(s.clock))
        })
        if (active(s))
          for (const el of document.querySelectorAll('[data-mobile-clock]'))
            setLabel(el, u.clock(s.deadline - s.elapsed))
        stuckPrompt(game, now, moving, () => {
          if (heldControls.size) {
            game.offeredHelp = false
            return
          }
          const next = document.querySelector('.lessonAction,.lessonGroup')
          if (next) revealTeachingTarget(game, true)
          const host = document.querySelector('#sheet .panelbar') || $('hud')
          const el = document.createElement('button')
          el.className = 'minaHelp'
          el.dataset.go = 'help'
          el.textContent = l('Ask Mina', '请教米娜')
          host.append(el)
        })
        if ($('left')) {
          setLabel($('left'), u.clock(s.deadline - s.elapsed))
          $('left').parentElement.classList.toggle('urgent', s.deadline - s.elapsed < 45)
        }
        for (const el of document.querySelectorAll('[data-await]')) {
          setLabel(
            el,
            Math.max(0, Math.ceil(Number(el.dataset.await) - s.elapsed)) + (opt.zh ? '秒' : 's'),
          )
        }
        for (const el of document.querySelectorAll('[data-mina]'))
          setLabel(
            el,
            Math.max(0, Math.ceil(homeTime(s) - s.neighbor.elapsed)) + (opt.zh ? '秒' : 's'),
          )
        updateCounters(s, game)
        updateRamp(s, l)
        if (now - saveAt > 2500) {
          saveAt = now
          save()
        }
      }
    }
    const fps =
      game.panel === 'terms'
        ? 24
        : game.panel
          ? game.panel === 'pause' || s.result
            ? 2
            : 16
          : game.title
            ? 26
            : opt.eco
              ? 32
              : 60
    if (!prevDraw || now - prevDraw >= 1000 / fps - 1) {
      if (game.construction != null && game.construction < finished && !game.buildPaused) {
        const before = game.construction
        // Start on the first rendered frame. A slow render must never cost an entire stage.
        const dt = game.firstBuildFrame ? 0 : (now - prevDraw) / 1000
        game.firstBuildFrame = false
        const at = (game.construction = stepTime(before, dt))
        for (const i of [0, 1])
          for (let j = 0; j < hits.length; j++) {
            const tap = impact(i, j)
            if (before < tap && at >= tap) S.tapWood(i)
          }
        if (stageAt(before) !== stageAt(at)) {
          const step = stageAt(at)
          S.construction(step)
          if (step === cues.length) S.announce(lines.complete[+opt.zh], false, 'complete')
          refresh()
        }
        const bar = $('workBar')
        if (bar) bar.style.transform = 'scaleX(' + Math.min(1, at / unveiling) + ')'
      }
      S.traffic(!game.title && game.panel !== 'pause' && !s.result && s.f.international ? s : null)
      S.finalCall(!game.title && finalCall(s))
      const taxi = taxiTime(s)
      const roll = game.takeoff?.t
      S.engineSound(
        roll == null
          ? ease((taxi - 3) / 4) * (1 - ease((taxi - 11) / 5))
          : (0.45 + 0.55 * ease(roll / 4)) * (1 - ease((roll - 6.4) / 5.6)),
        !!s.f.international,
      )
      v.draw(Math.min(0.18, (now - prevDraw) / 1000), moving)
      if (game.gala && game.ribbonTime >= 1.45) filmOpening()
      prevDraw = now
    }
  }
  requestAnimationFrame(frame)
}
async function boot() {
  v = await view($('world'), opt)
  enter(s, true)
  v.draw(0.01)
  $('loading').remove()
  window.addEventListener('resize', () => {
    v.resize()
    revealTeachingTarget(game, true)
    prevDraw = 0
  })
  window.addEventListener('pagehide', save)
  document.addEventListener(
    'pointerdown',
    (e) => {
      startedInWorld = e.target === $('world')
      if (e.target.closest('[data-go],summary')) heldControls.add(e.pointerId)
    },
    true,
  )
  document.addEventListener('click', trigger)
  window.addEventListener('keydown', keydown)
  window.addEventListener('keyup', (e) => keys.delete(e.code))
  window.addEventListener('blur', resetInput)
  const cw = $('world')
  cw.addEventListener('pointerdown', down)
  cw.addEventListener('pointermove', motion)
  cw.addEventListener('pointerup', up)
  cw.addEventListener('pointercancel', up)
  document.addEventListener('visibilitychange', () => {
    previous = performance.now()
    if (game.construction != null) game.firstBuildFrame = true
    if (document.hidden) {
      save()
      resetInput()
      S.quiet()
    } else if (opt.audio && !game.title) S.init()
  })
  requestAnimationFrame(frame)
}
boot().catch((e) => {
  console.error(e)
  $('loading').textContent =
    l('Skyward needs a current browser with WebGL 2. ', '请使用支持 WebGL 2 的新版浏览器。') +
    e.message
})
