import { groupGlass } from './scanMotion.js'
import { surgeHeld } from './surge.js'
import {
  box,
  soft,
  label,
  words,
  rod,
  shade,
  group,
  pi,
  mat,
  ball,
  random,
  glow,
} from './shapes.js'
import {
  arrivalWindow,
  headlineTeam,
  needsDecision,
  laneSignal,
  laneX,
  teamSize,
  teamOffset,
  queueAtReader,
  routeColors,
  scanX,
} from './internationalMotion.js'

const navy = 0x102e49,
  gold = 0xfdb94e,
  warm = 0xffecbb
const silver = 0x98a9af,
  oak = 0xb57242

// The international transfers passage opens onto the tail of lane C.
// The header and fixed sill leave the full corridor clear at head height.
function transferPortal(g, root, zh) {
  const x = laneX(2)
  const halves = []
  const width = 1.12
  for (const side of [-1, 1]) {
    const end = side === 1 ? 12 : 4.39
    const edge = x + side * width
    box(g, 0xd8cebc, (end + edge) / 2, 2.71, 16.64, Math.abs(end - edge), 5.42, 0.15)
    box(g, navy, edge, 1.33, 16.452, 0.129, 2.66, 0.328)
    box(g, warm, edge - 0.034 * side, 1.25, 16.281, 0.034, 2.5, 0.025, 'lit')
    const slide = group(root, x + (side * width) / 2, 0, 16.323)
    box(slide, 0x486879, 0, 1.26, 0, width, 2.52, 0.061)
    box(slide, 0x31596d, 0, 1.73, -0.035, width - 0.13, 1.37, 0.024)
    box(slide, silver, 0, 0.57, -0.046, width, 0.923, 0.044)
    box(slide, navy, 0, 1.13, -0.079, width, 0.142, 0.025)
    box(slide, navy, -0.524 * side, 1.25, -0.058, 0.069, 2.5, 0.061)
    for (const d of [-1, 1])
      box(
        slide,
        gold,
        0.084 * side,
        1.132 + d * 0.039,
        -0.098,
        0.116,
        0.023,
        0.023,
        'lit',
      ).rotation.z = -side * d * 0.72
    halves.push({ slide, side })
  }
  box(g, 0xd8cebc, x, 3.95, 16.64, 2.246, 2.93, 0.15)
  soft(g, navy, x, 2.747, 16.289, 2.73, 0.56, 0.219, 0.05)
  label(
    g,
    x,
    2.75,
    16.171,
    2.57,
    0.494,
    words(zh ? '转机旅客' : 'Transfers', 0.71, '#fff7db', null),
    384,
  ).rotation.y = pi
  const strip = box(root, 0x53d7ff, x, 2.466, 16.269, 2.095, 0.065, 0.169, 'lit')
  return (g, at) => {
    const age = g?.rush?.late ? at - g.rush.late.at : -1
    const slide = Math.min(1, Math.max(0, Math.min(age, arrivalWindow - age) * 2.45))
    const offset = slide * slide * (3 - 2 * slide)
    for (const half of halves) half.slide.position.x = x + half.side * (width / 2 + offset * width)
    strip.material = mat(offset > 0 ? 0x2eefa5 : 0x69cbff, 'lit')
  }
}

function incidentBoard(root, center, zh) {
  const board = label(root, center, 3.67, 5.499, 7.08, 0.787, () => {}, 1024)
  board.rotation.y = pi
  const key = (en, cn) => (zh ? cn : en)
  let previous = ''
  return (g, signal, at, closed) => {
    const c = signal[2]
    const arrivals = c === 'arrivals'
    // The header can carry one concise live message. The smaller beacons
    // below stay active for every other lane awaiting help.
    const team = headlineTeam(g, signal)
    board.visible = !closed && team != null
    if (!board.visible) return
    const help = needsDecision(g, signal[team])
    const color = !help ? '#186960' : team === 2 ? '#1369ad' : team === 1 ? '#b05806' : '#be2d24'
    let message
    if (arrivals) message = key('8 connections arriving', '8 位转机旅客到达')
    else if (team === 3) {
      const count = queueAtReader(g, 3, at)
      const label =
        g.fault.choice === 'borrow'
          ? key('Sharing E', '与 E 共用扫码器')
          : g.fault.choice === 'mina'
            ? key('Mina on duty', '米娜取备用机')
            : g.fault.choice === 'tech'
              ? key('Repairing', '维修中')
              : key('Reader down', '扫码器故障')
      message = label + key('   ·   ' + count + ' in line', '   ·   ' + count + ' 人排队')
    } else if (team === 1) {
      message = help
        ? key('Family seating   ·   Row 7', '家庭座位   ·   第 7 排')
        : key('Updating row 7', '第 7 排座位调整中')
    } else if (c === 'maps')
      message = help
        ? key('Transfer gate change', '转机登机口变更')
        : key('Updating connections', '转机安排更新中')
    else
      message = help
        ? key('Tight connection', '转机时间紧迫')
        : key('Assisting connections', '协助转机旅客')
    const next = color + message
    if (previous === next) return
    previous = next
    const tex = board.material.map
    const { width: w, height: h } = tex.image
    const ctx = tex.image.getContext('2d')
    ctx.fillStyle = '#09253b'
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = color
    ctx.fillRect(0, 0, w * 0.18, h)
    ctx.fillStyle = '#fff5dc'
    ctx.font = '900 ' + h * 0.74 + 'px DM,sans-serif'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('ABCDE'[team] + (help ? ' !' : ''), w * 0.09, h * 0.525)
    ctx.font = '800 ' + h * 0.555 + 'px DM,sans-serif'
    ctx.fillText(message, w * 0.59, h * 0.515, w * 0.79)
    tex.needsUpdate = true
  }
}

// B1's eastern seating bank opens through the rear wall into a boarding
// gallery. Its exterior footprint already exists next to the staff room.
// Keep the corridor to A1 and the direct lane open for the ten desk cases.
export function internationalHall(g, root, s, zh, block) {
  const center = 8.2
  box(g, 0xd3bb99, center, -0.048, 13.32, 7.61, 0.09, 6.65)
  box(g, 0xc38551, center, 5.49, 13.32, 7.61, 0.2, 6.65)
  const portal = transferPortal(g, root, zh)
  if (s.f.gate !== 'B1') box(g, 0xead7b6, 4.41, 1.64, 13.32, 0.14, 3.28, 6.65)
  box(g, 0xead7b6, 4.41, 4.34, 13.32, 0.14, 2.18, 6.65)
  for (let z = 10; z < 16.73; z += 2.19) {
    box(g, oak, center, 5.31, z, 7.63, 0.18, 0.22)
    box(g, warm, center, 5.208, z, 7.63, 0.024, 0.109, 'lit')
  }
  // No sill across this entrance. All five groups can join from the lounge.
  box(g, navy, 11.95, 5.28, 13.32, 0.26, 0.24, 6.65)
  for (let i = 0; i < 34; i++) {
    if (Math.abs(4.59 + i * 0.218 - laneX(2)) < 1.163) continue
    box(g, i % 2 ? oak : 0x79422a, 4.59 + i * 0.218, 2.68, 16.49, 0.186, 5.36, 0.114)
  }
  for (let z of [5.6, 9.92]) {
    box(g, navy, center, 4.36, z, 7.44, 0.2, 0.227)
    box(g, warm, center, 4.248, z, 7.39, 0.034, 0.13, 'lit')
    for (const x of [4.64, 11.78]) rod(g, navy, x, 4.9, z, 0.034, 1.18)
  }
  const header = group(g, center, 3.67, 5.6)
  soft(header, gold, 0, 0, 0, 7.37, 0.888, 0.154, 0.046)
  soft(header, navy, 0, 0, 0, 7.292, 0.814, 0.164, 0.037)
  for (const sign of [-1, 1]) {
    label(
      header,
      0,
      0,
      0.085 * sign,
      7.06,
      0.78,
      words(
        !s.f.international
          ? zh
            ? 'B1    /    云峰候机厅    ↑'
            : 'B1    /    Summit Hall    ↑'
          : zh
            ? 'B1    /    国际航班    ·    团队登机'
            : 'B1    /    International    ·    Groups',
        0.59,
        '#ffdf96',
        null,
      ),
      1024,
    ).rotation.y = sign < 0 ? pi : 0
  }
  for (const x of [-3.2, 3.2]) rod(header, navy, x, 0.57, 0, 0.021, 0.27)
  // When visiting from a regional shift, the same passage remains open.
  // No duplicate manager, gate reader or transfer queue is spawned.
  if (!s.f.international) return null
  const updateBoard = incidentBoard(root, center, zh)
  const beacons = []
  const screenLights = [],
    tracks = []
  for (let i = 0; i < 5; i++) {
    const x = laneX(i)
    const ink = routeColors[i]
    // Distinct letter and color paired with the group dispatch screen.
    for (const sign of [-1, 1]) {
      box(g, ink, x + sign * 0.548, 0.014, 9.652, 0.051, 0.009, 13.467)
    }
    for (const side of [-1, 1]) {
      const panel = group(g, x, 2.556, 5.6)
      if (side === -1) panel.rotation.y = pi
      if (side === 1) {
        rod(panel, navy, 0, 0.515, 0, 0.017, 0.433)
        soft(panel, gold, 0, 0, 0, 0.886, 0.708, 0.128, 0.048)
        soft(panel, ink, 0, 0, 0, 0.833, 0.657, 0.141, 0.034)
      }
      label(panel, 0, 0, 0.076, 0.813, 0.633, words('ABCDE'[i], 0.822, '#ffffff', null), 128)
    }
    box(g, navy, x, 2.102, 5.6, 0.842, 0.086, 0.071)
    tracks.push(box(root, 0x31ffe1, x, 2.102, 5.6, 0.804, 0.052, 0.078, 'lit'))
    const beacon = group(root, x - 0.425, 2.852, 5.463)
    const warning = soft(beacon, 0xd22c29, 0, 0, 0, 0.398, 0.398, 0.083, 0.039, 'lit')
    warning.rotation.z = pi / 4
    box(beacon, 0xfff9dc, 0, 0.044, -0.049, 0.056, 0.185, 0.018, 'lit')
    box(beacon, 0xfff9dc, 0, -0.104, -0.049, 0.056, 0.054, 0.018, 'lit')
    const led = box(root, 0xff6336, x - 0.632, 0.599, 2.501, 0.2, 0.425, 0.019, 'lit')
    beacons.push({ beacon, warning, led })
    const at = x - 0.632
    soft(g, navy, at, 0.503, 2.637, 0.264, 1.0, 0.211, 0.048)
    box(g, ink, at, 0.583, 2.526, 0.244, 0.625, 0.022)
    soft(g, silver, at, 1.023, 2.637, 0.279, 0.099, 0.235, 0.024)
    box(g, navy, at, 1.085, 2.637, 0.204, 0.037, 0.146).rotation.x = -0.08
    shade(g, at, 2.64, 0.69, 0.49)
    block(at, 2.64, 0.32, 0.36)
    screenLights.push(box(root, warm, at, 0.935, 2.637, 0.278, 0.06, 0.229, 'lit'))
  }
  block(scanX, -3.45, 1.37, 0.782)
  for (const side of [-1, 1]) {
    const x = scanX + side * 0.524
    screenLights.push(box(root, warm, x, 0.655, -3.45, 0.272, 0.057, 0.73, 'lit'))
    soft(g, navy, x, 0.331, -3.45, 0.259, 0.652, 0.716, 0.045)
    soft(g, silver, x, 0.692, -3.45, 0.273, 0.057, 0.718, 0.024)
    if (side < 0) {
      const { x: cx, z } = groupGlass
      // A tall optical strip accommodates children and adults. The rear
      // lens faces the agent while the front faces the passenger.
      soft(g, navy, cx, 0.962, z - 0.061, 0.243, 0.558, 0.116, 0.026)
      box(g, 0x22517a, cx, 0.957, z - 0.006, 0.224, 0.449, 0.012)
      for (const sign of [-1, 1]) {
        box(g, 0xa7ffff, cx + 0.103 * sign, 0.949, z + 0.002, 0.008, 0.349, 0.004, 'lit')
        box(g, 0xa7ffff, cx, 0.949 + 0.184 * sign, z + 0.002, 0.147, 0.009, 0.004, 'lit')
      }
      continue
    }
    soft(g, navy, x, 0.933, -3.45, 0.249, 0.453, 0.604, 0.045)
    soft(g, navy, x, 1.145, -3.41, 0.218, 0.265, 0.126, 0.023).rotation.x = -0.437
  }
  // Keep the status readable without color, including when the cabin
  // closes new admissions while cleared travelers continue to the bridge.
  const glyphs = ['×', '↑', '▥', '✓', '–'].map((glyph, i) => {
    const front = label(
      root,
      scanX + 0.524,
      1.141,
      -3.331,
      0.189,
      0.223,
      words(glyph, 0.748, '#fff9ed', ['#ac2821', '#165f88', '#95610c', '#006656', '#324559'][i]),
      96,
    )
    front.rotation.x = -0.437
    return front
  })
  // Share five animated-state materials, rather than changing any of the
  // static terminal's cached materials on each beat of the queue.
  const colors = [0xff704f, 0x66dcff, 0xffbd3b, 0x34ffad, 0x8d97a5]
  const lights = colors.map((color) => mat(color, 'lit'))
  const status = box(
    root,
    warm,
    groupGlass.x,
    1.212,
    groupGlass.z - 0.052,
    0.266,
    0.043,
    0.147,
    'lit',
  )
  const laser = box(
    root,
    warm,
    groupGlass.x,
    0.944,
    groupGlass.z + 0.004,
    0.201,
    0.013,
    0.006,
    'lit',
  )
  return () => {
    const g = s.groups
    let scanner = 4
    const closed = !g || s.result || s.stage === 'closed'
    const at = closed ? (s.closed ?? s.elapsed) : s.elapsed
    portal(g, at)
    const alerts = beacons.map((_, i) => (closed ? null : laneSignal(g, i, at)))
    updateBoard(g, alerts, at, closed)
    for (let i = 0; i < 5; i++) {
      const team = g?.teams[i]
      const newest = team?.released ? g.people[teamOffset(team) + team.released - 1] : null
      const cabin = s.f.international && surgeHeld(s, i)
      const fault = cabin || alerts[i] === 'reader'
      const alert = cabin || (alerts[i] && alerts[i] !== 'sharing')
      const { beacon, warning, led } = beacons[i]
      beacon.visible = cabin ? !s.surge.current.choice : needsDecision(g, alerts[i])
      led.visible = !!alert
      if (alert) {
        const pulse = Math.sin(at * 5.36 + i)
        beacon.position.y = 2.868 + 0.054 * pulse
        beacon.scale.setScalar(1 + 0.081 * pulse)
        led.scale.y = 0.31 + 0.109 * pulse
        led.material = warning.material = mat(
          fault ? 0xd93627 : i === 2 ? 0x148be0 : 0xe97b09,
          'lit',
        )
      }
      const waiting = !i && !g?.support
      const color =
        closed || team?.completedAt
          ? 4
          : fault
            ? 0
            : alert || !team?.manager || waiting
              ? 2
              : newest && s.elapsed - newest.startedAt < 1.06
                ? 3
                : 1
      screenLights[i].material = lights[color]
      const fraction = (team?.released || 0) / teamSize(team)
      const held = !closed && fault
      const width = held ? 1 : fraction
      tracks[i].visible = width > 0
      tracks[i].material = lights[held ? 0 : alerts[i] === 'sharing' ? 2 : 3]
      tracks[i].scale.x = 0.804 * width
      tracks[i].position.x = laneX(i) + 0.402 * (1 - width)
    }
    if (!closed && s.stage === 'boarding') {
      scanner = surgeHeld(s, -1)
        ? 0
        : g.people.some((p) => p.scannedAt != null && s.elapsed - p.scannedAt < 0.45)
          ? 3
          : g.people.some((p) => p.state === 'scan')
            ? 2
            : 1
    }
    screenLights[5].material =
      screenLights[6].material =
      status.material =
      laser.material =
        lights[scanner]
    glyphs.forEach((glyph, i) => {
      glyph.visible = i === scanner
    })
    laser.visible = scanner === 2
    if (laser.visible) laser.position.y = 0.948 + Math.sin(s.elapsed * 10) * 0.141
  }
}

// The lounge is an extension behind the gate, independent of whether B2
// exists along the main concourse. Clearance is measured at the player's
// center. These same six positions generate the double-sided seat banks.
const banks = [15, 21].flatMap((z) => [18, 24, 30].map((x) => [x, z]))
// The staff room follows the assigned gate. For B2 only it occupies
// the inner part of the north wall, with the two side banks pulled clear.
const staffBanks = [[16.85, 15], [31.15, 15], ...banks.slice(3)]
// Storefront, counter and host all share the same lateral axis. The shop
// layer and browsing paths use these B1-local coordinates too.
export const arcade = [
  {
    id: 'altitude',
    name: ['Altitude', '云端箱包'],
    keeper: ['Leo', '里奥'],
    z: 12.97,
  },
  {
    id: 'cacao',
    name: ['Cacao 18', '可可 18'],
    keeper: ['Rosa', '罗莎'],
    z: 18.9,
  },
  {
    id: 'nore',
    name: ['Noré Duty Free', '诺瑞免税店'],
    keeper: ['Aya', '绫'],
    z: 24.83,
  },
]
const perimeter = [
  // Two recessed charging bars and a pair of vending machines.
  [16.5, 27.05, 6.7, 1.35],
  [31.5, 27.05, 6.7, 1.35],
  [24, 27.19, 6.9, 1.04],
]

export function internationalFloor(x, z, staff = false) {
  if (z <= 9.02 || x <= 4.81) return false
  if (x < 11.57) return z <= (x < 10.1 ? 16.04 : 16.16)
  if (z < 10.39 || z > 27.42 || x > 38.57) return false
  if (x > 35.21) return arcade.some((shop) => Math.abs(z - shop.z) < 1.71)
  // The western return hides the incoming transfer corridor.
  if (x < 12 && z > 16.18) return false
  if (staff && Math.abs(x - 24) < 4.79 && z < 16.91) return false
  for (const [cx, cz] of staff ? staffBanks : banks)
    if (Math.abs(x - cx) < 2.15 && Math.abs(z - cz) < 1) return false
  for (const [cx, cz, w, d] of perimeter)
    if (Math.abs(x - cx) < w / 2 + 0.25 && Math.abs(z - cz) < d / 2 + 0.25) return false
  return true
}

// Bake sunlight, mullion shadows and aisle inlays into one quiet floor
// texture so the crowd can keep animating at full speed on touch screens.
function loungeTiles(phase, seats) {
  return (c, w, h) => {
    const r = random(721)
    c.scale(w / 24, h / 18)
    c.fillStyle = '#a68e76'
    c.fillRect(0, 0, 24, 18)
    for (let i = 0; i < 24; i++)
      for (let j = 0; j < 18; j++) {
        const n = 0.96 + r() * 0.04
        c.fillStyle = 'rgb(' + [233 * n, 213 * n, 184 * n] + ')'
        c.fillRect(i + 0.006, j + 0.006, 0.986, 0.986)
      }
    const light = c.createLinearGradient(0, 0, 23, 8)
    light.addColorStop(0, '#8b54412c')
    light.addColorStop(0.35, '#ffeaae20')
    light.addColorStop(1, '#ffffe494')
    c.fillStyle = light
    c.fillRect(0, 0, 24, 18)
    for (const [x, z] of seats) {
      c.fillStyle = '#b99c79'
      c.beginPath()
      c.roundRect(x - 14.25, z - 11.17, 4.5, 2.34, 0.39)
      c.fill()
      c.fillStyle = '#607c7d'
      c.beginPath()
      c.roundRect(x - 14.17, z - 11.09, 4.34, 2.18, 0.32)
      c.fill()
    }
    for (const d of [-1, 1]) {
      c.fillStyle = '#196864'
      c.fillRect(0, 2.45 + d * 0.91, 21, 0.065)
      c.fillStyle = '#b88034'
      c.fillRect(0, 2.45 + d * 0.82, 21, 0.03)
    }
    for (const x of [1, 4, 10, 16, 20]) {
      c.strokeStyle = '#135a60'
      c.lineWidth = 0.081
      for (const a of [0, 0.25]) {
        c.beginPath()
        c.moveTo(x + a, 2.24)
        c.lineTo(x + a - 0.17, 2.48)
        c.lineTo(x + a, 2.72)
        c.stroke()
      }
    }
    c.save()
    c.transform(1, 0, -0.37, 1, 0, 0)
    if (phase !== 3) {
      for (const z of [0.4, 6.32, 12.35]) {
        const window = c.createLinearGradient(0, z, 0, z + 3.68)
        window.addColorStop(0, '#ffefbe15')
        window.addColorStop(0.24, '#fffde960')
        window.addColorStop(1, '#fff7dc7d')
        c.fillStyle = window
        for (let x = 0; x < 36; x += 3)
          for (let a = 0; a < 2; a++) c.fillRect(x + 0.12, z + a * 1.86, 2.81, 1.74)
      }
    }
    c.restore()
    if (phase === 3) {
      c.fillStyle = '#2e41604d'
      c.fillRect(0, 0, 24, 18)
    }
  }
}

function seatBank(g, x, z, premium = false) {
  const bank = group(g, x, 0, z)
  const leather = premium ? 0x063252 : z === 15 ? 0x107976 : 0x23556a
  box(bank, navy, 0, 0.259, 0, 3.63, 0.178, 1.06)
  box(bank, oak, 0, 0.674, 0, 3.68, 0.862, 0.116)
  soft(bank, gold, 0, 1.097, 0, 3.69, 0.034, 0.134, 0.014)
  for (const u of [-1.45, 1.45]) {
    box(bank, navy, u, 0.132, 0, 0.134, 0.264, 1.13)
    box(bank, 0xab8858, u, 0.061, 0, 0.168, 0.093, 1.27)
  }
  for (const d of [-1, 1]) {
    const row = group(bank)
    row.rotation.y = d === 1 ? 0 : pi
    box(row, oak, 0, 0.311, 0.655, 3.68, 0.07, 0.107)
    box(row, warm, 0, 0.259, 0.645, 3.52, 0.026, 0.065, 'lit')
    for (let i = 0; i < 4; i++) {
      const u = (i - 1.5) * 0.916
      soft(row, leather, u, 0.432, 0.409, 0.866, 0.188, 0.65, 0.08)
      soft(row, leather, u, 0.782, 0.137, 0.873, 0.642, 0.178, 0.079).rotation.x = -0.11
      soft(
        row,
        premium ? 0x09b5af : z === 15 ? 0x25928a : 0x416f80,
        u,
        1.005,
        0.202,
        0.74,
        0.165,
        0.099,
        0.047,
      )
    }
    for (let i = -2; i <= 2; i++) {
      const at = i * 0.916
      box(row, navy, at, 0.515, 0.288, 0.056, 0.373, 0.296)
      soft(row, 0xd48d50, at, 0.686, 0.392, 0.103, 0.074, 0.515, 0.033)
      if (i === 0) {
        soft(row, navy, 0, 0.356, 0.705, 0.227, 0.085, 0.065, 0.017)
        for (const u of [-0.049, 0.049])
          box(row, 0x8debe6, u, 0.358, 0.74, 0.053, 0.014, 0.012, 'lit')
      }
    }
  }
  shade(bank, 0, 0, 5.15, 2.76, 0.6)
}

function roof(g, night, seats) {
  // A timber vault spans the clear circulation space. Open strips of
  // clerestory glass and repeated downlights follow each bay.
  for (let n = 0; n < 3; n++) {
    const center = 12.97 + n * 5.93
    for (const d of [-1, 1]) {
      const beam = group(g, 23.9, 6.44, center + d * 1.98)
      beam.rotation.x = d * 0.24
      box(beam, 0x935537, 0, 0, 0, 24, 0.245, 2.09)
      for (let i = -5; i <= 5; i++)
        box(beam, i % 2 ? 0xd59961 : 0xc8894b, 0, -0.144, i * 0.183, 23.94, 0.06, 0.159)
      box(beam, warm, 0, -0.202, d * -0.962, 24, 0.055, 0.097, 'lit')
      box(beam, navy, 0, -0.17, d * 0.99, 24, 0.16, 0.094)
      for (let j = 1; j < 9; j++)
        rod(beam, 0xfff4c7, j * 2.8 - 14, -0.19, 0, 0.122, 0.054, 0.122, 'lit')
    }
    box(g, night ? 0x344776 : 0xcbe5fd, 23.9, 6.79, center, 24.06, 0.05, 2.05, 'lit')
    box(g, silver, 23.9, 6.66, center, 24, 0.109, 0.067)
    for (let j = 0; j <= 16; j++)
      box(g, silver, 11.94 + j * 1.49, 6.665, center, 0.079, 0.119, 2.07)
  }
  for (let x of [12, 15, 21, 27, 33, 35.8]) {
    box(g, navy, x, 6.017, 18.89, 0.163, 0.244, 17.82)
    box(g, gold, x, 5.87, 18.89, 0.082, 0.057, 17.82)
  }
  // Brass galleries, suspended warm opal lamps and maple reflectors.
  for (const [x, z] of seats) {
    for (const d of [-1, 1]) rod(g, navy, x + 1.19 * d, 5.1, z, 0.017, 2.5)
    soft(g, 0x894323, x, 3.933, z, 3.13, 0.15, 0.49, 0.062)
    soft(g, gold, x, 3.877, z, 3.21, 0.068, 0.522, 0.032)
    soft(g, 0xffefb6, x, 3.821, z, 3.02, 0.065, 0.415, 0.031, 'lit')
    for (const u of [-1.24, 0, 1.24]) {
      rod(g, gold, x + u, 3.734, z, 0.131, 0.16)
      ball(g, warm, x + u, 3.591, z, 0.187, 0.177, 0.187, 'lit')
      glow(g, x + u, 3.58, z, 0.85, '#ffcf69')
    }
  }
}

function windowWall(g, x, z, yaw, w, n) {
  const wall = group(g, x, 0, z)
  wall.rotation.y = yaw
  box(wall, navy, 0, 0.153, 0, w, 0.306, 0.184)
  box(wall, oak, 0, 0.328, 0, w, 0.059, 0.253)
  for (const y of [0.99, 3.09, 5.92]) box(wall, navy, 0, y, 0, w, 0.063, 0.118)
  for (let i = 0; i <= n; i++) {
    const at = (i / n - 0.5) * w
    box(wall, navy, at, 3.13, 0, 0.101, 6.26, 0.114)
    if (i % 3 === 0) {
      box(wall, oak, at, 3.001, 0, 0.188, 6, 0.171)
      box(wall, gold, at, 3.001, 0.097, 0.055, 5.89, 0.024)
    }
  }
}

function loungeSign(g, x, z, zh) {
  const sign = group(g, x, 3.366, z)
  sign.rotation.y = -pi / 2
  for (const d of [-1, 1]) rod(sign, navy, 1.64 * d, 1.34, 0, 0.024, 2.39)
  soft(sign, gold, 0, 0, 0, 4.82, 0.925, 0.169, 0.076)
  soft(sign, navy, 0, 0, 0, 4.749, 0.853, 0.18, 0.061)
  label(
    sign,
    0,
    0,
    0.096,
    4.55,
    0.787,
    words(zh ? '↑   云峰候机厅' : '↑    Summit Hall', 0.62, '#fff0b6', null),
    512,
  )
  label(
    sign,
    0,
    0,
    -0.096,
    4.55,
    0.787,
    words(zh ? '↑   B1    团队登机' : '↑    B1   Boarding', 0.61, '#fff0b6', null),
    512,
  ).rotation.y = pi
}

// Original travel prints are also landmarks for the three long aisles.
function travelPrint(city, zh) {
  const cities = [
    ['Singapore', '新加坡', '#074f76', '#f69c77'],
    ['Seoul', '首尔', '#5f3275', '#f6aaa2'],
    ['Bergen', '卑尔根', '#047889', '#f4d99b'],
  ]
  const [en, cn, sky, dusk] = cities[city]
  return (c, w, h) => {
    c.scale(w / 960, h / 420)
    const grad = c.createLinearGradient(0, 0, 0, 350)
    grad.addColorStop(0, sky)
    grad.addColorStop(1, dusk)
    c.fillStyle = grad
    c.fillRect(0, 0, 960, 420)
    const ink = '#183451',
      gold = '#ffe5b1',
      rng = random(2801 + city)
    function circle(color, x, y, r) {
      c.fillStyle = color
      c.beginPath()
      c.arc(x, y, r, 0, 2 * pi)
      c.fill()
    }
    function rect(color, x, y, w, h) {
      c.fillStyle = color
      c.fillRect(x, y, w, h)
    }
    function path(color, ...points) {
      c.fillStyle = color
      c.beginPath()
      for (let k = 0; k < points.length; k += 2) c.lineTo(points[k], points[k + 1])
      c.fill()
    }
    circle(gold, 649, 195, 102)
    if (city === 0) {
      for (let j = 0; j < 34; j++) {
        const x = j * 30,
          top = 157 + Math.abs(290 - x) * 0.29 + rng() * 105
        rect(j % 2 ? '#34527b' : '#294867', x, top, 32, 356 - top)
        for (let y = top + 14; y < 342; y += 18) if (rng() < 0.53) rect('#efc38d', x + 6, y, 18, 6)
      }
      for (const x of [565, 686, 807]) {
        path(ink, x, 349, x + 20, 146, x + 68, 146, x + 88, 349)
        for (let y = 160; y < 338; y += 16) rect('#447492', x + 32, y, 32, 5)
      }
      path(ink, 511, 126, 781, 116, 935, 91, 877, 149, 575, 158)
      path(gold, 511, 126, 781, 115, 935, 91, 889, 108, 788, 124)
      rect(ink, 0, 332, 960, 25)
    } else {
      for (let i = 0; i < 3; i++) {
        const y = 181 + 66 * i
        path(
          ['#7e6b91', '#535e7e', ink][i],
          0,
          420,
          0,
          y + 43,
          147,
          y,
          330,
          y + 37,
          546,
          y - 7,
          625,
          y - 22,
          704,
          y - 1,
          904,
          y - 53,
          960,
          y - 43,
          960,
          420,
        )
      }
      if (city === 1) {
        rect(ink, 642, 47, 6, 150)
        path(ink, 634, 127, 656, 127, 660, 197, 630, 197)
        rect(ink, 612, 92, 66, 44)
        rect(gold, 612, 101, 66, 6)
        circle('#ff765d', 645, 47, 7)
        for (let i = 0; i < 60; i++) {
          const x = i * 16,
            y = 300 + rng() * 48
          rect('#345274', x, y, 14, 80)
          for (let j = 0; j < 4; j++) rect(gold, x + 4, y + 6 + j * 11, 5, 4)
        }
        for (let x = 0; x < 960; x += 8) {
          const y = 320 + Math.sin(x * 0.022) * 23 + rng() * 17
          circle('#ef7797', x, y, 28)
          circle('#ffc3c5', x, y - 10, 19)
        }
      } else {
        for (let j = -1; j < 12; j++) {
          const x = j * 91,
            y = 194 + rng() * 44,
            color = ['#cd5040', '#e79252', '#f9cc75', '#963e36'][Math.abs(j) % 4]
          path(color, x, 354, x, y + 42, x + 42, y, x + 84, y + 42, x + 84, 354)
          for (let k = 0; k < 3; k++)
            for (let a of [19, 52]) rect(gold, x + a, y + 54 + k * 30, 13, 17)
        }
      }
    }
    rect('#1e6175', 0, 349, 960, 71)
    for (let j = 0; j < 68; j++)
      rect(j % 3 ? dusk : gold, 416 + rng() * 400, 349 + rng() * 70, 9 + rng() * 54, 3)
    c.fillStyle = '#fff3d1'
    c.font = '600 79px Fraunces'
    c.fillText(zh ? cn : en, 49, 127, 443)
    rect(gold, 49, 155, 97, 7)
  }
}

function amenities(g, zh, board, fest, alpinePrint) {
  const wall = group(g, 23.9, 0, 27.76)
  wall.rotation.y = pi
  box(wall, 0x865032, 0, 3.04, 0, 23.88, 6.08, 0.197)
  for (let n = 0; n < 108; n++)
    box(wall, n % 2 ? 0xbf7f4f : 0xd69355, (n - 53.5) * 0.22, 3.09, 0.103, 0.194, 6.12, 0.095)
  for (const h of [0.3, 3.84, 5.94]) {
    box(wall, navy, 0, h, 0.157, 23.77, 0.16, 0.165)
    box(wall, warm, 0, h - 0.06, 0.245, 23.65, 0.036, 0.071, 'lit')
  }
  for (const d of [-1, 1]) {
    const niche = group(wall, d * 7.5, 0, 0)
    soft(niche, navy, 0, 2.12, 0.197, 6.32, 2.68, 0.131, 0.054)
    label(niche, 0, 2.252, 0.271, 5.99, 2.17, d > 0 ? travelPrint(2, zh) : alpinePrint, 640)
    soft(niche, 0x0a575c, 0, 0.46, 0.408, 6.29, 0.92, 0.626, 0.063)
    soft(niche, 0xf4c987, 0, 0.939, 0.477, 6.41, 0.101, 0.777, 0.044)
    box(niche, 0xffdfa0, 0, 0.872, 0.737, 6.2, 0.043, 0.036, 'lit')
    for (let n = -2; n <= 2; n++) {
      const x = n * 1.21
      box(niche, navy, x, 1.051, 0.44, 0.32, 0.131, 0.106)
      for (const u of [-0.068, 0.068])
        box(niche, warm, x + u, 1.063, 0.499, 0.066, 0.019, 0.034, 'lit')
      rod(niche, gold, x, 0.346, 1.102, 0.061, 0.692)
      rod(niche, navy, x, 0.042, 1.102, 0.236, 0.084)
      rod(niche, 0x257375, x, 0.701, 1.102, 0.243, 0.11)
    }
    soft(niche, navy, 0, 3.746, 0.354, 4.51, 0.544, 0.113, 0.049)
    label(
      niche,
      0,
      3.746,
      0.421,
      4.38,
      0.49,
      words(zh ? '充电工作区' : 'Charging bar', 0.64, '#ffdf96', null),
      384,
    )
    const unit = group(wall, d * 2.87, 0, 0)
    soft(unit, navy, 0, 1.126, 0.606, 0.989, 2.251, 0.777, 0.065)
    box(unit, d > 0 ? 0x057e75 : 0xb43130, 0, 1.164, 1.008, 0.89, 2.09, 0.042)
    box(unit, 0x102939, 0, 1.262, 1.037, 0.709, 1.037, 0.04)
    box(unit, 0x102939, 0, 0.414, 1.037, 0.676, 0.238, 0.04)
    for (let row = 0; row < 4; row++)
      for (let j = -1; j <= 1; j++) {
        const y = 0.902 + row * 0.235
        rod(unit, [0x88cbcf, 0xe25239, 0xe7b154][j + 1], 0.196 * j, y, 1.061, 0.061, 0.145)
        rod(unit, 0xfff7dd, 0.196 * j, y + 0.068, 1.061, 0.06, 0.022)
      }
    label(
      unit,
      0,
      1.965,
      1.04,
      0.737,
      0.244,
      words(zh ? '饮品' : 'Drinks', 0.68, '#fff8db', null),
      128,
    )
    if (fest)
      for (let i = -4; i <= 4; i++) {
        const z = 0.442,
          h = 4.29 + 0.126 * (i % 2)
        rod(niche, gold, i * 0.63, h + 0.56, z, 0.012, 1.07)
        ball(niche, i % 2 ? 0xc32430 : gold, i * 0.63, h, z, 0.116)
      }
  }
  // This second display shares the exact live canvas and status of the
  // main departures board, including final call and changes of language.
  soft(wall, gold, 0, 2.158, 0.308, 4.34, 2.25, 0.183, 0.091)
  soft(wall, navy, 0, 2.158, 0.313, 4.28, 2.193, 0.207, 0.078)
  const screen = board.clone()
  screen.position.set(0, 2.158, 0.423)
  screen.scale.setScalar(0.85)
  screen.userData.unique = false
  wall.add(screen)
  label(
    wall,
    0,
    4.825,
    0.167,
    7.65,
    1.05,
    words(zh ? '云峰候机厅' : 'Summit Hall', 0.83, '#fff7d4', null, 'Fraunces'),
    768,
  )
}

export function summitHall(
  g,
  zh,
  { board, alpinePrint, plant, fest, phase, nextBay, staff, club },
) {
  const seats = staff ? staffBanks : banks
  const floor = label(g, 23.91, 0, 18.9, 23.84, 17.81, loungeTiles(phase, seats), 1536)
  floor.rotation.x = -pi / 2
  floor.material.transparent = false
  box(g, 0xd3bb99, 11.78, -0.049, 22.17, 0.436, 0.09, 11.31)
  roof(g, phase === 3, seats)
  for (const shop of arcade) salesFloor(shop, zh, g)
  if (!nextBay) windowWall(g, 23.91, 10, 0, 23.82, 12)
  else {
    // B2 backs onto this wall once that bay has been added.
    if (staff) {
      for (const x of [15.77, 32.13]) box(g, 0xe8cfaa, x, 3.03, 10.079, 7.43, 6.06, 0.139)
      box(g, 0xe8cfaa, 24, 4.744, 10.079, 9.01, 2.632, 0.139)
      box(g, navy, 24, 3.435, 13.27, 9.11, 0.144, 6.784)
      box(g, warm, 24, 3.36, 16.608, 9.05, 0.04, 0.062, 'lit')
    } else box(g, 0xe8cfaa, 23.9, 3.03, 10.079, 23.75, 6.06, 0.139)
    for (let i = 0; i < 8; i++) {
      if (staff && i >= 2 && i <= 5) continue
      box(g, oak, 13.51 + i * 3, 3, 10.173, 0.17, 6, 0.107)
      box(g, warm, 13.51 + i * 3, 3.05, 10.237, 0.042, 4.88, 0.019, 'lit')
    }
    for (const x of staff ? [15.77, 32.13] : [18, 24, 30]) {
      soft(g, navy, x, 2.423, 10.18, 4.587, 2.133, 0.12, 0.063)
      label(
        g,
        x,
        2.423,
        10.247,
        4.33,
        1.89,
        x === 24 ? alpinePrint : travelPrint(x < 24 ? 0 : 1, zh),
        512,
      )
    }
  }
  amenities(g, zh, board, fest, alpinePrint)
  const west = group(g, 11.565, 0, 22.15)
  west.rotation.y = pi / 2
  box(west, 0xf1deb8, 0, 3.066, 0, 11.34, 6.132, 0.162)
  box(west, navy, 0, 0.199, 0.081, 11.34, 0.395, 0.109)
  for (const x of [-4.8, -2.9, 2.9, 4.8]) box(west, oak, x, 3.01, 0.117, 0.202, 6.02, 0.101)
  soft(west, gold, 0, 2.16, 0.104, 4.41, 2.37, 0.159, 0.075)
  label(
    west,
    0,
    2.16,
    0.194,
    4.29,
    2.25,
    words(zh ? 'B1    登机口   →' : 'B1    Gates   →', 0.292, '#ffeba2', '#102e49'),
    512,
  )
  box(g, oak, 11.95, 5.816, 13.2, 0.24, 0.892, 6.46)
  loungeSign(g, 12.22, 13.142, zh)
  for (const [x, z] of seats) seatBank(g, x, z, club && x === 30 && z === 21)
  if (club) {
    const sign = group(g, 30, 3.06, 21)
    for (const d of [-1, 1]) {
      rod(sign, gold, d * 1.56, 1.42, 0, 0.024, 2.86)
      const face = group(sign)
      if (d === -1) face.rotation.y = pi
      label(
        face,
        0,
        0.085,
        0.098,
        3.64,
        0.413,
        words('P A C I F I C A', 0.82, '#fff5ca', null),
        768,
      )
      label(
        face,
        0,
        -0.199,
        0.098,
        3.42,
        0.174,
        words(zh ? '云峰贵宾区' : 'S U M M I T    L O U N G E', 0.82, '#86ffff', null),
        512,
      )
    }
    soft(sign, gold, 0, 0, 0, 3.99, 0.927, 0.164, 0.065)
    soft(sign, 0x073653, 0, 0, 0, 3.927, 0.859, 0.186, 0.058)
    box(sign, 0x64fff5, 0, -0.438, 0, 3.72, 0.022, 0.196, 'lit')
    for (const d of [-1, 1]) {
      box(g, gold, 30, 0.026, 21 + d * 1.35, 4.8, 0.008, 0.036)
      box(g, gold, 30 + d * 2.4, 0.026, 21, 0.036, 0.008, 2.73)
    }
  }
  for (const z of [15.935, 21.865]) plant(g, 35.83, z, 1.42)
}

// The shops face west into the hall. In a storefront's frame +X is along
// the row, +Z is toward the viewer, and the till is 3.48 m inside.
const shops = {
  altitude: {
    body: 0x153a56,
    trim: 0x16848e,
    wall: 0xcde5df,
    paper: '#0f364e',
    accent: '#64dbdc',
    title: 'A L T I T U D E',
    line: ['TRAVEL GOODS', '旅行箱包'],
    goods: [0xe36835, 0x16848e, 0xefb432, 0x477dae],
  },
  cacao: {
    body: 0x87223b,
    trim: 0xc95b53,
    wall: 0xffd6ad,
    paper: '#801f39',
    accent: '#ffd080',
    title: 'Cacao 18',
    line: ['CHOCOLATERIE', '手工巧克力'],
    goods: [0xb21e3a, 0x15716a, 0xd77441, 0x5a2831],
  },
  nore: {
    body: 0x34233e,
    trim: 0xb67872,
    wall: 0xf2d4c9,
    paper: '#362442',
    accent: '#f9ae9e',
    title: 'N O R É',
    line: ['DUTY FREE   /   PARFUMS', '免税香水'],
    goods: [0xf28584, 0xe29b3f, 0x56ada8, 0xab77a3],
  },
}

function marque(id, zh, poster) {
  const b = shops[id]
  return (c, w, h) => {
    const bg = c.createLinearGradient(0, 0, w * 0.5, h * 2)
    bg.addColorStop(0, b.paper)
    bg.addColorStop(1, ['#145b72', '#b43d3d', '#674464'][arcade.findIndex((s) => s.id === id)])
    c.fillStyle = bg
    c.fillRect(0, 0, w, h)
    c.lineWidth = 0.008 * h
    c.strokeStyle = b.accent
    const unit = poster ? h * 0.236 : h * 0.48
    const x = poster ? w * 0.5 : w * 0.145
    const y = poster ? h * 0.244 : h * 0.5
    c.save()
    c.translate(x, y)
    c.lineWidth = unit * 0.053
    c.strokeStyle = b.accent
    if (id === 'altitude') {
      for (let n of [-1, 1]) {
        c.beginPath()
        c.moveTo(unit * (-0.58 + n * 0.19), unit * 0.44)
        c.lineTo(unit * n * 0.19, -unit * (n < 0 ? 0.22 : 0.49))
        c.lineTo(unit * (0.58 + n * 0.19), unit * 0.44)
        c.stroke()
      }
    } else if (id === 'cacao') {
      c.rotate(0.5)
      for (let r of [0.13, 0.33]) {
        c.beginPath()
        c.ellipse(0, 0, unit * r, unit * 0.56, 0, 0, 2 * pi)
        c.stroke()
      }
      c.rotate(-0.5)
    } else {
      for (let n = 0; n < 6; n++) {
        c.beginPath()
        c.ellipse(0, -unit * 0.24, unit * 0.127, unit * 0.32, 0, 0, 2 * pi)
        c.stroke()
        c.rotate(pi / 3)
      }
    }
    c.restore()
    const center = poster ? w * 0.5 : w * 0.56
    const dy = poster ? h * 0.28 : h * 0.47
    const titleY = poster ? h * 0.51 : h * 0.409
    c.fillStyle = '#fff6de'
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font =
      (id === 'altitude' ? '800 ' : '600 ') + dy + 'px ' + (id === 'altitude' ? 'DM' : 'Fraunces')
    c.fillText(b.title, center, titleY, poster ? w * 0.88 : w * 0.58)
    c.font = '700 ' + dy * 0.36 + 'px DM'
    c.fillStyle = b.accent
    c.fillText(b.line[+!!zh], center, titleY + dy * 0.75, w * 0.68)
    if (!poster) {
      for (const d of [-1, 1]) c.fillRect(w * (0.501 + d * 0.225), h * 0.75, w * 0.11, h * 0.015)
    }
  }
}

const ivory = 0xffefd5
function stock(parent, id, x, y, z, i, size = 1, hero = false) {
  const b = shops[id],
    item = group(parent, x, y, z),
    color = b.goods[i % 4]
  item.scale.setScalar(size)
  if (id === 'altitude') {
    // Spinner wheels, ribbed shells, badges and extendible grips.
    const h = i % 2 ? 0.53 : 0.61
    soft(item, color, 0, h * 0.5 + 0.06, 0, 0.41, h, 0.268, 0.047)
    for (let k = -2; k <= 2; k++)
      box(item, color, k * 0.063, 0.036 + h * 0.5, 0.134, 0.023, h * 0.71, 0.025)
    box(item, navy, 0, 0.06 + h * 0.5, 0, 0.419, h - 0.027, 0.017)
    box(item, ivory, 0, h - 0.005, 0.141, 0.117, 0.038, 0.01)
    for (const side of [-1, 1]) {
      box(item, navy, side * 0.135, 0.04, 0, 0.058, 0.08, 0.174)
      box(item, silver, side * 0.089, h + 0.156, 0, 0.017, 0.214, 0.017)
    }
    box(item, navy, 0, h + 0.263, 0, 0.211, 0.034, 0.039)
    if (hero) item.rotation.y = i % 2 ? -0.28 : 0.23
  } else if (id === 'cacao') {
    // Chocolate boxes with contrasting ribbons, and open samplers in the windows.
    box(item, color, 0, 0.106, 0, 0.386, 0.21, 0.261)
    box(item, hero ? 0x6b3729 : color, 0, 0.21, 0, 0.403, 0.051, 0.278)
    for (const u of [-1, 1]) box(item, gold, u * 0.129, 0.119, 0, 0.031, 0.24, 0.282)
    box(item, ivory, 0, 0.115, 0.133, 0.136, 0.076, 0.009)
    if (hero) {
      for (const a of [-1, 0, 1])
        for (const v of [-1, 1]) {
          const cx = a * 0.112,
            cz = v * 0.057
          ball(item, a === 1 ? ivory : 0x572822, cx, 0.27, cz, 0.05, 0.048, 0.05)
          ball(item, a === 0 ? gold : 0xae254a, cx, 0.311, cz, 0.016)
        }
      const lid = box(item, color, 0, 0.382, -0.182, 0.41, 0.32, 0.048)
      lid.rotation.x = -0.28
      box(item, gold, 0, 0.374, -0.153, 0.152, 0.098, 0.016).rotation.x = -0.28
    }
  } else {
    // Each perfume has a matching carton and gilded stopper.
    box(item, b.body, -0.106, 0.207, -0.062, 0.183, 0.414, 0.13)
    box(item, gold, -0.106, 0.276, 0.007, 0.106, 0.059, 0.012)
    const bottle = group(item, 0.072, 0, 0.035)
    if (i % 2) ball(bottle, color, 0, 0.145, 0, 0.137, 0.148, 0.104)
    else soft(bottle, color, 0, 0.149, 0, 0.224, 0.291, 0.153, 0.039)
    box(bottle, ivory, 0, 0.145, i % 2 ? 0.101 : 0.079, 0.123, 0.082, 0.011)
    box(bottle, b.body, 0, 0.145, i % 2 ? 0.109 : 0.087, 0.059, 0.012, 0.006)
    rod(bottle, gold, 0, 0.312, 0, 0.053, 0.067)
    rod(bottle, b.body, 0, 0.374, 0, 0.078, 0.067)
  }
}
function salesFloor(shop, zh, g) {
  const { id } = shop,
    b = shops[id]
  const room = group(g, 35.8, 0, shop.z)
  room.rotation.y = -pi / 2
  const wood = id === 'altitude' ? 0x946244 : id === 'cacao' ? 0xb6784f : 0x8b5f53
  const floor = id === 'altitude' ? 0xd4bc94 : id === 'cacao' ? 0xf2ccac : 0xffe4d6
  box(room, floor, 0, -0.047, -3.09, 5.927, 0.093, 6.18)
  for (let k = 0; k < 11; k++) box(room, wood, 0, 0, -0.57 * k, 5.925, 0.004, 0.011)
  box(room, b.body, 0, 3.346, -3.08, 5.927, 0.148, 6.16)
  box(room, b.wall, 0, 1.681, -6.112, 5.926, 3.362, 0.142)
  // A central identity panel behind the shopkeeper, flanked by lit cabinetry.
  label(room, 0, 1.78, -6.024, 2.529, 2.912, marque(id, zh, true), 384)
  for (const d of [-1, 1]) {
    box(room, b.body, d * 2.921, 1.673, -3.045, 0.077, 3.347, 6.088)
    for (const x of [1.21, 2.16]) {
      box(room, wood, x * d, 3.212, -3.071, 0.194, 0.146, 6.013)
      box(room, warm, x * d, 3.132, -3.071, 0.093, 0.033, 5.833, 'lit')
    }
    // Shop windows are recessed into the side piers, leaving a clear 4 m entry.
    const window = group(room, d * 2.429, 0, -0.544)
    box(window, b.body, 0, 1.517, -0.405, 0.955, 3.034, 0.075)
    for (let n = -3; n <= 3; n++) box(window, b.trim, n * 0.129, 1.517, -0.357, 0.096, 3, 0.037)
    box(window, b.body, 0, 0.284, 0, 0.936, 0.568, 0.89)
    box(window, gold, 0, 0.11, 0, 0.946, 0.044, 0.9)
    box(window, ivory, 0, 0.596, 0, 0.951, 0.063, 0.901)
    rod(window, gold, 0, 1.015, 0, 0.349, 0.769, 0.349, 'gold')
    rod(window, ivory, 0, 1.407, 0, 0.377, 0.061)
    stock(window, id, 0, 1.438, 0, d < 0 ? 0 : 1, id === 'altitude' ? 1.36 : 1.68, true)
    for (const k of [-1, 1]) {
      box(window, gold, k * 0.474, 1.449, 0.441, 0.047, 2.898, 0.056)
      box(window, warm, k * 0.442, 1.593, 0.46, 0.024, 2.227, 0.018, 'lit')
    }
    rod(window, ivory, 0, 2.751, 0, 0.28, 0.048, 0.28, 'lit')
    // Lit shelves run down the side walls and behind the counter.
    for (let side = 0; side < 2; side++) {
      const unit = group(room, d * (side ? 2.56 : 2.036), 0, side ? -2.673 : -5.756)
      if (side) unit.rotation.y = (-d * pi) / 2
      const w = side ? 2.981 : 1.532
      box(unit, b.wall, 0, 1.504, -0.211, w, 3.008, 0.109)
      box(unit, wood, 0, 0.302, 0, w, 0.604, 0.466)
      const n = id === 'altitude' ? 2 : 3,
        height = 2.139 / n
      for (let k = 0; k <= n; k++) {
        const y = 0.632 + k * height
        box(unit, wood, 0, y, 0, w, 0.055, 0.468)
        box(unit, gold, 0, y, 0.242, w, 0.029, 0.024)
        if (k > 0) box(unit, warm, 0, y - 0.041, 0.174, w - 0.02, 0.025, 0.073, 'lit')
        if (k === n) break
        const items = side ? 5 : 2
        for (let j = 0; j < items; j++) {
          const u = ((j - (items - 1) * 0.5) * w) / items
          stock(unit, id, u, y + 0.028, 0, j + 2 * k + (d > 0 ? 1 : 0), 1.04)
          if (id === 'cacao') stock(unit, id, u, y + 0.278, 0, j + 2 * k + 2, 0.91)
        }
      }
      for (let h of [-1, 1]) box(unit, gold, h * w * 0.5, 1.408, 0, 0.047, 2.816, 0.489)
    }
    rod(room, gold, d * 1.494, 2.812, -3.412, 0.018, 0.948)
    rod(room, b.trim, d * 1.494, 2.294, -3.412, 0.219, 0.221, 0.12)
    ball(room, warm, d * 1.494, 2.177, -3.412, 0.112, 0.097, 0.112, 'lit')
    glow(room, d * 1.494, 2.162, -3.412, 0.71, '#ffb660')
  }
  // Furniture, till and a sample of the actual merchandise on the counter.
  soft(room, b.body, 0, 0.465, -3.48, 4.066, 0.908, 0.723, 0.091)
  for (let i = -11; i <= 11; i++) box(room, b.trim, 0.167 * i, 0.453, -3.112, 0.107, 0.645, 0.043)
  box(room, gold, 0, 0.148, -3.098, 3.891, 0.049, 0.055)
  soft(room, ivory, 0, 0.944, -3.48, 4.166, 0.107, 0.804, 0.044)
  soft(room, navy, -1.02, 1.126, -3.476, 0.466, 0.268, 0.074, 0.025).rotation.x = 0.161
  box(room, gold, -1.02, 1.024, -3.476, 0.487, 0.045, 0.249)
  stock(room, id, 1.29, 0.998, -3.463, 2, id === 'altitude' ? 0.71 : 1.215, true)
  shade(room, 0, -3.412, 4.86, 1.913, 0.52, 0.021)
  // A row of projecting brass fascia signs and transom windows keeps the
  // original ribbon of daylight high above the open storefronts.
  box(room, b.body, 0, 3.375, 0, 5.93, 1.176, 0.396)
  for (const y of [2.807, 3.962]) {
    box(room, gold, 0, y, 0.105, 5.928, 0.073, 0.382)
    box(room, warm, 0, y - 0.052, 0.225, 5.893, 0.028, 0.061, 'lit')
  }
  label(room, 0, 3.385, 0.201, 5.835, 1.056, marque(id, zh, false), 768)
  box(room, navy, 0, 5.99, 0, 5.93, 0.126, 0.121)
  for (const x of [-2.91, -1, 1, 2.91]) box(room, navy, x, 4.978, 0, 0.082, 1.976, 0.119)
}
