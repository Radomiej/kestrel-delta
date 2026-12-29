const paths = {
  radar: 'M3 8a12 12 0 0 0 13 13l4-4L7 4Z M13 11l6-6m-2 0a2 2 0 1 0 4 0 2 2 0 1 0-4 0M9 19l-3 3h12',
  rescue: 'M12 2a10 10 0 1 0 .01 0M12 7v10M7 12h10',
  target: 'M12 4a8 8 0 1 0 .01 0M12 1v6m0 10v6M1 12h6m10 0h6M10 12h4',
  pad: 'M3 3h18v18H3zM9 7v10m6-10v10M9 12h6',
  gun: 'M3 19V9l3-6 3 6v10zm0-4h6M14 19V9l3-6 3 6v10zm0-4h6M3 22h6m5 0h6',
  rocket: 'M6 13 16 3l6-1-1 6-10 10zm1-1H2l5-5h5m0 10v5l5-5v-5M6 18l-4 4',
  armor: 'M12 2l9 4v5q0 7-9 11Q3 18 3 11V6Z M12 6v11',
  parts: 'M7 3h10l5 9-5 9H7l-5-9zM8 12a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
  fire: 'M12 22c-9 0-11-9-5-15l1 5C13 8 11 4 13 2q6 4 5 10l2-3c5 7-2 13-8 13zm0-1q-4-1 0-7 5 5 0 7',
  clock: 'M12 6a8 8 0 1 0 .01 0M12 10v4l3 2M9 2h6m-3 0v4m6 2 2-2',
  base: 'M2 21V8l10-6 10 6v13zM6 21V11h12v10M6 15h12',
  paint: 'M2 4h15v7H2zM17 7h5v7H11v2M9 16h4v6H9z',
  up: 'M5 18l7-7 7 7M5 11l7-7 7 7',
  back: 'M11 5l-7 7 7 7M4 12h16',
  lock: 'M5 10h14v11H5zM8 10V6a4 4 0 0 1 8 0v4M12 14v3',
  pilot: 'M3 14v-3a9 9 0 0 1 18 0v3M4 11h16l-2 5-6 3-6-3zM8 13h8M3 13v4m18-4v4l-6 5',
  auto: 'M12 3 3 21l9-5 9 5zM12 10v6',
  map: 'M2 6l7-3 6 3 7-3v15l-7 3-6-3-7 3zM9 3v15m6-12v15',
  controls: 'M3 10q1-4 5-4h8q4 0 5 4l1 8q-1 3-4 1l-3-3H9l-3 3q-3 2-4-1zM6 11h4m-2-2v4m7-1h.1M18 10h.1',
  check: 'M4 12l5 5L20 6',
  wrench: 'M21 7a6 6 0 0 1-8 7l-8 8-3-3 8-8a6 6 0 0 1 7-8l-4 4 4 4z',
}
const icons = Object.fromEntries(Object.entries(paths).map(([k, v]) => [k, new Path2D(v)]))
const icon = (name, size = 21) =>
  '<svg class="symbol" width="' +
  size +
  '" height="' +
  size +
  '" style="width:' +
  size +
  'px;height:' +
  size +
  'px" viewBox="0 0 24 24" aria-hidden="true"><path d="' +
  paths[name] +
  '"/></svg>'
function glyph(name, x, y, size, color) {
  c.save()
  c.translate(x - size / 2, y - size / 2)
  c.scale(size / 24, size / 24)
  c.strokeStyle = color
  c.lineWidth = 2.2
  c.lineCap = 'round'
  c.lineJoin = 'round'
  c.stroke(icons[name])
  c.restore()
}
const flightIcon = ['', 'radar', 'rescue', 'armor']
for (let [id, type, text] of [
  ['missions', 'map', 'Misje'],
  ['help', 'controls', 'Sterowanie'],
  ['home', 'base', 'Hangar'],
  ['auto', 'auto', 'Auto'],
]) {
  const el = document.getElementById(id)
  el.innerHTML = icon(type) + text
}
