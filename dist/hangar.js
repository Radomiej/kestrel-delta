;(() => {
  const key = 'kestrel.fleet.v1'
  const regions = ['Delta', 'Atol', 'Bastion']
  const gear = [
    ['gun', 'Działko', 'Obrażenia na strzał'],
    ['armor', 'Pancerz', 'Wytrzymałość'],
    ['rocket', 'Rakiety', 'Obrażenia'],
  ]
  const f = (window.fleet = { region: 1, parts: 0, gun: 1, armor: 1, rocket: 1 })
  let stamp = Date.now(),
    income = 0,
    persistent = true
  try {
    const data = JSON.parse(localStorage.getItem(key))
    if (data) {
      for (const k in f) {
        const max = k === 'region' ? 3 : k === 'parts' ? Number.MAX_SAFE_INTEGER : 5
        if (Number.isSafeInteger(data[k])) f[k] = Math.min(max, Math.max(f[k], data[k]))
      }
      if (Number.isSafeInteger(data.stamp)) stamp = Math.min(stamp, data.stamp)
    }
  } catch {
    persistent = false
  }
  function save() {
    try {
      localStorage.setItem(key, JSON.stringify({ ...f, stamp }))
    } catch {
      persistent = false
    }
  }
  function collect() {
    const elapsed = Math.floor((Date.now() - stamp) / 60000)
    if (elapsed < 1) return
    const n = Math.min(120, elapsed) * f.region
    income += n
    f.parts += n
    stamp += elapsed * 60000
    save()
    if (dialog.open && !dialog.querySelector('#garage')) draw()
  }
  window.earn = (n) => {
    if (Number.isSafeInteger(n) && n > 0) {
      f.parts += n
      save()
    }
  }
  window.conquer = (level) => {
    collect()
    f.region = Math.min(3, Math.max(f.region, level + 1))
    save()
  }
  const styles = document.createElement('style')
  styles.textContent = `
  #bay{width:min(490px,96vw);max-width:96vw;max-height:96dvh;overflow:auto;box-sizing:border-box;padding:clamp(14px,4vw,27px);color:white;background:linear-gradient(#0b2b3df7,#041a27f2),url(carbon.png);border:1px solid #456574;border-top:4px solid #ffca32;border-radius:7px}
  #bay, #bay * {touch-action:pan-y}
  #bay::backdrop{background:#031826c7;backdrop-filter:blur(7px)}
  #bay header, #bay .unit, #bay .flow, #bay .stock{display:flex;align-items:center;gap:12px}
  #bay header, #bay .flow{justify-content:space-between}
  #bay strong{font:900 italic clamp(23px,6vw,34px) Arial;letter-spacing:-.04em}
  #bay .stock{color:#ffcb35;gap:6px;white-space:nowrap;font:bold 16px monospace}
  #bay .flow{font:bold 12px monospace;letter-spacing:.04em;text-transform:uppercase;gap:5px;margin:20px 0}
  #bay .flow span{padding:10px 0;flex:1;text-align:center;background:#cbeaff0a;color:#90abba;border-bottom:3px solid #405463}
  #bay .flow .done{border-color:#6cd8ba;color:#6cd8ba}
  #bay .flow .here{border-color:#ffca32;color:#ffca32;background:#ffca3212}
  #bay .unit{padding:14px 0;border-top:1px solid #abc8d32e}
  #bay small{display:block;color:#a8c1cc;font:13px/1.5 Arial}
  #bay .level{display:flex;gap:4px;margin-top:6px}
  #bay i{width:18px;height:4px;background:#375263}
  #bay i.on{background:#7de3c3}
  #bay .unit>svg{width:31px;height:31px;color:#dcf2fa}
  #bay .unit button{margin-left:auto;background:#ffca32;color:#081e2b;min-width:100px;border:0;font:900 14px Arial;letter-spacing:0}
  #bay .unit button:disabled{background:#203b4b;color:#b1cad6;cursor:default}
  #bay .unit button small{color:inherit;font:bold 10px Arial;text-transform:uppercase;letter-spacing:1px}
  #bay .note{text-align:center;margin:10px 0 15px}
  #bay .note b{color:#7de3c3}
  #bay .leave{width:100%}
  @media(max-width:385px){#bay .unit>svg{display:none}#bay .unit{gap:4px}#bay .unit button{min-width:85px}}
  @media(max-height:500px){#bay{padding:10px 16px}#bay .unit{padding:5px 0}#bay .flow,#bay .note{margin:5px 0}#bay .flow span{padding:4px}#bay strong{font-size:22px}}
  `
  document.head.append(styles)
  const dialog = document.createElement('dialog')
  dialog.id = 'bay'
  dialog.setAttribute('aria-label', 'Hangar')
  document.body.append(dialog)
  function draw() {
    dialog.innerHTML = `
    <header><strong>HANGAR</strong><div class="stock">${icon('parts')} ${f.parts}</div></header>
    ${previewMarkup(paintId)}
    <div class="flow">${regions.map((r, i) => '<span class="' + (savedStars[i + 1] > 0 ? 'done' : i + 1 === f.region ? 'here' : '') + '">' + (savedStars[i + 1] > 0 ? '✓ ' : '0' + (i + 1) + ' ') + r + '</span>').join('')}</div>
    ${gear
      .map(([k, name, info]) => {
        const level = f[k],
          cost = level * 40,
          step = { gun: 4, armor: 35, rocket: 45 }[k],
          stat = { gun: 9, armor: 100, rocket: 85 }[k] + (level - 1) * step
        return `<div class="unit">${icon(k, 28)}
      <div>${name} · ${level}<small><span class="sr">${info}</span>${stat}${level < 5 ? ' → ' + (stat + step) : ''}</small><div class="level">${[1, 2, 3, 4, 5].map((i) => '<i class="' + (i <= level ? 'on' : '') + '"></i>').join('')}</div></div>
      <button aria-label="Ulepsz: ${name}, ${cost} części" data-k="${k}" ${level >= 5 || f.parts < cost ? 'disabled' : ''}>${level >= 5 ? 'MAKS.' : icon('up', 17) + cost + icon('parts', 15)}</button></div>`
      })
      .join('')}
    <small class="note"><b>${progressHint()}</b><br>${income ? '+' + income + ' · ' : ''}${icon('clock', 14)} ${f.region} ${icon('parts', 14)}/min · 2 h offline${persistent ? '' : '<br>Brak zapisu lokalnego'}</small>
    <div class="bayActions"><button id="paint">${icon('paint')} Kolory</button><button class="leave">${icon('back')} Wróć</button></div>`
    previewModel(paintId)
    dialog
      .querySelectorAll('.level i.on')
      .forEach((el, i) => el.style.setProperty('--delay', (i % 5) * 55 + 'ms'))
    $('paint').onclick = () => paintShop(dialog, draw)
    dialog.querySelector('.leave').onclick = () => dialog.close()
    for (const btn of dialog.querySelectorAll('[data-k]'))
      btn.onclick = () => {
        const k = btn.dataset.k,
          cost = f[k] * 40
        if (f[k] >= 5 || f.parts < cost) return
        f.parts -= cost
        f[k]++
        save()
        draw()
        audio('lock')
        dialog.querySelector('.blueprint').classList.add('riseMark')
        dialog
          .querySelector('[data-k="' + k + '"]')
          .closest('.unit')
          .classList.add('upgraded')
      }
  }
  dialog.onkeydown = (e) => e.stopPropagation()
  window.hangar = (callback) => {
    collect()
    draw()
    dialog.onclose = () => {
      income = 0
      if (typeof callback === 'function') callback()
    }
    dialog.showModal()
  }
  collect()
  save()
  setInterval(collect, 15000)
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) collect()
  })
})()
