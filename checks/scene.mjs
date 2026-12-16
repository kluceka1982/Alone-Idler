import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import save from './save.json' with { type: 'json' }

const record = process.argv.includes('--record')
const dir = 'checks/coast'
const cases = [
  // Name, elapsed seconds, sweep seconds, charge, lens, pointer
  ['sonne', 990, 0, 100, 0],
  ['regen', 90, 7, 100, 2],
  ['nebel', 630, 14, 100, 5],
  ['nacht', 270, 21, 100, 2],
  ['aus', 270, 28, 0, 2],
  ['parallaxe', 900, 31, 100, 5, true],
]
const server = await createServer({
  server: { host: '127.0.0.1', port: 0 },
  plugins: [{
    name: 'scene-check',
    transform(code, id) {
      if (!id.endsWith('/src/main.js')) return
      return `
        import { Application } from 'pixi.js'
        const init = Application.prototype.init
        Application.prototype.init = async function(options) {
          await init.call(this, { ...options, autoStart: false })
          window.app = this
        }
      ` + code + '\nwindow.gameState = state'
    },
  }],
})
await server.listen()
let browser
try {
  browser = await chromium.launch({ channel: 'chrome', args: ['--enable-precise-memory-info'] })
  await mkdir(dir, { recursive: true })
  const results = { chrome: browser.version() }
  for (const [name,width,height] of [['desktop',1440,900],['mobile',390,844]]) {
    const mobile = name === 'mobile'
    const page = await browser.newPage({ viewport: {width,height}, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 3 : 1 })
    page.on('pageerror', console.error)
    await page.addInitScript(data => {
      Date.now = () => data.savedAt
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(data))
    },save)
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(() => window.app && window.gameState)
    await page.evaluate(async data => {
      await document.fonts.ready
      await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))
      if (JSON.stringify(gameState) !== JSON.stringify(data)) throw Error('Save mismatch')
      app.ticker.maxFPS = 0
      app.ticker.speed = 0
      app.ticker.update(performance.now())
    },save)
    let previous = 0
    for (const [key,elapsed,time,light,lens,move] of cases) {
      const png = await page.evaluate(([elapsed,delta,light,lens,move]) => {
        Object.assign(gameState,{ elapsed: elapsed*1000, light })
        gameState.levels.lens = lens
        if (move) app.canvas.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',bubbles:true}))
        app.ticker.speed = delta*10
        app.ticker.update(app.ticker.lastTime+100)
        return app.canvas.toDataURL().split(',')[1]
      },[elapsed,time-previous,light,lens,move])
      previous = time
      const file = dir+'/'+name+'-'+key+'.png'
      const bytes = Buffer.from(png,'base64')
      if (record) await writeFile(file,bytes)
      else if (!bytes.equals(await readFile(file))) {
        console.error('Mismatch:',file)
        process.exitCode = 1
      } else console.log('OK',file)
    }
    results[name] = await page.evaluate(async () => {
      gameState.elapsed = 90000
      app.ticker.speed = 1
      app.ticker.maxFPS = 24
      const samples = []
      let last, start, heap
      await new Promise(resolve => {
        app.ticker.add(() => { start = performance.now() },null,100)
        app.ticker.add(() => {
          const end = performance.now()
          if (last) samples.push([end-last,end-start])
          last = end
          if (samples.length === 12) heap = performance.memory.usedJSHeapSize
          if (samples.length === 84) resolve()
        },null,-100)
        app.start()
      })
      app.stop()
      const stats = i => {
        const times = samples.slice(12).map(row => row[i]).sort((a,b)=>a-b)
        return { mean: times.reduce((a,b)=>a+b)/times.length, p95: times[Math.ceil(times.length*.95)-1] }
      }
      return { intervalMS: stats(0), renderMS: stats(1), heapBytes: [heap,performance.memory.usedJSHeapSize] }
    })
    await page.close()
  }
  console.log(results)
  if (record) await writeFile(dir+'/metrics.json',JSON.stringify(results,null,2)+'\n')
} finally {
  await browser?.close()
  await server.close()
}


