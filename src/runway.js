// The settled PX departure film and optional runway spotting view share
// one strip, airframe and landscape. Neither writes to the simulation.
import * as T from 'three'
import { pacifica } from './jet.js'
import {
  box,
  group,
  mesh,
  rod,
  ball,
  glow,
  batch,
  label,
  words,
  shade,
  dispose,
  pi,
  random,
} from './shapes.js'
import { ease } from './apron.js'
import { remoteBay, standFrame } from './remoteStand.js'
import { towerTier } from './airportGrowth.js'

const white = 0xf3f4eb,
  blue = 0x123951,
  yellow = 0xe2ae55
function pavement(scene) {
  const g = group(scene)
  box(g, 0xcedcdd, -442, -0.37, 0, 2700, 0.56, 1900)
  box(g, 0x849199, -435, -0.098, 0, 1910, 0.132, 53)
  box(g, 0x515c69, -434, -0.039, 0, 1903, 0.073, 45)
  box(g, 0x627381, -437, -0.071, -77, 1880, 0.079, 16)
  for (let i = -88; i < 31; i++) {
    const x = i * 15
    if (i % 3 === 0) box(g, white, x, 0.001, 0, 24, 0.008, 0.66)
    if (i % 2 === 0) {
      box(g, 0x434d58, x, 0.001, 10.86, 0.071, 0.006, 20)
      box(g, 0x434d58, x, 0.001, -10.86, 0.071, 0.006, 20)
    }
    for (const d of [-1, 1]) {
      if (i % 2 === 0) {
        box(g, 0x333b49, x, 0.051, d * 22.78, 0.41, 0.14, 0.41)
        ball(g, 0xffdf97, x, 0.188, d * 22.78, 0.171, 0.141, 0.171, 'lit')
        if (i > -55 && i < 8) glow(g, x, 0.18, d * 22.72, 1.71, '#ffaf52')
      }
      if (i % 4 === 0) {
        ball(g, 0x63caff, x, 0.141, -77 + d * 8.41, 0.119, 0.136, 0.119, 'lit')
      }
    }
  }
  for (const d of [-1, 1]) {
    box(g, white, -433, 0.009, d * 21.72, 1900, 0.009, 0.62)
    // Rubber at the main wheel tracks.
    for (let k = -1; k <= 1; k++)
      box(g, k === 0 ? 0x47535f : 0x4d5664, -396, 0.003, d * 3.795 + k * 0.47, 1620, 0.006, 0.474)
    for (let i = 0; i < 5; i++) {
      for (let j = 0; j < 3 - i * 0.5; j++)
        box(g, white, 35 - i * 156, 0.01, d * (8.73 + 2.76 * j), 22, 0.011, 1.42)
    }
    box(g, white, -170, 0.014, d * 10.31, 40, 0.011, 6)
    for (let j = 0; j < 6; j++) box(g, white, 122, 0.01, d * (1.748 + j * 3.21), 28, 0.011, 1.594)
    for (let i = 0; i < 15; i++) ball(g, 0x8ffffa, 144, 0.11, 3 * i - 21, 0.11, 0.093, 0.11, 'lit')
  }
  // Perimeter road and blue taxiway lights for depth in the low follow shot.
  box(g, 0x788998, -438, -0.055, 53, 1876, 0.05, 5.66)
  for (let i = -57; i < 10; i++) {
    const x = i * 15
    box(g, white, x, 0.002, 53, 5.59, 0.009, 0.16)
    ball(g, 0xffe098, x, 0.021, 0, 0.158, 0.089, 0.158, 'lit')
    if (i % 5 === 0) box(g, 0xc6d5d8, x, -0.015, 37, 43, 0.065, 5.396)
  }
  box(g, yellow, -437, 0.01, -77, 1881, 0.011, 0.257)
  for (const x of [105, -202, -516, -803]) {
    box(g, 0x637181, x, -0.061, -45, 15, 0.084, 46)
    box(g, yellow, x, -0.012, -45, 0.26, 0.009, 46)
    const sign = group(g, x - 21, 0, -30)
    box(sign, blue, 0, 0.63, 0, 4.68, 1.18, 0.22)
    label(sign, 0, 0.643, 0.116, 2.39, 1.061, words('08–26', 0.712, '#fff6e0', '#bb432f'), 192)
    for (const d of [-1, 1])
      label(
        sign,
        d * 1.744,
        0.643,
        0.116,
        0.94,
        1.061,
        words(d === 1 ? '→' : 'B', 0.765, '#fbc95d', null),
        96,
      )
  }
  const num = label(g, 79, 0.02, 0, 14, 13, words('26', 0.9, '#f5f4ec', null), 256)
  num.rotation.set(-pi / 2, 0, pi / 2)
  batch(g)
}

function valley(scene, phase, gates) {
  const tex = new T.Texture(document.getElementById('landscape'))
  tex.colorSpace = T.SRGBColorSpace
  tex.wrapS = T.MirroredRepeatWrapping
  tex.repeat.set(1.83, 2.81)
  tex.offset.set(-0.415, -1.342)
  tex.needsUpdate = true
  const sky = mesh(
    scene,
    new T.CylinderGeometry(900, 900, 1690, 124, 1, true),
    new T.MeshBasicMaterial({
      map: tex,
      color: [0xfff8ef, 0xd9e4ed, 0xffcca9, 0x494976][phase],
      fog: false,
      side: T.BackSide,
    }),
    0,
    0,
    0,
  )
  sky.userData.unique = true
  const rng = random(804),
    buildings = group(scene)
  for (let i = 0; i < 30; i++) {
    const x = 510 - i * 54,
      z = -196 - rng() * 74,
      h = 8 + rng() * 9
    const lodge = i % 3 === 1
    if (x > -477 && x < -320) continue
    box(buildings, lodge ? 0x8ea6bb : 0xc3cacd, x, h / 2, z, 39, h, 32)
    box(buildings, white, x, h, z, 40, 0.88, 33.4)
    box(buildings, blue, x, h * 0.46, z + 16.02, 36, h * 0.84, 0.316)
    box(buildings, 0x86a6b2, x, h * 0.432, z + 16.35, 33, h * 0.781, 0.118)
    box(buildings, 0xffde9d, x, h * 0.905, z + 16.33, 35, 0.32, 0.155, 'lit')
    for (let j = -3; j <= 3; j++)
      box(buildings, 0x567584, x + j * 4.029, h * 0.424, z + 16.43, 0.258, h * 0.816, 0.147)
    for (let j = 0; j < 4; j++) {
      const px = x + (rng() - 0.5) * 40
      box(buildings, 0x64717a, px, 0.438, z + 24, 3, 0.856, 1.69)
      box(buildings, j % 2 ? yellow : white, px, 0.926, z + 24, 2.86, 0.616, 1.57)
    }
    if (x < -740 && x > -1179) continue
    rod(buildings, blue, x, 6.3, -118, 0.237, 12.64)
    box(buildings, white, x, 12.64, -118, 3.18, 0.82, 0.49)
    box(buildings, 0xffe19f, x, 12.64, -117.745, 2.88, 0.66, 0.192, 'lit')
    for (let n = 0; n < 9; n++) {
      const px = x + 52 * rng(),
        pz = -300 - 93 * rng(),
        height = 10 + rng() * 26
      rod(buildings, 0x275557, px, height * 0.5, pz, height * 0.334, height, 0.1)
      rod(buildings, 0xc4d6e1, px, height * 0.835, pz, height * 0.163, height * 0.434, 0.087)
    }
  }
  // The international pier recedes below the climb path.
  const pier = group(buildings, -392, 0, -164)
  box(pier, 0x9eb1b7, 0, 0.016, 21, 207, 0.068, 78)
  box(pier, blue, 0, 5, 0, 165, 10, 21)
  for (let i = -11; i <= 11; i++) {
    const x = i * 7
    box(pier, 0x317592, x, 5.76, 10.6, 6.485, 6.42, 0.36)
    box(pier, white, x - 3.48, 4.97, 11.1, 0.472, 10.193, 0.56)
    box(pier, 0xffd096, x, 9.742, 11.42, 6.886, 0.281, 0.42, 'lit')
    box(pier, white, x, 10.328, 0, 7.57, 0.77, 24)
    box(pier, 0x346882, x, 10.89, 1, 6.68, 0.418, 7.78)
  }
  for (let i = -2; i <= 2; i++) {
    const x = i * 35
    box(pier, 0x224465, x, 5.313, 20, 3.67, 3.96, 21)
    box(pier, white, x, 7.47, 20, 3.93, 0.444, 21)
    box(pier, 0x729ea5, x, 5.277, 31, 5.1, 4.294, 4.42)
    rod(pier, blue, x, 1.664, 30, 0.836, 3.356)
    box(pier, yellow, x, 0.071, 42, 0.243, 0.027, 17)
  }
  const tower = group(buildings, -246, 0, -146)
  tower.scale.setScalar(0.555 + 0.149 * towerTier(gates))
  rod(tower, 0xdde6e7, 0, 17, 0, 4.3, 34, 3.2)
  rod(tower, blue, 0, 34, 0, 4, 3.4, 8.5)
  rod(tower, 0x38627a, 0, 37.66, 0, 7.3, 4, 8.1)
  rod(tower, white, 0, 39.68, 0, 8.65, 0.958)
  rod(tower, blue, 0, 43.24, 0, 0.168, 7.7)
  ball(tower, 0xff3f40, 0, 47, 0, 0.317, 0.37, 0.32, 'lit')
  for (let i = 0; i < 20; i++) {
    const x = 430 - i * 71
    if (i % 3 === 1 || (x < -718 && x > -925)) continue
    const truck = group(buildings, x, 0, -103)
    box(truck, 0x4d6977, 0, 0.548, 0, 7.2, 0.948, 2.76)
    box(truck, 0xdec181, 1, 1.674, 0, 5.154, 1.6, 2.76)
    box(truck, blue, -2.28, 1.786, 0, 2.385, 1.036, 2.73)
    box(truck, white, -2.28, 2.324, 0, 2.509, 0.138, 2.87)
  }
  batch(buildings)
  return sky
}

// Begin already aligned on the centerline. Nose-up rotation happens about
// the main axle. Climb speed ramps up from zero after main-wheel release.
export function flightFrame(t) {
  const after = Math.max(0, t - 6.65)
  const height = 3.63 * (after ** 2 - Math.max(0, after - 2) ** 2)
  const pitch = 0.201 * ease((t - 5.05) / 2.72) - 0.029 * ease((t - 10) / 2)
  const x = -(13 * t + 4.48 * t * t - 3.72 * after * after)
  return {
    x,
    height,
    pitch,
    y: height + 1.14 * Math.sin(pitch) + 0.55 * (1 - Math.cos(pitch)),
    gear: ease((t - 8.1) / 2.45),
  }
}

// Spotters see inbound and outbound traffic from fixed, panning cameras.
// The 45-second cycle is ambient traffic. It never departs the player's jet.
export function trafficFrame(clock) {
  const t = clock % 45
  const cycle = Math.floor(clock / 45) % 3
  const service =
    t >= 27 ? ['passengers', 'cargo', 'passengers'][cycle] : ['cargo', 'vip', 'passengers'][cycle]
  if (t >= 27) {
    const seconds = t - 27
    return { ...flightFrame(seconds), yaw: 0, z: 0, arrival: false, seconds, service }
  }
  const roll = Math.min(16, Math.max(0, t - 6)),
    arc = Math.max(0, t - 22)
  const speed = 11.75,
    radius = 29
  const turn = Math.min(pi / 2, (arc * speed) / radius)
  const exit = Math.max(0, arc * speed - (radius * pi) / 2)
  const x =
    230 -
    65 * Math.min(t, 6) -
    65 * roll +
    ((65 - speed) * roll * roll) / 32 -
    radius * Math.sin(turn)
  const z = -radius * (1 - Math.cos(turn)) - exit
  const air = Math.max(0, 6 - t)
  const height = air > 1.28 ? 3.38 * (air - 0.64) : (3.38 * air * air) / 2.56
  const pitch = (0.043 + 0.039 * ease((t - 4.4) / 1.5)) * (1 - ease((t - 6.1) / 1.76))
  return {
    x,
    z,
    height,
    pitch,
    gear: 0,
    arrival: true,
    seconds: t,
    yaw: -turn,
    service,
    y: height + 1.14 * Math.sin(pitch) + 0.55 * (1 - Math.cos(pitch)),
  }
}

export function spottingFrame(clock) {
  return standFrame(clock, trafficFrame, flightFrame)
}
function spot(cam, q, aspect) {
  const { arrival, seconds, x, y, z } = q
  // Switch between fixed spotter positions. Look beyond the waiting
  // aircraft until the occupied stand is released, then follow the truck.
  const taxi = arrival && seconds > 11
  const stand = arrival && seconds >= 26
  const ramp = stand && seconds < 61
  if (ramp) cam.position.set(-735, 32, -74)
  else if (stand) cam.position.set(-951, 52, -81)
  else
    cam.position.set(
      taxi ? -698 : arrival ? -103 : seconds < 9 ? -543 : 126,
      taxi ? 12 : 9.4,
      taxi ? 111 : 138,
    )
  const lead = ramp ? Math.max(0, z + 126) : 0
  const focusZ = z - 0.438 * lead
  const range = Math.hypot(x - cam.position.x, focusZ - cam.position.z, y + 4 - cam.position.y)
  const width = ramp ? 52 + lead * 0.616 : stand ? 77 : 62 + Math.min(48, range * 0.109)
  cam.fov = (2 * Math.atan(Math.max(ramp ? 29 : 33, width / aspect) / (2 * range)) * 180) / pi
  cam.updateProjectionMatrix()
  cam.lookAt(x + (arrival ? -2.3 : 2.3), y + 4.1, focusZ)
}

// When the active closure is snow, the same view follows a plow instead.
// The visible swath opens at the blade and leaves the centerline exposed.
function clearing(scene, cam, sky) {
  const amber = 0xe87813,
    tire = 0x172732
  const truck = group(scene)
  box(truck, blue, 0, 0.822, 0, 7.88, 0.522, 2.57)
  box(truck, amber, 1.52, 1.968, 0, 4.772, 1.78, 2.579)
  box(truck, white, 1.52, 2.91, 0, 4.865, 0.139, 2.631)
  box(truck, amber, -2.496, 1.731, 0, 2.772, 1.53, 2.727)
  box(truck, blue, -2.533, 2.889, 0, 2.59, 1.136, 2.669)
  box(truck, amber, -2.518, 3.495, 0, 2.818, 0.174, 2.819)
  for (const d of [-1, 1]) {
    box(truck, white, -2.499, 2.855, d * 1.343, 0.114, 1.16, 0.066)
    box(truck, white, 1.542, 1.9, d * 1.301, 4.668, 0.231, 0.062)
    box(truck, 0xffeeac, -3.929, 1.383, d * 0.881, 0.113, 0.242, 0.424, 'lit')
    for (const x of [-2.47, 1.49, 2.941]) {
      rod(truck, tire, x, 0.628, d * 1.257, 0.622, 0.44).rotation.x = pi / 2
      rod(truck, 0xb8cad4, x, 0.628, d * 1.5, 0.309, 0.067).rotation.x = pi / 2
    }
  }
  box(truck, blue, -4.317, 0.711, 0, 1.317, 0.32, 0.976)
  const blade = group(truck, -5.106, 0.571, 0)
  blade.rotation.y = 0.291
  box(blade, amber, 0, 0, 0, 0.276, 1.096, 6.566)
  box(blade, blue, -0.167, -0.479, 0, 0.19, 0.111, 6.612)
  box(blade, white, 0, 0.517, 0, 0.277, 0.087, 6.666)
  shade(truck, 0, 0, 12, 4.92, 0.66, 0.051)
  rod(truck, amber, -2.51, 3.793, 0, 0.198, 0.44, 0.16, 'lit')
  const flash = glow(truck, -2.51, 3.935, 0, 3.7, '#ffad31')
  batch(truck)
  const snow = box(scene, 0xd9e9ef, 0, 0.043, 0, 1, 0.097, 44)
  box(scene, 0xd9e9ef, -430, 0.042, 12.7, 1900, 0.093, 19)
  box(scene, 0xd9e9ef, -430, 0.042, -12.7, 1900, 0.093, 19)
  const spray = Array.from({ length: 24 }, () => ball(truck, 0xe1eff5, 0, 0, 0, 0.306))
  scene.fog = new T.FogExp2(0xc5d9e2, 0.011)
  return {
    release() {
      dispose(scene)
    },
    draw(renderer, aspect, cut) {
      const t = cut.t,
        x = 153 - ((t * 8) % 1070)
      truck.position.x = x
      flash.visible = t % 0.733 < 0.314
      snow.scale.x = 1380 + x - 5.402
      snow.position.x = -1380 + snow.scale.x / 2
      for (const [i, p] of spray.entries()) {
        const a = (i / 24 + t * 1.97) % 1
        p.position.set(
          -4.615 + 1.88 * a,
          0.216 + Math.sin(a * pi) * (0.41 + (i % 3) * 0.261),
          3.02 + a * 3.36,
        )
        p.scale.setScalar(0.434 * (1 - a))
      }
      cam.aspect = aspect
      cam.fov = aspect < 0.9 ? 61 : 34
      cam.updateProjectionMatrix()
      cam.position.set(x - 11, 5.349, aspect < 0.9 ? 21 : 12)
      cam.lookAt(x - 0.877, 1.418, 0)
      sky.position.set(cam.position.x, 0, cam.position.z)
      renderer.render(scene, cam)
    },
  }
}

export function runwayFilm(s, lights) {
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(39, 1, 0.33, 1600)
  scene.add(...lights.map((l) => l.clone()))
  const phase = s.f.overnight?3:(s.f.sky ?? 0)
  scene.fog = new T.FogExp2(
    [0xbed6e8, 0xe5eaf0, 0xffcca0, 0x3a426e][phase],
    [0.0021, 0.004, 0.00255, 0.0028][phase],
  )
  const sky = valley(scene, phase, s.c?.gates || 1)
  pavement(scene)
  if (s.f.kind === 'cancel') return clearing(scene, cam, sky)
  let remote
  const aircraft = pacifica(scene, true)
  const contact = group(scene)
  shade(contact, 0, 0, 46, 9.7, 0.72, 0.036)
  for (const side of [-1, 1]) {
    shade(contact, 1.14, side * 3.795, 3.61, 2.8, 0.8, 0.042)
    shade(contact, -3.56, side * 5.749, 8, 5.11, 0.61, 0.039)
    shade(contact, 0.37, side * 7.17, 9.78, 17.31, 0.43, 0.044)
  }
  shade(contact, -11.85, 0, 2.71, 2.04, 0.72, 0.043)
  const softShadow = contact.children.map((o) => {
    const opacity = o.material.opacity
    o.material = o.material.clone()
    return { m: o.material, opacity }
  })
  return {
    release() {
      dispose(scene)
      for (const { m } of softShadow) m.dispose()
    },
    draw(renderer, aspect, cut) {
      const t = 12 * Math.min(1, Math.max(0, cut.t / cut.duration))
      const frame = cut.watch ? spottingFrame(cut.t) : flightFrame(t)
      if (cut.watch) {
        remote ??= remoteBay(scene)
        remote(frame)
      }
      aircraft.plane.userData.trafficLivery(frame.service ?? 'passengers')
      const { x, height, y, pitch, gear, z = 0, yaw = 0 } = frame
      aircraft.update(cut.watch ? cut.t : t, frame.parked ? 0 : 16 + (frame.seconds ?? t), 0, {
        x,
        z,
        yaw,
      })
      aircraft.plane.position.y = y
      const bank = frame.arrival ? 0 : -0.101 * ease(((frame.seconds ?? t) - 9.3) / 2.7)
      aircraft.plane.rotation.set(bank, yaw, -pitch, 'YXZ')
      aircraft.retractGear(gear)
      contact.position.set(x + height * 0.175, 0, z - height * 0.34)
      contact.rotation.y = yaw
      contact.scale.set(1 + height * 0.008, 1, 1 + height * 0.031)
      for (const { m, opacity } of softShadow) m.opacity = opacity * (1 - ease(height / 45))
      contact.visible = height < 45
      cam.aspect = aspect
      if (cut.watch) {
        spot(cam, frame, aspect)
        sky.position.set(cam.position.x, 0, cam.position.z)
        renderer.render(scene, cam)
        return
      }
      cam.fov = Math.min(75, Math.max(32, (2 * Math.atan(0.597 / aspect) * 180) / pi))
      cam.updateProjectionMatrix()
      const u = ease(t / 12),
        chase = ease((t - 6.02) / 5.98)
      const theta = -1.053 + 1.43 * u + 0.756 * chase
      // Maintain the whole silhouette in the center on upright phones.
      const range =
        (47 + 3.65 * ease(t / 4.4) + 19.3 * chase) / (2 * aspect * Math.tan((cam.fov * pi) / 360))
      cam.position.set(
        x + Math.sin(theta) * range,
        4.16 + 4.077 * u + height * 0.956 + 4.71 * chase,
        Math.cos(theta) * range,
      )
      cam.lookAt(x - 1.17, height + 4.58, 0)
      sky.position.set(cam.position.x, 0, cam.position.z)
      renderer.render(scene, cam)
    },
  }
}
