// Capture the actual world framebuffer synchronously after rendering it. The
// WebGL backbuffer may be invalid once control returns to the browser.
const slots = 8
export function snap(s, world, render) {
  if (!['closed', 'debrief'].includes(s.stage) || s.report || !s.bagClearance) return false
  const shots = (s.c.photos ??= {})
  if (!shots[s.c.day] && Object.keys(shots).length >= slots) return 'full'
  const image = capture(world, render)
  if (!image) return false
  shots[s.c.day] = image
  return true
}
export function capture(world, render = () => {}) {
  const shot = document.createElement('canvas')
  const scale = Math.min(1, 608 / Math.max(world.width, world.height))
  shot.width = Math.max(1, Math.round(world.width * scale))
  shot.height = Math.max(1, Math.round(world.height * scale))
  const ctx = shot.getContext('2d')
  if (!ctx) return false
  render()
  ctx.drawImage(world, 0, 0, shot.width, shot.height)
  const image = shot.toDataURL('image/jpeg', 0.73)
  if (!image.startsWith('data:image/jpeg;base64,') || image.length > 85000) return false
  return image
}
export function photoUI(c, day, l, manage = false) {
  const image = c.photos?.[day]
  if (!Number.isInteger(day) || !image || !/^data:image\/jpeg;base64,[A-Za-z0-9+/=]+$/.test(image))
    return ''
  const label = l('Departure photo', '离港留影') + ' · ' + l('Duty ', '班次 ') + day
  return (
    '<figure class="flightPrint"><img alt="' +
    label +
    '" src="' +
    image +
    '"><figcaption>' +
    label +
    '</figcaption>' +
    (manage
      ? '<details><summary>' +
        l('Manage photo', '管理照片') +
        '</summary><button data-go="dropPrint:' +
        day +
        '" class="line">' +
        l('Delete this photo', '删除这张照片') +
        '</button></details>'
      : '') +
    '</figure>'
  )
}
