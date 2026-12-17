import { readerPose } from './readerPause.js'
import { staffFloor, staffTeam } from './staffSpaces.js'
import { explainConsole } from './demonstration.js'
import { atComputer, escortPose } from './firstDay.js'
import { meeting } from './meeting.js'
import { ceremony } from './celebration.js'
import { shopServing } from './arcade.js'
import { runwayFilm } from './runway.js'
import { internationalCast, groupCamera, laneCamera } from './internationalCast.js'
import { jetCamera } from './jet.js'
import { openingCast } from './openingCast.js'
import { exterior, observe, gallery, arrivalSetback } from './observation.js'
import { insideRetail } from './retail.js'
import { searchPose } from './cases.js'
import { neighborCast } from './neighborCast.js'
import { neighborTaxi, eastTaxi } from './neighborStand.js'
import { rushPose } from './reserve.js'
import { otherX, supportPose } from './coordination.js'
import { handling, handlingTime } from './handling.js'
import { handlingCamera, isReturnShot } from './bagMotion.js'
import { projectCamera, crewPose } from './renovations.js'
import * as T from 'three'
import { actor, loadActors } from './actors.js'
import { interior } from './interior.js'
import { arcade, internationalFloor } from './internationalHall.js'
import { dispose, group, box, soft } from './shapes.js'
import { gateX } from './layout.js'
import { stand, point, taxiTime, taxiPath, ease } from './apron.js'
// Apply the grade once in Three's existing display pass. No full-screen
// render target, extra scene render or change to the alpha of glass & lights.
T.ShaderChunk.colorspace_fragment += `
{
  vec3 c = clamp(gl_FragColor.rgb,0.,1.);
  float mid = dot(c,vec3(0.2126,0.7152,0.0722));
  float spread = max(c.r,max(c.g,c.b))-min(c.r,min(c.g,c.b));
  // Favor subdued colors and roll off at bright highlights.
  float chroma = (0.235 - 0.19 * spread) * (1.0 - smoothstep(0.70,1.0,mid));
  c = clamp(c+(c-mid)*chroma,0.,1.);
  gl_FragColor.rgb = mix(c, c*c*(3.0-2.0*c), 0.19);
}
`
function merchant(scene, shop, i) {
  const [id, scarf, cloth, apron] = [
    [4, '#669eaf', '#1d4669', 0x157e92],
    [2, '#d43748', '#ffe6c8', 0x902338],
    [9, '#e3aa7b', '#283443', 0x453246],
  ][i]
  const clerk = actor(scene, id, null, [...shop.keeper, i ? 1 : 0, scarf, cloth, '#bbbbbb'])
  clerk.bag.visible = clerk.bag.userData.shadow.visible = false
  const chest = clerk.model.getObjectByName('Spine')
  soft(chest, apron, 0, 0.16, 0.143, 0.346, 0.293, 0.067, 0.035)
  for (const d of [-1, 1]) box(chest, apron, d * 0.108, 0.357, 0.144, 0.036, 0.202, 0.029)
  box(chest, 0xffdc87, 0.065, 0.256, 0.188, 0.113, 0.054, 0.012)
  return clerk
}

export async function view(canvas, opt) {
  const renderer = new T.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: false,
    powerPreference: 'high-performance',
  })
  renderer.setClearColor(0xadcfea)
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(59, 1, 0.043, 420)
  const ray = new T.Raycaster()
  const sky = new T.HemisphereLight(0xf5fbff, 0xc4c3d0, 1.94)
  const sun = new T.DirectionalLight(0xffe1b1, 1.96)
  sun.position.set(-7, 6, 3)
  const edge = new T.DirectionalLight(0xfff0c8, 1.14)
  edge.position.set(6, 4, -6)
  scene.add(sky, sun, edge)
  await Promise.all([
    document.getElementById('landscape').decode(),
    loadActors(),
    document.fonts.load('700 16px DM'),
    document.fonts.load('600 20px Fraunces'),
  ])
  const cast = Array.from({ length: 10 }, (_, i) => actor(scene, i))
  const mina = actor(scene, -1)
  const illustrate = explainConsole(mina)
  const barista = actor(scene, 2, 'coffee')
  const builders = []
  let team, work, loader, guide, drawOther, adjacentWork, secondLoader
  let game

  let state,
    title,
    room,
    escortX = 0,
    escortZ = 0,
    walkPhase = 0,
    t = 0
  let drawOpening, moveCars, forecourt, international, merchants, rep, inez
  let conference, gala, workSite, observationLayer, runway
  function observeScene() {
    if (observationLayer) dispose(observationLayer)
    observationLayer = null
    moveCars = null
    if (!game.lookout || ['awards', 'models', 'staffFit'].includes(game.lookout)) return
    observationLayer = group(room.root)
    if (game.lookout === 'fleet') gallery(observationLayer, game.model)
    else moveCars = exterior(observationLayer, state, opt.zh)
  }
  function setup(s, isTitle, ui) {
    runway?.release()
    runway = null
    // Gate milestones are free. A replay never overwrites an improvement queued for tomorrow.
    workSite = ui.opening
      ? {
          ...s,
          c: {
            ...s.c,
            bought: s.c.bought.concat(s.c.works ? [s.c.works] : []),
            works: 'wing',
          },
        }
      : s
    if (ui.previewBay != null)
      workSite = {
        ...s,
        c: {
          ...s.c,
          facilities: {
            ...s.c.facilities,
            [ui.previewGate]: ui.previewFinish === 'base' ? null : ui.previewFinish,
          },
        },
      }
    game = ui
    if (workSite.c.works && !builders.length)
      builders.push(actor(scene, 6, 'crew'), actor(scene, 5, 'crew'))
    state = s
    title = isTitle
    if (room) dispose(room.root)
    room = interior(
      scene,
      game.studioTour
        ? { ...workSite, c: { ...workSite.c, studio: true } }
        : game.clubTour
          ? { ...workSite, c: { ...workSite.c, club: true } }
          : workSite,
      opt.zh,
      title,
    )
    team = isTitle ? null : staffTeam(room.root, state, opt.zh)
    gala = game.gala ? ceremony(room.root, state, opt.zh) : null
    observationLayer = null
    observeScene()
    adjacentWork = null
    if (secondLoader) secondLoader.root.visible = false
    if (!title) {
      // A saved pose from an older layout may now be under a seat or a planter.
      if (!valid(s.pose.x, s.pose.z)) {
        const { x, z } = s.pose
        search: for (let r = 0.1; r <= 4; r += 0.1) {
          for (let j = 0; j < 32; j++) {
            const u = x + r * Math.sin((j * Math.PI) / 16),
              w = z + r * Math.cos((j * Math.PI) / 16)
            if (valid(u, w)) {
              Object.assign(s.pose, { x: u, z: w })
              break search
            }
          }
        }
      }
      if (s.neighbor && !s.result) {
        drawOther ??= neighborCast(scene)
        secondLoader ??= actor(scene, 6, 'loader')
        const apron = group(room.root, otherX(s), 0, 0)
        const ops = Object.create(s.neighbor)
        ops.c = s.c
        adjacentWork = handling(apron, ops, true)
      }
      loader ??= actor(scene, 3, 'loader')
      guide ??= actor(scene, 5, 'guide')
      work = handling(room.root, s)
    } else if (loader) loader.root.visible = guide.root.visible = false
    const f = title ? 0 : s.f.overnight ? 3 : s.f.sky
    sky.intensity = [1.71, 1.83, 1.65, 1.21][f]
    sun.intensity = [2.02, 1.13, 1.88, 1.56][f]
    sun.color.set([0xffe6c7, 0xfff9f0, 0xffbc8e, 0xffd7ad][f])
    edge.intensity = [1.28, 1.02, 1.21, 1.21][f]
    edge.color.set(f === 3 ? 0x90a8ff : 0xfff1d8)
    scene.fog = new T.FogExp2(
      [0xffeadb, 0xc8d5db, 0xffe5d4, 0x55628a][f],
      [0.005, 0.044, 0.015, 0.017][f],
    )
    if (!title && s.f.overnight) {
      sun.intensity = 1.21
      sky.intensity = 1.04
      edge.intensity = 1.31
      scene.fog.density = s.f.sky === 1 ? 0.039 : 0.014
      scene.fog.color.set(0x1d355b)
    }
    escortX = -1.13
    escortZ = 5.76
    resize()
  }
  function resize() {
    const w = innerWidth,
      h = innerHeight
    const dpr = Math.min(
      devicePixelRatio,
      opt.eco ? 1 : 1.6,
      Math.sqrt((opt.eco ? 770000 : 2260000) / (w * h)),
    )
    renderer.setPixelRatio(dpr)
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.fov = title ? (cam.aspect < 0.95 ? 64 : 48) : cam.aspect < 0.95 ? 74 : 63
    // Keep the photo camera on the apron side of the rear wall even in portrait.
    if (game?.gala && cam.aspect < 0.95)
      cam.fov = Math.max(69, (Math.atan(0.626 / cam.aspect) * 360) / Math.PI)
    cam.updateProjectionMatrix()
  }
  const front = new T.Vector3()
  const frustum = new T.Frustum()
  const viewProjection = new T.Matrix4()
  const bounds = new T.Sphere(new T.Vector3(), 1.6)
  function draw(dt, walking = false) {
    if (!room) return
    if (
      conference &&
      (game.panel !== 'terms' || conference.id !== game.offer || conference.zh !== opt.zh)
    ) {
      conference.release()
      conference = null
    }
    if (game.panel === 'terms') {
      conference ??= meeting(game.offer, opt.zh)
      if (conference) {
        conference.draw(renderer, game, dt)
        return
      }
    }
    if (game.takeoff && state.f.international && !title) {
      runway ??= runwayFilm(state, [sky, sun, edge])
      runway.draw(renderer, cam.aspect, game.takeoff)
      return
    }
    if (game.lookout === 'runway') {
      t += dt
      runway ??= runwayFilm(state, [sky, sun, edge])
      runway.draw(renderer, cam.aspect, { watch: true, t, duration: 45 })
      return
    }
    if (runway) {
      runway.release()
      runway = null
    }
    t += dt
    const buildTime = game?.construction
    if (buildTime != null && game.buildPaused) dt = 0
    workSite.pose = state.pose
    if (state.earlyNews && !title) {
      // Ramp in the weather with the PA. Saved shifts use the same visibility.
      const fog = ease((state.elapsed - state.earlyNews.at) / 8)
      sun.intensity = 2.02 - 0.89 * fog
      sky.intensity = 1.71 + 0.12 * fog
      edge.intensity = 1.28 - 0.26 * fog
      scene.fog.density = 0.005 + 0.029 * fog
      scene.fog.color.set(0xc8d5db)
    }
    room.update(t, buildTime)
    if (['entrance', 'bird', 'apron', 'deck', 'arriving'].includes(game.lookout))
      room.horizon.position.set(gateX(state, game.bay), 46.6, 0)
    let s = state,
      narrow = cam.aspect < 0.95
    const demonstrating =
      s.dispatch?.induction &&
      s.stage === 'arrival' &&
      atComputer(s) &&
      s.guided !== false &&
      !s.skippedTraining &&
      game.panel === 'desk'
    if (gala) {
      room.horizon.position.x = gateX(s, 5)
      gala.camera(cam, narrow, game)
    } else if (game.lookout) {
      if (moveCars) moveCars(t)
      observe(cam, s, game, t, narrow)
    } else if (title) {
      cam.position.set(3.32, 1.23, narrow ? 3.61 : 3.13)
      cam.lookAt(narrow ? 3.56 : 3.31, narrow ? 1.71 : 1.21, -0.44)
    } else if (buildTime != null) {
      projectCamera(cam, workSite, buildTime, narrow)
    } else if (isReturnShot(s) && s.departureView === 'film') {
      // A call may have come in while watching another gate or B1 lanes.
      // Follow that departure's exact tagged pieces on either stand.
      handlingCamera(cam, s)
    } else if (game.panel === 'person' && s.ps[game.person]?.issue === 'seats' && !narrow) {
      const target = s.ps[9] ?? s.ps[game.person]
      cam.position.set(0.549, 1.638, -3.045)
      const distance = Math.hypot(0.55 - target.x, -3.05 - target.z)
      cam.rotation.set(
        -Math.atan2(0.365, distance),
        Math.atan2(0.549 - target.x, -3.045 - target.z) - 0.421,
        0,
        'YXZ',
      )
    } else if (s.f.international && s.ramp && s.camera === 'lanes') {
      laneCamera(cam, s)
    } else if (game.panel === 'groups' && !narrow && s.f.international) {
      groupCamera(cam, s)
    } else if (game.panel === 'groups' && !narrow) {
      cam.position.set(0.5, 1.72, 1.61)
      cam.lookAt(-0.3, 1.19, 6.9)
    } else if (game.panel === 'request' && !narrow) {
      const job = s.jobs.find((j) => j.id === game.job)
      const x = -0.66 - job.n * 0.847
      cam.position.set(x, 1.6, -3.105)
      cam.rotation.set(-0.263, Math.PI - 0.46, 0, 'YXZ')
    } else if (game.panel === 'cafe' && !narrow) {
      cam.position.set(gateX(s) - 7.01, 1.49, 1.494)
      cam.rotation.set(0.018, Math.PI / 2 + 0.21, 0, 'YXZ')
    } else if (!s.result && room.operations?.camera(cam, narrow)) {
      room.horizon.position.set(cam.position.x, 46.6, cam.position.z)
    } else if (s.watchNeighbor && s.neighbor && !s.result) {
      const n = s.neighbor,
        ox = otherX(s)
      const world = { c: s.c, f: n.f }
      const ext = ['inbound', 'closed', 'departed'].includes(n.stage) || s.watchNeighbor === 'apron'
      if (
        (n.stage === 'service' && ['apron', 'bags'].includes(s.watchNeighbor)) ||
        (n.stage === 'unloading' && s.watchNeighbor === 'bags')
      ) {
        const [cx, cz] = point(world, 8.95, 9.64),
          [ax, az] = point(world, 4.76, 3.55)
        cam.position.set(ox + cx, 3.2 * stand(world).scale, cz)
        cam.lookAt(ox + ax, 1.08 * stand(world).scale, az)
      } else if (s.watchNeighbor === 'bags' && !ext && n.stage === 'boarding') {
        const [cx, cz] = point(world, narrow ? 5.28 : 5.86, narrow ? 8.47 : 7.99)
        const [ax, az] = point(world, 4.85, 3.43)
        cam.position.set(ox + cx, 2.13 * stand(world).scale, cz)
        cam.lookAt(ox + ax, 1.01 * stand(world).scale, az)
      } else if (ext) {
        const st = stand(world),
          pose = neighborTaxi(n, s.c, ox)
        const a =
          n.stage === 'inbound'
            ? 1 - ease((n.elapsed - n.turnedAt - 7) / 7)
            : ease((n.elapsed - (n.departure - 14)) / 6)
        const [x, z] = point(world, -3.6, 2.57)
        const follow = pose.x - ox - st.x
        cam.position.set(
          ox + x - 2.68 + follow * 0.76 - 2.15 * a,
          2.28 + a * 6.8,
          Math.min(-7.83, z + (narrow ? 7.1 : 5.86)) + a * 0.78,
        )
        cam.lookAt(ox + x - 0.55 + follow + 2.78 * a, 1.24, z - 0.35 + (pose.z - st.z) - a * 2)
      } else {
        cam.position.set(ox + (narrow ? 4.5 : 5.13), 1.84, narrow ? 4.26 : 1.78)
        cam.lookAt(ox + (narrow ? 1.6 : 1.15), 1.43, -3.34)
      }
    } else if (
      s.f.international &&
      (s.ramp || (s.stage === 'closed' && !s.report && s.departureView === 'film'))
    ) {
      jetCamera(cam, s, narrow)
    } else if (
      s.ramp &&
      !taxiTime(s) &&
      (s.camera === 'bags' || (!s.camera && handlingTime(s) < 10))
    ) {
      handlingCamera(cam, s)
    } else if (
      s.ramp &&
      s.camera !== 'stairs' &&
      !s.ps.some((p) => p.state === 'passing' && p.z < -7.6) &&
      s.ps.some((p) => p.state === 'passing' || p.state === 'approach' || p.state === 'scan')
    ) {
      const first = s.ps.find((p) => p.state === 'passing') || s.ps[s.queue[0]]
      const u = ease((-first.z - 3.14) / 4.5)
      cam.position.set(4.93, 1.93, -4.92 + 2.18 * u)
      cam.lookAt(2.23, 1.04, Math.min(0.95, first.z + 0.14))
    } else if (s.ramp || (s.stage === 'closed' && !s.report && s.departureView === 'film')) {
      const st = stand(s),
        time = taxiTime(s),
        [x, z] = point(s, -3.58, 2.39)
      const k = ease((time - 1) / 5.6),
        travel = 0.49 * Math.max(0, time - 6.2) ** 2
      const radius = narrow ? 1.68 : st.scale
      const plane = s.neighbor && otherX(s) < 0 ? eastTaxi(st, travel) : taxiPath(st, travel),
        pan = ease(travel / 9)
      // Keep the camera outside the window even on narrow phones.
      cam.position.set(
        x -
          0.56 * radius +
          (narrow ? 1.19 * (1 - k) : 0) -
          1.12 * k -
          pan * Math.max(0, st.x - plane.x - 6) * 0.46,
        2.08 + 1.15 * k + pan * 4.6,
        Math.min(-7.81, z + 4.65 * radius + 1.65 * k),
      )
      const toGate =
        s.ramp &&
        s.camera !== 'stairs' &&
        !s.ps.some((p) => p.state === 'aboard') &&
        s.ps.some((p) => p.state === 'passing')
          ? 1 -
            ease(
              (-Math.min(...s.ps.filter((p) => p.state === 'passing').map((p) => p.z)) - 7.62) /
                4.15,
            )
          : 0
      cam.lookAt(
        x - 0.36 + (narrow ? 1.03 * (1 - k) : 0) + k * 2.34 + (plane.x - st.x) + toGate * 1.11,
        1.235 + 0.48 * k,
        z + 0.12 - k * 2.33 + (plane.z - st.z) + toGate * 6.2,
      )
    } else {
      const { x, z, yaw, pitch } = s.pose
      if (walking) walkPhase += dt * 9
      cam.position.set(x, 1.43 + (walking ? Math.sin(walkPhase) * 0.018 : 0), z)
      cam.rotation.set(pitch, yaw, 0, 'YXZ')
      if (['desk', 'ops'].includes(game.panel) && atComputer(s)) {
        // At the console the overlay is the interactive screen. Keep the second
        // physical monitor and the staff member alongside it in view.
        const station = game.panel === 'desk' ? -1.27 : -0.67
        cam.position.set(station, 1.54, -4.65)
        cam.lookAt(station + (narrow ? 0 : -0.32), 1.4, -3.26)
        if (demonstrating) {
          cam.position.set(-0.61, 1.46, -5.81)
          cam.lookAt(narrow ? -1.22 : -2.39, narrow ? 0.08 : 1.245, -3.23)
        }
      }
    }
    cam.updateMatrixWorld()
    cam.getWorldDirection(front)
    frustum.setFromProjectionMatrix(
      viewProjection.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse),
    )
    function place(o, x, z, angle, motion, visible = true, scale = 1) {
      const dx = x - cam.position.x,
        dz = z - cam.position.z,
        dist = Math.hypot(dx, dz)
      o.root.visible = visible && dist > 0.37 && front.x * dx + front.z * dz > -0.64
      bounds.center.set(x, 1.22, z)
      if (o.root.visible && dist > 5 && !frustum.intersectsSphere(bounds)) o.root.visible = false
      if (!o.root.visible) return
      o.root.position.set(x, 0, z)
      o.root.rotation.y = angle
      o.root.scale.setScalar(scale)
      o.update(dt, motion, dist, t)
    }
    gala?.people(place, game)
    if (s.f.international && s.groups) international ??= internationalCast(scene)
    international?.draw(s, game, t, place, cam, frustum)
    if (game.opening || (s.groups && !s.f.international)) drawOpening ??= openingCast(scene)
    drawOpening?.(s, game, t, place)
    room.store.update(t, place)
    if (game.studioTour && !title) {
      if (!inez) {
        inez = actor(scene, 3, null, ['Inez', '伊内丝', 1, '#f8c771', '#632c86', '#ffffff'])
        inez.bag.visible = inez.bag.userData.shadow.visible = false
        box(inez.model.getObjectByName('Spine'), 0xf6dd99, 0.09, 0.27, 0.192, 0.092, 0.05, 0.018)
      }
      const xx = gateX(s, 1) - 0.19
      place(
        inez,
        xx,
        -1.97,
        Math.atan2(s.pose.x - xx, s.pose.z + 1.97),
        t % 6 < 2 ? 'Wave' : 'Idle',
      )
    } else if (inez) inez.root.visible = false
    if (room.b1 != null && game.clubTour && !title) {
      if (!rep) {
        rep = actor(scene, 6, null, ['Kei', '小景', 1, '#16cfbd', '#103952', '#eeeeee'])
        rep.bag.visible = rep.bag.userData.shadow.visible = false
        box(rep.model.getObjectByName('Spine'), 0xf5c473, 0.083, 0.24, 0.186, 0.09, 0.05, 0.018)
      }
      const x = room.b1 + 27.71,
        z = 21.35
      place(rep, x, z, Math.atan2(s.pose.x - x, s.pose.z - z), t % 7 < 2.5 ? 'Wave' : 'Idle')
    } else if (rep) rep.root.visible = false
    if (room.b1 != null && !title) {
      merchants ??= arcade.map((shop, i) => merchant(scene, shop, i))
      const x = room.b1 + 40.12
      for (const [i, employee] of merchants.entries()) {
        const z = arcade[i].z + 0.136 * Math.sin(t * 0.7 + 2 * i)
        const dx = s.pose.x - x,
          dz = s.pose.z - z
        const near = Math.hypot(dx, dz) < 4.96
        const yaw = near ? Math.atan2(dx, dz) : -1.571 + 0.37 * Math.sin(t * 0.43 + i)
        place(
          employee,
          x,
          z,
          yaw,
          shopServing(s, arcade[i].id) || (near && (t + i) % 8 < 2) ? 'Wave' : 'Idle',
        )
      }
    } else if (merchants) for (const employee of merchants) employee.root.visible = false
    place(
      barista,
      gateX(s) - 10.21,
      2.115 + Math.sin(0.72 * t) * 0.199,
      Math.PI * 0.5 + 0.18 * Math.sin(t * 0.386),
      s.servedAt != null && s.elapsed - s.servedAt < 2.15 ? 'Wave' : 'Idle',
      !title && (buildTime == null || buildTime > 9.8),
      1.13,
    )
    if (barista.root.visible) barista.root.position.y = 0.162
    for (const [i, o] of builders.entries()) {
      if (buildTime != null && buildTime < 13.3) {
        place(o, ...crewPose(workSite, buildTime, i), true, 1)
        o.buildPose(buildTime, i)
      } else o.root.visible = false
    }
    if (!title) work(place, loader, guide)
    const live = !title && !s.result && s.neighbor
    if (adjacentWork) {
      const offset = otherX(s)
      adjacentWork((actor, x, ...rest) => place(actor, offset + x, ...rest), secondLoader, null)
    }
    room.operations?.draw(t, place, cam)
    if (drawOther) drawOther(live || null, live ? otherX(s) : 0, place)
    if (title) {
      let n = narrow ? 0.36 : Math.min(0.96, cam.aspect * 0.57)
      const x = narrow ? 3.04 : 3.34 + n * 0.59,
        z = narrow ? 0.003 : 0.058
      place(
        mina,
        x,
        z,
        narrow ? 0.17 : -0.33,
        t % 10 < 2.77 ? 'Wave' : 'Idle',
        true,
        narrow ? 0.98 : 1,
      )
      place(cast[0], x + 0.973, z - 0.25, -0.55, 'Idle', true, 0.972)
      for (let i = 1; i < 10; i++) cast[i].root.visible = false
    } else {
      const accompanying = escortPose(s, game.panel)
      const [x, z] = accompanying || [
        s.cover ? -1.55 : s.stage === 'arrival' ? -2.95 : -2.38,
        s.stage !== 'arrival' ? -4.46 : -1.52,
      ]
      const leading = accompanying && Math.hypot(x - escortX, z - escortZ) > 0.001
      const facing = leading
        ? Math.atan2(x - escortX, z - escortZ)
        : Math.atan2(cam.position.x - x, cam.position.z - z)
      escortX = x
      escortZ = z
      const support = readerPose(s) || rushPose(s) || searchPose(s) || supportPose(s)
      illustrate.reset()
      if (demonstrating) {
        place(mina, -0.62, -4.19, -2.71, 'Idle', true)
        illustrate.cue(s, t)
      } else if (s.checkIn === 'waiting')
        place(mina, 1.53, 14.6, -2.72, t % 6 < 2 ? 'Wave' : 'Idle', true)
      else if (support) place(mina, ...support, buildTime == null && !s.result)
      else
        place(
          mina,
          x,
          z,
          facing,
          leading
            ? 'Walk'
            : (accompanying && game.panel === 'desk') || (s.mentor && s.c.day === 1 && t % 8 < 2.65)
              ? 'Wave'
              : 'Idle',
          buildTime == null && !s.result,
        )
      // Some regional services have fewer occupied seats than the last
      // assignment. Visibility belongs to this roster alone.
      for (const a of cast) a.root.visible = false
      for (const p of s.ps) {
        const out = p.state === 'aboard' || p.state === 'resolved'
        let facing = p.angle
        if (
          p.state === 'waiting' &&
          Math.hypot(cam.position.x - p.x, cam.position.z - p.z) < 2.25 &&
          !p.walk
        )
          facing = Math.atan2(cam.position.x - p.x, cam.position.z - p.z)
        place(
          cast[p.id],
          p.x,
          p.z,
          facing,
          p.walk && !out && (s.stage !== 'closed' || p.state === 'passing') ? 'Walk' : 'Idle',
          !out && !s.result && buildTime == null,
        )
        const a = cast[p.id]
        if (a.root.visible)
          a.stepPose(p.phase === 'stairs' ? ((p.y || 0) * 7) / (stand(s).scale * 1.08) : null, p, s)
        if (a.root.visible && p.state === 'passing') {
          if ((p.id + s.c.day) % 5 === 1 && p.scannedAt != null) a.farewell(s.elapsed - p.scannedAt)
          const y = p.y || 0,
            st = stand(s)
          const step = (y / st.scale / 1.08) * 7
          a.root.position.y =
            y + (p.phase === 'stairs' ? 0.045 * Math.abs(Math.sin(Math.PI * step)) : 0)
          if (p.phase === 'cabin' || p.phase === 'platform') a.root.scale.y *= 0.931
        }
      }
    }
    if (game.arrival || game.lookout === 'entrance' || game.lookout === 'bird') {
      forecourt ??= [
        actor(scene, 1, null, ['Lia', '莉亚', 1, '#ffe379', '#24816d', '#ffbe55']),
        actor(scene, 4, null, ['Hugo', '雨果', 0, '#147699', '#c34b32', '#155c75']),
        actor(scene, -1, null, ['Rui', '小芮', 1, '#f28b52', '#263d58']),
      ]
      const start = gateX(s, game.bay)
      const shift = game.arrival ? game.arrival.time : t
      for (let i = 0; i < 3; i++) {
        const x =
          start +
          (i === 2 ? 2.77 : i === 0 ? -10.4 + ((shift * 1.04) % 21) : 9.76 - ((shift * 1.18) % 21))
        const z = (i === 2 ? 18.14 : 18.84 + i * 0.91) + arrivalSetback(game.bay)
        const agent = forecourt[i]
        place(
          agent,
          x,
          z,
          i === 2 ? -0.41 : i === 0 ? 1.571 : -1.571,
          i === 2 ? (t % 7 < 2 ? 'Wave' : 'Idle') : 'Walk',
        )
        agent.root.position.y = 0.201
        if (i !== 2 && agent.root.visible) agent.stepPose(null, { x, z })
      }
    } else if (forecourt) for (const p of forecourt) p.root.visible = false
    team?.(t, place, cam, game)
    renderer.render(scene, cam)
  }
  function valid(x, z) {
    if (insideRetail(state, x, z)) return true
    if (z > 9.02 && room.b1 != null && internationalFloor(x - room.b1, z, state.f.gate === 'B2'))
      return true
    if (z > 9.02) return staffFloor(state, x, z)
    return (
      x >= room.left &&
      x <= room.right &&
      z >= -6.21 &&
      z <= 9.02 &&
      !room.obstacles.some(
        ([a, b, c, d]) => x > a - 0.25 && x < c + 0.25 && z > b - 0.25 && z < d + 0.25,
      )
    )
  }
  function move(x, z) {
    const p = state.pose
    if (valid(p.x + x, p.z)) p.x += x
    if (valid(p.x, p.z + z)) p.z += z
  }
  function pick(px, py) {
    ray.setFromCamera({ x: (px / innerWidth) * 2 - 1, y: 1 - (2 * py) / innerHeight }, cam)
    if (state.checkIn === 'waiting' && state.pose.z > 15.38 && Math.abs(state.pose.x) < 4.2) {
      const pt = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
      if (pt && pt.z > 10.55 && valid(pt.x, pt.z)) return { what: 'walk', x: pt.x, z: pt.z }
      if (ray.ray.direction.z < -0.1) return { what: 'staff' }
      return null
    }
    let list = []
    function hit(x, y, z, r, what) {
      let cp = ray.ray.intersectSphere(new T.Sphere(new T.Vector3(x, y, z), r), new T.Vector3())
      if (cp) list.push({ dist: cp.distanceTo(cam.position), what, x, z })
    }
    if (room.store.hit && insideRetail(state, state.pose.x, state.pose.z))
      hit(...room.store.hit, 'shop')
    if (room.b1 != null && state.pose.x - room.b1 > 35.2 && state.pose.z > 10.39) {
      for (const shop of arcade)
        if (Math.abs(state.pose.z - shop.z) < 2.4)
          hit(room.b1 + 39.8, 1.1, shop.z, 1, 'arcade:' + shop.id)
    }
    if (state.c.gates >= 6 && state.pose.z > 10 && Math.abs(state.pose.x) < 3.5)
      hit(3.09, 1.52, 10.28, 0.76, 'observe:deck')
    if (state.pose.z > 10 && Math.abs(state.pose.x) < 3.5) hit(-2.79, 1.65, 10.27, 1.27, 'staff')
    if (state.f.international && international) {
      for (const point of international.hits) hit(...point)
      for (const x of [3.52, 4.57]) hit(x, 0.9, -3.45, 0.49, 'groups')
    }
    for (const p of state.f.international ? [] : state.groups?.people || [])
      if (!p.hidden && p.state !== 'aboard' && p.state !== 'passing')
        hit(p.x, 1.1, p.z, 0.53, 'groups')
    if (game.opening && game.tour) hit(gateX(state, state.c.gates - 1) - 1, 1, -3.3, 2, 'desk')
    state.ps.forEach((p) => {
      if (p.state === 'aboard' || p.state === 'resolved' || p.state === 'passing') return
      for (const h of [0.38, 0.875, 1.32]) hit(p.x, h, p.z, 0.335, 'person:' + p.id)
    })
    if (state.neighbor && !state.result) {
      const dx = otherX(state)
      hit(dx - 1, 1.06, -3.3, 1.25, 'roster')
      hit(dx - 3.34, 1.65, -4.5, 0.89, 'roster')
      for (const p of state.neighbor.ps) {
        if (p.hidden || p.state === 'aboard' || p.state === 'passing') continue
        for (const y of [0.6, 1.29]) hit(dx + p.x, y, p.z, 0.42, 'otherPerson:' + p.id)
      }
    }
    hit(mina.root.position.x, 1.18, mina.root.position.z, 0.51, 'mentor')
    hit(gateX(state) - 10.21, 1.49, 2.14, 0.5, 'cafe')
    hit(-1.68, 1.4, -3.29, 0.54, 'desk')
    hit(-0.36, 1.4, -3.29, 0.54, 'ops')
    for (let i = -2.4; i < 1; i += 0.68) hit(i, 0.62, -3.17, 0.707, 'desk')
    hit(-3.34, 1.96, -4.46, 0.73, 'desk')
    if (state.c.bought.includes('gate')) hit(gateX(state) + 4.29, 1.17, -3.04, 0.67, 'tasks')
    for (let i = 0; i <= 4; i++) hit(gateX(state) - 9.05, 1, i, 0.81, 'cafe')
    for (let i of [1.76, 2.79]) hit(i, 0.777, -3.45, 0.54, 'desk')
    if (list.length) return list.sort((a, b) => a.dist - b.dist)[0]
    const pt = ray.ray.intersectPlane(new T.Plane(new T.Vector3(0, 1, 0), 0), new T.Vector3())
    if (pt && valid(pt.x, pt.z)) return { what: 'walk', x: pt.x, z: pt.z }
  }
  function portrait(id) {
    const a = id < 0 ? mina : cast[id],
      sc = new T.Scene(),
      cloneLight = sky.clone()
    sc.add(cloneLight, sun.clone(), edge.clone())
    sc.background = new T.Color(0xb9d5dc)
    const old = [
      a.root.position.clone(),
      a.root.rotation.clone(),
      a.root.visible,
      a.root.scale.clone(),
    ]
    a.root.position.set(0, 0, 0)
    a.root.rotation.set(0, -0.16, 0)
    a.root.visible = true
    a.root.scale.setScalar(1)
    sc.add(a.root)
    const c = new T.PerspectiveCamera(32, 1, 0.1, 6)
    c.position.set(0, 1.35 * a.model.scale.y, 1.43 * a.model.scale.y)
    c.lookAt(0, 1.275 * a.model.scale.y, 0)
    let target = new T.WebGLRenderTarget(192, 192)
    target.texture.colorSpace = T.SRGBColorSpace
    renderer.setRenderTarget(target)
    renderer.render(sc, c)
    const bytes = new Uint8Array(192 * 192 * 4)
    renderer.readRenderTargetPixels(target, 0, 0, 192, 192, bytes)
    renderer.setRenderTarget(null)
    target.dispose()
    const cv = document.createElement('canvas')
    cv.width = cv.height = 192
    const ctx = cv.getContext('2d')
    let px = ctx.createImageData(192, 192)
    for (let i = 0; i < 192; i++)
      px.data.set(bytes.subarray(i * 768, (i + 1) * 768), (191 - i) * 768)
    ctx.putImageData(px, 0, 0)
    scene.add(a.root)
    a.root.position.copy(old[0])
    a.root.rotation.copy(old[1])
    a.root.visible = old[2]
    a.root.scale.copy(old[3])
    return cv.toDataURL()
  }
  return {
    setup,
    observeScene,
    draw,
    resize,
    move,
    walkway: () => room.walks.velocity(state.pose.x, state.pose.z),
    valid,
    pick,
    portrait,
    info: () => ({ ...renderer.info.render }),
  }
}
