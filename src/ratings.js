export const projectCount = (c) =>
  new Set([
    ...c.bought,
    ...(c.tenant ? ['tenant'] : []),
    ...(c.works ? [c.works] : []),
    ...Object.keys(c.facilities || {}),
  ]).size
export const categories = (c) => [
  ...(c.quality || [3.5, 3.5]),
  Math.min(5, 3 + projectCount(c) * 0.36),
]
export const stars = (c) => Math.round((categories(c).reduce((a, b) => a + b, 0) * 10) / 3) / 10
