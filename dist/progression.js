// Paint changes the airframe only. No billing SDK, network calls or payment details.
const liveries = {
  delta: { name: 'Delta', hull: '#858963', shade: '#454f42', trim: '#ffcd38', stars: 0 },
  tide: { name: 'Laguna', hull: '#36c6bf', shade: '#075363', trim: '#f0ffff', stars: 3 },
  ice: { name: 'Polarny', hull: '#fcfcff', shade: '#7498bd', trim: '#2cf8ff', stars: 6 },
  ace: { name: 'As', hull: '#ffd66c', shade: '#b67527', trim: '#f9ffff', stars: 9 },
  ember: { name: 'Żar', hull: '#ff572c', shade: '#9d1c24', trim: '#ffef9f', demo: true },
}
const medalsTotal = () => savedStars.reduce((a, b) => a + b, 0)
const mark = () => fleet.gun + fleet.rocket + fleet.armor - 2
const badge = () => 'MK ' + String(mark()).padStart(2, '0')
const profileKey = 'kestrel.paint.v1'
let ownedDemo = false,
  paintId = 'delta'
const available = (id) => (liveries[id].demo ? ownedDemo : liveries[id].stars <= medalsTotal())
try {
  const saved = JSON.parse(localStorage.getItem(profileKey))
  ownedDemo = saved?.demo === true
  if (saved && Object.hasOwn(liveries, saved.id) && available(saved.id)) paintId = saved.id
} catch {}
function equip(id) {
  if (!available(id)) return
  paintId = id
  try {
    localStorage.setItem(profileKey, JSON.stringify({ id, demo: ownedDemo }))
  } catch {}
  audio('lock')
}
function progressHint() {
  const next = Object.values(liveries).find((l) => l.stars > medalsTotal())
  return next ? 'Następny kolor · ' + next.name + '  /  ' + next.stars + ' ★' : 'Komplet kolorów za ★'
}
function previewMarkup(id) {
  const color = liveries[id]
  return (
    '<div class="blueprint"><canvas id="model" width="300" height="210" aria-label="Podgląd śmigłowca"></canvas><div><b style="color:' +
    color.trim +
    '">KESTREL  /  ' +
    badge() +
    '</b><strong>' +
    color.name +
    '</strong><small>★ ' +
    medalsTotal() +
    ' / 9 odznak</small></div></div>'
  )
}
function previewModel(id) {
  const ctx = $('model').getContext('2d')
  const previous = c
  try {
    c = ctx
    c.scale(1.75, 1.75)
    heli(87, 63, -1.05, id, true)
  } finally {
    c = previous
  }
}
function paintShop(dialog, back) {
  let selected = paintId,
    confirmed = false
  function render() {
    const item = liveries[selected],
      demo = item.demo && !ownedDemo,
      locked = !available(selected),
      active = selected === paintId
    dialog.innerHTML =
      '<header><strong>MALOWANIA</strong><span class="stock">★ ' +
      medalsTotal() +
      ' / 9</span></header>' +
      previewMarkup(selected) +
      '<div class="paints">' +
      Object.entries(liveries)
        .map(
          ([id, l]) =>
            '<button aria-pressed="' +
            (selected === id) +
            '" data-paint="' +
            id +
            '"><i style="background:linear-gradient(120deg,' +
            l.hull +
            ' 45%,' +
            l.trim +
            ' 45% 58%,' +
            l.shade +
            ' 58%)"></i>' +
            l.name +
            '<small>' +
            (id === paintId ? 'Aktywne' : available(id) ? 'Własne' : l.demo ? 'Demo' : l.stars + ' ★') +
            '</small></button>',
        )
        .join('') +
      '</div>' +
      '<div class="offer" aria-live="polite">' +
      (demo
        ? '<b>Symulacja zakupu · 8,99 zł</b><small>Przykładowa cena. Nie pobieramy opłat. Zmienisz tylko wygląd maszyny.</small>'
        : confirmed
          ? '<b>Przyznano malowanie „Żar”</b><small>Tryb demo · pobrano 0 zł. Kolory zapisują się w tej przeglądarce.</small>'
          : locked
            ? '<b>Zdobywaj odznaki w misjach</b><small>Odblokujesz to malowanie przy ' +
              item.stars +
              ' odznakach.</small>'
            : '<b>' + item.name + '</b><small>Malowanie nie zmienia statystyk maszyny.</small>') +
      '</div>' +
      '<button id="confirmPaint" ' +
      (active || (!demo && locked) ? 'disabled' : '') +
      '>' +
      (demo ? 'SYMULUJ ZAKUP · 0 ZŁ' : active ? 'AKTYWNE' : locked ? 'ZABLOKOWANE' : 'ZASTOSUJ') +
      '</button><button id="garage">WRÓĆ DO HANGARU</button>'
    previewModel(selected)
    for (const btn of dialog.querySelectorAll('[data-paint]'))
      btn.onclick = () => {
        confirmed = false
        selected = btn.dataset.paint
        render()
        dialog.querySelector('[data-paint="' + selected + '"]').focus({ preventScroll: true })
      }
    $('garage').onclick = back
    $('confirmPaint').onclick = () => {
      if (demo) {
        ownedDemo = true
        confirmed = true
      }
      equip(selected)
      render()
    }
  }
  render()
}

// A personal best only counts if the player flew the entire sortie.
let manualTimes = [0, 0, 0, 0]
try {
  const data = JSON.parse(localStorage.getItem('kestrel.manual.v1'))
  if (Array.isArray(data))
    manualTimes = manualTimes.map((_, i) => (Number.isFinite(data[i]) && data[i] > 0 ? data[i] : 0))
} catch {}
function recordFlight(level, seconds) {
  if (manualTimes[level] && manualTimes[level] <= seconds) return false
  manualTimes[level] = seconds
  try {
    localStorage.setItem('kestrel.manual.v1', JSON.stringify(manualTimes))
  } catch {}
  return true
}
function manualHint(n) {
  return manualTimes[n]
    ? 'Bez AUTO · ' + manualTimes[n].toFixed(1).replace('.', ',') + ' s'
    : 'Pierwsza wygrana bez AUTO · +60 cz.'
}
