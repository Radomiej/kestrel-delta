const $ = (id) => document.getElementById(id),
  canvas = $('world'),
  screenCtx = canvas.getContext('2d'),
  map = document.createElement('canvas'),
  pi = Math.PI,
  tau = 2 * pi
map.width = 2600
map.height = 2200
let c = map.getContext('2d'),
  W,
  H,
  Z,
  mode = 'menu',
  p,
  units,
  shots,
  fx,
  time,
  score,
  keys = {},
  stick,
  muted = false,
  flash = 0,
  tip = '',
  ttl = 0
function resize() {
  W = innerWidth
  H = innerHeight
  let d = Math.min(2, devicePixelRatio)
  canvas.width = W * d
  canvas.height = H * d
  screenCtx.setTransform(d, 0, 0, d, 0, 0)
  Z = Math.min(1.45, Math.max(0.65, Math.min(W / 900, H / 610)))
}
onresize = resize
resize()
const rect = (x, y, w, h, col) => {
  c.fillStyle = col
  c.fillRect(x, y, w, h)
}
function oval(x, y, r, col, h = r) {
  c.beginPath()
  c.ellipse(x, y, r, h, 0, 0, tau)
  c.fillStyle = col
  c.fill()
}
function ring(x, y, r, col, w = 2) {
  c.strokeStyle = col
  c.lineWidth = w
  c.beginPath()
  c.arc(x, y, r, 0, tau)
  c.stroke()
}
function poly(color, ...a) {
  c.fillStyle = color
  c.beginPath()
  for (let i = 0; i < a.length; i += 2) c.lineTo(a[i], a[i + 1])
  c.closePath()
  c.fill()
}
function label(s, x, y, size, color = '#fff', align = 'center') {
  c.fillStyle = color
  c.font = '900 ' + size + 'px Arial'
  c.textAlign = align
  c.textBaseline = 'middle'
  c.fillText(s, x, y)
}
function local(x, y, a, f) {
  c.save()
  c.translate(x, y)
  c.rotate(a)
  f()
  c.restore()
}
let seed = 47
const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647
const home = { x: 1250, y: 1690 },
  bases = [
    [1760, 1330],
    [620, 1020],
    [1410, 520],
  ],
  yellow = '#ffcd38'
function palm(x, y) {
  local(x, y, 0, () => {
    oval(-9, 6, 21, '#22392965', 9)
    local(-14, 6, 0, () => {
      for (let i = 0; i < 6; i++) {
        c.rotate(pi / 3)
        poly('#162e353a', 0, 0, 16, -4, 25, 7, 10, 3)
      }
    })
    poly('#76502d', -3, 0, 3, 0, 7, -33, 3, -33)
    c.translate(4, -32)
    c.rotate(rand() * 6)
    for (let i = 0; i < 8; i++) {
      c.rotate(0.79)
      let v = 18 + rand() * 12
      poly(i % 2 ? '#236348' : '#42843d', 0, 0, v * 0.65, -6, v, 3, v * 0.5, 4)
      poly('#b2c842', 0, 0, v * 0.6, -6, v, 3)
    }
  })
}
function block(x, y, w, h, z, col) {
  rect(x - z * 0.65, y + 7, w + z * 0.65, h, '#142d3055')
  rect(x, y - z, w, h + z, '#41494a')
  rect(x, y - z, w, h, col)
  rect(x, y - z, w, 3, '#fff7bd99')
  rect(x + w - 4, y - z, 4, h, '#222b3544')
  for (let i = 4; i < w - 3; i += 8) rect(x + i, y - z + h, 3, z, '#14232944')
}
function terrain(level) {
  c = map.getContext('2d')
  seed = 47 * level
  rect(0, 0, 2600, 2200, ['', '#107b93', '#0f8b8b', '#245777'][level])
  for (let i = 0; i < 7500; i++) {
    let x = rand() * 2600,
      y = rand() * 2200
    poly(i % 2 ? '#55e4d710' : '#0833670d', x, y, x + rand() * 170, y - 50, x + 80, y + 30)
    rect(x, y, rand() * 17, 1, '#aefffa55')
  }
  for (let [x, y, r] of [
    [1250, 1690, 207],
    ...bases.map(([x, y], i) => [x, y, 324 + i * 22]),
    ...reefs.filter(([x, y]) => bases.every(([a, b]) => Math.hypot(a - x, b - y) > 495)),
  ]) {
    let pts = Array.from({ length: 44 }, (_, i) => {
      let a = (tau * i) / 44,
        v = r * (0.92 + rand() * 0.16 + 0.08 * Math.sin(5 * a))
      return [Math.cos(a) * v, Math.sin(a) * v * 0.78]
    })
    for (let [k, d, col] of [
      [1.28, 0, '#159ea8'],
      [1.16, 0, '#27bdb7'],
      [1.06, 0, '#8de6da'],
      [1.02, 0, '#e5fff2'],
      [1, 0, '#f5d399'],
      [0.92, -4, '#a5895e'],
      [0.91, -17, ['', '#88a744', '#d7ad62', '#698447'][level]],
    ])
      poly(col, ...pts.flatMap(([u, v]) => [x + u * k, y + d + v * k]))
    for (let i = 0; i < 125; i++) {
      let a = rand() * tau,
        b = rand() * r * 0.8,
        u = x + b * Math.cos(a),
        v = y - 12 + b * 0.74 * Math.sin(a)
      poly(i % 2 ? '#c6c95168' : '#50843a4f', u, v, u + 44, v - 20, u + 27, v + 22)
    }
    if (r > 200) {
      rect(x - 137, y - 107, 274, 206, '#b1aa84')
      rect(x - 124, y - 93, 248, 180, '#797e71')
      rect(x - 113, y - 80, 226, 154, '#949887')
      for (let j = -110; j < 110; j += 22) rect(x + j, y + 55, 12, 3, '#f5eac5')
      block(x - 112, y - 65, 60, 45, 24, '#c4c5ac')
      rect(x - 104, y - 80, 22, 12, '#586666')
      block(x + 62, y - 61, 41, 26, 17, '#ae6240')
      block(x + 58, y + 12, 51, 25, 15, '#505f51')
      block(x - 95, y + 23, 27, 22, 13, '#c48746')
    }
    for (let i = 0; i < r / 4; i++) {
      let a = rand() * tau,
        b = r * (r > 200 ? 0.66 + rand() * 0.22 : rand() * 0.77),
        u = x + b * Math.cos(a),
        v = y + b * 0.72 * Math.sin(a)
      if (r > 200 && Math.abs(u - x) < 150 && Math.abs(v - y) < 118) continue
      if (i % 3) palm(u, v)
      else {
        poly('#545a52', u - 20, v, u - 8, v - 24, u + 9, v - 27, u + 19, v - 4, u, v + 5)
        poly('#a3a283', u - 20, v, u - 8, v - 24, u + 9, v - 27, u, v - 10)
      }
    }
  }
  decorateMap(level)
  oval(home.x, home.y, 53, '#344751')
  ring(home.x, home.y, 48, yellow, 4)
  label('H', home.x, home.y, 58, yellow)
  c = screenCtx
}
function heli(x, y, a, id = paintId, preview = false) {
  const scheme = liveries[id],
    stripe = scheme.trim
  const lift = preview ? 0 : altitude,
    bank = preview ? 0 : p.bank,
    spin = preview ? 0.48 : p.rotor

  local(x - 16 * lift, y + 43 * lift, a, () => {
    oval(0, 0, 17, '#09233566', 49)
    rect(-42, -6, 84, 12, '#09233566')
  })
  local(x, y + 3 * Math.sin((time || 0) * 5) * lift, a, () => {
    let scale = 0.73 + 0.27 * lift
    c.scale(scale * (1 - 0.09 * Math.abs(bank)), scale)
    c.transform(1, 0, bank * 0.09, 1, 0, 0)
    poly('#253038', -10, 15, -4, 71, 4, 71, 10, 15)
    rect(-3, 38, 6, 8, stripe)
    rect(-19, 57, 38, 6, '#323c40')
    rect(-3, 59, 6, 16, '#111f28')
    for (let i of [-1, 1]) {
      c.save()
      c.scale(i, 1)
      poly('#1f2c33', 9, -10, 43, 0, 42, 12, 10, 10)
      rect(21, -3, 6, 13, stripe)
      rect(31, -12, 10, 29, '#142733')
      rect(32, -10, 6, 22, scheme.hull)
      rect(31, -9, 10, 5, stripe)
      rect(11, -15, 11, 39, '#34434a')
      rect(12, -13, 6, 29, scheme.hull)
      rect(13, 17, 7, 10, '#17252c')
      if (fleet.gun > 1) {
        rect(10, -38 - fleet.gun, 4, 22, '#1c3038')
        rect(11, -38 - fleet.gun, 2, 6, stripe)
        if (fleet.gun >= 4) rect(16, -39, 3, 23, '#0e202e')
      }
      if (fleet.armor > 1) {
        poly(scheme.shade, 15, -18, 23, -12, 24, 16, 15, 23)
        for (let j = 1; j < fleet.armor; j++) rect(16, -11 + j * 5, 6, 2, stripe)
      }
      if (fleet.rocket > 1) {
        rect(40, -13, 7, 28, '#172a35')
        rect(41, -10, 5, 21, scheme.hull)
        for (let j = 1; j < fleet.rocket; j++) rect(41, -12 + j * 5, 5, 2, stripe)
      }
      c.restore()
    }
    poly('#182c39', -15, -22, -9, -41, 0, -48, 10, -41, 16, -22, 14, 24, 0, 37, -14, 24)
    poly(scheme.hull, -14, -21, -8, -39, 0, -45, 10, -38, 14, -20, 11, 22, 0, 32, -12, 21)
    poly(scheme.shade, 0, -44, 11, -37, 14, -20, 11, 22, 0, 32)
    poly('#102436', -12, -19, -7, -37, 6, -37, 12, -19, 8, -9, -8, -9)
    poly('#4890ad', -10, -22, -6, -35, 1, -35, -5, -22)
    rect(-11, -20, 22, 3, '#232e32')
    rect(-2, -36, 3, 21, '#222b30')
    rect(-7, -41, 14, 4, stripe)
    local(0, 0, spin, () => {
      ring(0, 0, 63, '#ffffff27')
      for (let i = 0; i < 4; i++) {
        c.rotate(pi / 2)
        rect(0, -3, 66, 5, '#0e1e28bb')
        rect(58, -3, 7, 5, stripe)
        poly('#dae8de24', 0, 0, 65, 2, 63, 15)
      }
    })
    oval(0, 0, 7, '#131f26')
    oval(0, -1, 4, '#aaa98a')
  })
}
function enemy(u) {
  let { x, y, h, r } = u
  if (h <= 0) {
    if (u.kind === 'troop') return
    oval(x, y, 32, '#24221d9c', 18)
    for (let j = 0; j < 6; j++) oval(x - 20 + j * 7, y + Math.sin(j * 4) * 10, 10, '#464038')
    return
  }
  if (u.boss) return fortress(u)
  if (u.kind) return drawArmor(u)
  if (r) {
    block(x - 36, y - 14, 72, 48, 30, '#d7cdb5')
    rect(x - 36, y + 5, 72, 7, '#ab3a28')
    rect(x - 12, y + 15, 24, 19, '#28343a')
    rect(x - 6, y - 54, 12, 36, '#374041')
    local(x, y - 48, 0.4 * Math.sin(time * 2), () => {
      oval(0, 0, 31, '#4e5962', 17)
      oval(0, -6, 32, '#f7f3dd', 16)
      oval(0, -8, 26, '#aaaeb0', 11)
      poly('#494947', -12, -5, 0, -29, 12, -5, 0, -23)
      oval(0, -28, 4, '#fb4536')
    })
  } else {
    oval(x, y, 25, '#313b37')
    ring(x, y, 19, '#877453', 5)
    local(x, y, Math.atan2(p.y - y, p.x - x), () => {
      for (let j of [-7, 4]) rect(0, j, 34, 4, '#253239')
      rect(-11, -12, 25, 24, '#b24a35')
      rect(-9, -10, 19, 17, '#ec8051')
    })
  }
  let v = y - (r ? 96 : 37)
  gauge(x, v, r ? 78 : 50, h / u.max, false)
  if (r) label('◆', x, v - 14, 18, '#ff4834')
}
try {
  muted = localStorage.getItem('kestrel.muted') === '1'
} catch {}
const rotor = new Audio('rotor.wav'),
  sounds = {
    launch: new Audio('launch.wav'),
    clear: new Audio('clear.wav'),
    lock: new Audio('lock.wav'),
    boom: new Audio('boom.wav'),
    gun: new Audio('gun.wav'),
  }
rotor.loop = true
rotor.volume = 0.19
let lastBoom = -100
const voices = new Set()
const channels = new Map()
function audio(n) {
  if (muted || document.hidden || voices.size > 14) return
  if (n === 'boom' && performance.now() - lastBoom < 95) return
  if (n === 'boom') lastBoom = performance.now()
  if (!channels.has(n)) channels.set(n, [sounds[n]])
  let pool = channels.get(n)
  let a = pool.find((channel) => !voices.has(channel))
  if (!a) {
    if (pool.length >= 5) return
    a = sounds[n].cloneNode()
    pool.push(a)
  }
  if (a.currentTime > 0) a.currentTime = 0
  a.volume = { boom: 0.23, gun: 0.17, lock: 0.53, launch: 0.67, clear: 0.58 }[n]
  voices.add(a)
  a.onended = () => voices.delete(a)
  a.play().catch(a.onended)
}
function sync(reset = true) {
  $('tools').hidden = false
  if (mode === 'flight' && !muted) rotor.play().catch(() => {})
  else rotor.pause()
  $('sound').innerHTML =
    '<svg viewBox="0 0 24 24"><path d="M2 9H6L12 4V20L6 15H2Z"/><path fill="none" stroke="white" stroke-width="2" d="' +
    (muted ? 'M15 8L22 16M22 8L15 16' : 'M15 8Q19 12 15 16M18 5Q25 12 18 19') +
    '"/></svg>'
  for (let id of ['rocket', 'auto', 'pause']) $(id).hidden = mode !== 'flight'
  $('tools').className = mode === 'flight' ? 'flight' : ''
  $('cover').hidden = !['menu', 'help', 'map'].includes(mode)
  $('menu').hidden = mode !== 'menu'
  $('panel').hidden = mode === 'menu' || mode === 'flight'
  if (reset) {
    keys = {}
    stick = null
  }
}
$('sound').onclick = () => {
  muted = !muted
  try {
    localStorage.setItem('kestrel.muted', muted ? '1' : '0')
  } catch {}
  if (muted) {
    for (let a of voices) a.pause()
    voices.clear()
  }
  sync(false)
}
$('full').onclick = () =>
  document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.()
if (!document.fullscreenEnabled) $('full').hidden = true
function dialog(m, title, msg, button, action) {
  $('panel').dataset.mode = m
  $('extra').hidden = true
  $('back').textContent = 'MENU GŁÓWNE'
  mode = m
  sync()
  $('heading').textContent = title
  $('details').innerHTML = msg
  $('ok').textContent = button
  $('ok').onclick = action
  $('back').hidden = m === 'help'
}
function menu() {
  mode = 'menu'
  sync()
  refreshMenu()
}
$('back').onclick = menu
$('home').onclick = () => hangar(() => {})
const instructions =
  'Wykonaj zadanie i wróć na lądowisko <b>H</b>. Możesz tam też naprawić kadłub podczas misji.<br><br><b>WASD / strzałki</b> lub przeciągnięcie palcem sterują lotem. Działko strzela samo. Na Atolu utrzymaj się w zielonym kręgu przez 1,6 s. <b>Spacja</b> wystrzeliwuje rakietę.<br><br><b>Auto (F)</b> przejmuje lot i ostrzał. Ruch przywraca ręczne sterowanie.'
$('help').onclick = () => dialog('help', 'Sterowanie', instructions, 'WRÓĆ', menu)
function pauseGame() {
  if (mode === 'flight' && !finish)
    dialog('pause', 'Pauza', instructions, 'WZNÓW', () => {
      mode = 'flight'
      sync()
    })
  else if (mode === 'pause') $('ok').click()
}
$('pause').onclick = pauseGame
document.onvisibilitychange = () => {
  if (document.hidden && mode === 'flight') pauseGame()
}
onblur = () => {
  keys = {}
  stick = null
}
const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y),
  angle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x),
  regionNames = ['', 'Delta', 'Atol', 'Bastion']
let region,
  auto = false
function pilot(b) {
  if (b && mode === 'flight') p.assisted = true
  if (auto !== b && region === 1) ttl = 0
  auto = b
  $('auto').classList.toggle('on', b)
  $('auto').setAttribute('aria-pressed', b)
}
$('auto').onclick = () => pilot(!auto)
function notify(s) {
  tip = s
  ttl = 2.4
}
onkeydown = (e) => {
  if (e.code === 'Escape' && !e.repeat) {
    if (mode === 'map' || mode === 'help' || mode === 'end') menu()
    else pauseGame()
  }
  if (mode !== 'flight' || finish) return
  if (e.code === 'KeyF' && !e.repeat) pilot(!auto)
  if (e.code === 'Space') {
    e.preventDefault()
    launch()
  }
  keys[e.code] = 1
}
onkeyup = (e) => delete keys[e.code]
canvas.onpointerdown = (e) => {
  if (mode !== 'flight' || finish) return
  if (region === 1) ttl = 0
  canvas.setPointerCapture(e.pointerId)
  stick = { id: e.pointerId, x: e.clientX, y: e.clientY, a: 0, b: 0 }
  pilot(false)
}
canvas.onpointermove = (e) => {
  if (stick?.id === e.pointerId) {
    stick.a = e.clientX - stick.x
    stick.b = e.clientY - stick.y
  }
}
canvas.onlostpointercapture = (e) => {
  if (stick?.id === e.pointerId) stick = null
}
function plate(x, y, w, h, col = '#061d28eb') {
  c.fillStyle = col
  c.beginPath()
  c.roundRect(x, y, w, h, 5)
  c.fill()
}
function gauge(x, y, w, q, friendly) {
  let h = w >= 78 ? 10 : 6
  plate(x - w / 2 - 4, y - 3, w + 8, h + 6, '#2a170de6')
  rect(x - w / 2, y, w, h, '#5a4230')
  rect(
    x - w / 2,
    y,
    w * Math.max(0, q),
    h,
    friendly ? (q > 0.6 ? '#75cf53' : q > 0.3 ? '#e0a52e' : '#d2432c') : '#ee6042',
  )
  rect(x - w / 2, y, w * Math.max(0, q), 2, '#ffffff55')
}
