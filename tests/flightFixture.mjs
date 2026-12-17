import { career, newShift } from '../src/state.js'
import { startDuty } from '../src/dispatch.js'

// Isolated B1 test data. This module is never imported by the game.
export function internationalPractice() {
  const c = {
    ...career(),
    day: 11,
    level: 11,
    xp: 1000,
    gates: 6,
    credits: 940,
    bought: ['gate', 'hall', 'cafe'],
    tenant: 'books',
    trust: [81, 82],
    facilities: { B1: 'glacier' },
    quality: [4.2, 4.4],
    service: {
      flights: 10,
      helped: 100,
      perfect: 10,
      rebooked: 20,
      cases: 7,
      skills: { reunion: true, transfer: true, seats: true, assist: true, delay: true },
    },
    airport: { name: 'Alpine International', code: 'ALP', logo: 0 },
    signed: { pacifica: { day: 10, flights: 0, start: 0, trust: 65, plan: 'steady' } },
    guestDays: 1,
  }
  const s = newShift(c, 'pacifica')
  s.checkIn = 'waiting'
  startDuty(s)
  s.pose = { x: -1.25, z: 3.84, yaw: -0.21, pitch: 0.05 }
  return s
}
