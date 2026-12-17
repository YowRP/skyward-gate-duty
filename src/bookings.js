// Replaying a shift should keep its bookings. A partner's next load advances
// only when that airline flies, independent of the intervening A1 assignments.
const loads = {
  pacifica: [120, 104, 116, 96, 112, 108],
  aurora: [20, 18, 16, 19, 17],
}

// The terminal's existing 36-day season peaks when the Christmas lights
// are brightest. A second, smaller surge follows each workweek. Only new
// rosters use the extra demand. Booked identities never change mid-shift.
export function traffic(c) {
  const day = c.day || 1
  if (day % 36 === 9) return 'holiday'
  return day % 7 === 0 ? 'peak' : null
}
function inSeason(c, base, capacity) {
  const demand = traffic(c)
  if (!demand) return base
  return demand === 'holiday' ? capacity : base + Math.ceil((capacity - base) / 2)
}
export function selectBookings(c, f) {
  const airline = f.international ? 'pacifica' : f.airline
  if (airline === 'pacifica' || (airline === 'aurora' && c.gates >= 2)) {
    const pattern = loads[airline]
    const booked = pattern[(c.signed?.[airline]?.flights || 0) % pattern.length]
    return inSeason(c, booked, pattern[0])
  }
  // Only trim the end of the direct roster. The seat and cancellation
  // decisions involve the pair at 8/9. All other cases use IDs 0–7.
  if (c.day === 1 || f.kind === 'seats' || f.kind === 'cancel') return 10
  const count = 8 + ((c.day - 1) % 3)
  return f.quiet ? count : inSeason(c, count, 10)
}

// The next stand runs its own regional timetable, even while we work B1.
export function neighborBookings(c, rotation = 0) {
  return inSeason(c, 8 + (((c.day || 1) + rotation) % 3), 10)
}
