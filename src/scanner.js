import { readerFault, readerPad } from './scanMotion.js'
import { group, soft, box, glow, pi, label, words } from './shapes.js'
import { finalCall } from './state.js'
// Match the light to the live scan. Admission to the apron and arrival at the cabin
// remain separate events. A closed lane must never display an acceptance tick.
export function readers(staticSet, root, s, zh = false) {
  const displays = ['closed', 'ready', 'reading', 'accepted'].map(() => group(root))
  const urgent = group(root)
  const colors = [0xff6142, 0x62cfff, 0xffbd32, 0x19efaf]
  const faces = [],
    pulses = []
  for (const x of [1.79, 2.77]) {
    soft(staticSet, 0x152c44, x, 0.495, -3.45, 0.212, 0.991, 0.695, 0.044)
    soft(staticSet, 0x91a3ae, x, 0.11, -3.45, 0.224, 0.156, 0.686, 0.032)
    soft(staticSet, 0x83989e, x, 0.986, -3.46, 0.218, 0.052, 0.65, 0.037)
    const center = x < 2 ? readerPad.x : x
    soft(staticSet, 0x142c41, center, readerPad.y - 0.013, readerPad.z, 0.222, 0.024, 0.203, 0.011)
    box(staticSet, 0x376780, center, readerPad.y - 0.001, readerPad.z, 0.183, 0.002, 0.155)
    for (const d of [-1, 1]) {
      box(
        staticSet,
        0xd9f9ff,
        center + d * 0.078,
        readerPad.y,
        0.014 + readerPad.z,
        0.008,
        0.001,
        0.097,
        'lit',
      )
      box(
        staticSet,
        0xd9f9ff,
        center,
        readerPad.y,
        readerPad.z + d * 0.058,
        0.109,
        0.001,
        0.006,
        'lit',
      )
    }
    const screen = group(staticSet, x, 1.18, -3.719)
    screen.rotation.x = -0.339
    soft(screen, 0x0e2234, 0, 0, 0, 0.215, 0.267, 0.066, 0.026)
    for (const [i, parent] of displays.entries()) {
      const face = group(parent, x, 1.18, -3.719)
      face.rotation.x = screen.rotation.x
      const color = colors[i]
      const stroke = (u, v, w, rot = 0) => {
        const line = box(face, color, u, v, 0.042, w, 0.016, 0.009, 'lit')
        line.rotation.z = rot
        return line
      }
      box(parent, color, x, 0.939, -3.094, 0.176, 0.038, 0.021, 'lit')
      // The desk sees the back of the display, including the same
      // status as the traveler. The side trim frames the optical window.
      box(parent, color, x, 1.184, -3.785, 0.165, 0.059, 0.032, 'lit')
      box(parent, color, center, 0.997, -3.379, 0.215, 0.013, 0.018, 'lit')
      box(
        parent,
        color,
        center + (x < 2 ? 1 : -1) * 0.109,
        1.01,
        readerPad.z,
        0.007,
        0.028,
        0.203,
        'lit',
      )
      if (i === 0) {
        stroke(0, 0, 0.143, pi / 4)
        stroke(0, 0, 0.143, -pi / 4)
      }
      if (i === 1) {
        stroke(-0.026, 0.022, 0.092, 0.81)
        stroke(0.026, 0.022, 0.092, -0.81)
        stroke(0, -0.022, 0.127, pi / 2)
      }
      if (i === 2) {
        for (let k = -2; k <= 2; k++)
          box(face, 0xffffff, 0.024 * k, 0, 0.04, k % 2 ? 0.008 : 0.013, 0.098, 0.005, 'lit')
        faces.push(stroke(0, 0, 0.157))
      }
      if (i === 3) {
        stroke(-0.034, -0.018, 0.067, -0.81)
        stroke(0.026, 0.004, 0.134, 0.89)
        pulses.push(glow(parent, x, 1.21, -3.63, 0.39, '#36efa6'))
      }
    }
  }
  for (const d of [-1, 1]) {
    box(urgent, 0xff9526, 2.28 + 0.89 * d, 1.53, -6.645, 0.036, 2.97, 0.036, 'lit')
    glow(urgent, 2.28 + 0.89 * d, 2.94, -6.58, 0.79, '#ffa328')
  }
  const reason = {
    jam: ['Retry pass', '请重扫'],
    pickup: ['Check exit', '核对出口'],
    link: ['New gate', '转机变更'],
    group: ['Wait for group', '等候叫组'],
    bags: ['Check bag', '检查行李'],
    aisle: ['Aisle hold', '通道受阻'],
    seat: ['Seat conflict', '座位冲突'],
    crew: ['Crew hold', '客舱暂停'],
    fault: ['Out of order', '设备故障'],
  }
  const indicators = new Map()
  const warning = group(root, 2.77, 1.492, -3.696)
  soft(warning, 0x912e27, 0, 0, 0, 0.823, 0.227, 0.053, 0.018)
  box(warning, 0x163449, 0, -0.156, 0, 0.041, 0.111, 0.035)
  function issue(key) {
    warning.visible = !!reason[key]
    if (!warning.visible) return
    if (!indicators.has(key)) {
      const row = group(warning)
      for (const d of [-1, 1]) {
        label(
          row,
          0,
          0,
          d * 0.031,
          0.791,
          0.199,
          words(reason[key][+zh], 0.632, '#fff9e6', null),
          256,
        ).rotation.y = d < 0 ? pi : 0
      }
      indicators.set(key, row)
    }
    for (const [k, sign] of indicators) sign.visible = k === key
  }
  return (t) => {
    let state = 0
    const fault = readerFault(s)
    issue(fault)
    if (s.stage === 'boarding' && !fault) {
      const all = s.groups && !s.f.international ? s.ps.concat(s.groups.people) : s.ps
      state = all.some((p) => p.state === 'scan')
        ? 2
        : all.some((p) => p.scannedAt != null && s.elapsed - p.scannedAt < 0.94)
          ? 3
          : 1
    }
    displays.forEach((obj, i) => (obj.visible = state === i))
    if (state === 2) for (const line of faces) line.position.y = 0.052 * Math.sin(s.elapsed * 10)
    if (state === 3)
      for (const light of pulses) light.scale.setScalar(0.34 + 0.067 * Math.cos(t * 9))
    urgent.visible = finalCall(s)
  }
}
