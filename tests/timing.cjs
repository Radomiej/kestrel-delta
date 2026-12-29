// Real-time flight sample; rAF intervals are not GPU presentation timestamps.
const { chromium } = require('playwright')
;(async () => {
  const b = await chromium.launch(process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {})
  try {
    const t = await b.newPage({ viewport: { width: 390, height: 844 }, hasTouch: true })
    await t.goto(process.env.GAME_URL || 'http://127.0.0.1:8127/')
    await t.evaluate(() => {
      let last = null
      window.deltas = []
      requestAnimationFrame(function tick(now) {
        if (mode === 'flight') {
          if (last !== null) deltas.push(now - last)
          last = now
        } else last = null
        requestAnimationFrame(tick)
      })
    })
    await t.waitForTimeout(1200)
    await t.tap('#play')
    await t.waitForTimeout(400)
    await t.tap('#auto')
    await t.waitForFunction(() => mode === 'end', null, { timeout: 90000 })
    const frames = await t.evaluate(() => deltas)
    const sorted = frames.slice().sort((a, b) => a - b)
    console.log({
      browser: b.version(),
      frames: frames.length,
      meanFPS: (1000 * frames.length) / frames.reduce((sum, n) => sum + n, 0),
      p95_ms: sorted[Math.floor(sorted.length * 0.95)],
      max_ms: sorted.at(-1),
      over50ms: frames.filter((n) => n > 50.01).length,
    })
  } finally {
    await b.close()
  }
})().catch((err) => {
  console.error(err)
  process.exitCode = 1
})
