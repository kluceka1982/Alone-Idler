import { enterGameOnLoad } from './enterGame.mjs'
import { migrate } from '../src/game/state.js'
import { releases } from '../src/releases.js'
import { checkStudy } from './study.mjs'
import { checkWinter } from './winter.mjs'
import { checkAudio } from './audio.mjs'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { checkFrame, saveHashes } from './frame.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import save from './save.json' with { type: 'json' }

const record = process.argv.includes('--record')
// These reference frames deliberately pose an awake, idle keeper at night.
// The UI timer can otherwise put him to sleep between two stopped frames.
save.autoSleep = false
const dir = 'checks/evening'
const cases = [
  // Name, elapsed seconds, sweep seconds, charge, lens, pointer
  ['sonne', 990, 0, 100, 0],
  ['regen', 90, 7, 100, 2],
  ['nebel', 630, 14, 100, 5],
  ['nacht', 270, 21, 100, 2],
  ['aus', 270, 28, 0, 2],
  ['auswerfen', 75, 29, 80, 1, false, 'fish', 600],
  ['einholen', 85, 30, 80, 1, false, 'fish', 7400],
  ['ausholen', 125, 30.125, 80, 1, false, 'wood', 800],
  ['holz', 125, 30.25, 80, 1, false, 'wood', 1200],
  ['spaene', 125, 30.375, 80, 1, false, 'wood', 1400],
  ['wartung', 136, 30.5, 20, 1, false, 'light', 2600],
  ['pause', 150, 30.75, 80, 1, false, null, 0],
  ['parallaxe', 900, 31, 100, 5, true],
]
const server = await createServer({
  server: { host: '127.0.0.1', port: 0 },
  plugins: [{
    name: 'scene-check',
    // Historical PNGs and their sampling coordinates use the original grid.
    transformIndexHtml:html=>html.replace('<option value="4" selected>','<option value="4">'),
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
    const page = await browser.newPage({locale:'de-DE', viewport: {width,height}, isMobile: mobile, hasTouch: mobile, deviceScaleFactor: mobile ? 3 : 1 })
    await page.addInitScript(enterGameOnLoad)
    page.on('pageerror', console.error)
    await page.addInitScript(data => {
      window.audioNodes=0
      for(const method of ['createGain','createBiquadFilter','createBufferSource','createOscillator']) {
        const original=AudioContext.prototype[method]
        AudioContext.prototype[method]=function(...args) {
          window.audioNodes++
          return original.apply(this,args)
        }
      }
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
      // Check both halves of each scrolling texture, including translucent
      // fog. The last paint operation must not tint the repeated copy.
      const weather=app.stage.children.find(group=>group.label==='weather')
      const width=app.canvas.width
      // The hidden storm shelves also span two screens.
      const tiles=weather.children.filter(sprite=>sprite.visible && sprite.width===2*width)
      if(tiles.length!==8) throw Error('Missing cloud or mist layers')
      for(const tile of tiles) {
        const canvas=tile.texture.source.resource
        const ctx=canvas.getContext('2d')
        const pixels=ctx.getImageData(0,0,canvas.width,canvas.height).data
        if(!pixels.some(Boolean)) throw Error('Empty weather texture')
        for(let y=0;y<canvas.height;y++) {
          const row=y*canvas.width*4
          for(let x=0;x<width*4;x++) {
            if(pixels[row+x]!==pixels[row+x+width*4]) throw Error('Weather seam')
          }
        }
      }
    },{...migrate(save),gameVersion:releases[0].version})
    let previous = 0
    for (const [key,elapsed,time,light,lens,move,task=save.task,progress=save.progress] of cases) {
      const png = await page.evaluate(([elapsed,delta,light,lens,move,task,progress]) => {
        Object.assign(gameState,{ elapsed: elapsed*1000, light, task, progress })
        gameState.levels.lens = lens
        if (move) app.canvas.dispatchEvent(new PointerEvent('pointermove',{pointerType:'mouse',bubbles:true}))
        app.ticker.speed = delta*10
        app.ticker.update(app.ticker.lastTime+100)
        return app.canvas.toDataURL().split(',')[1]
      },[elapsed,time-previous,light,lens,move,task,progress])
      previous = time
      const file = dir+'/'+name+'-'+key+'.png'
      const bytes = Buffer.from(png,'base64')
      await checkFrame(file,bytes,record)
      console.log('OK',file)
    }
    await page.click('#sound')
    await page.waitForFunction(()=>gameState.sound && window.audioNodes>0)
    await checkStudy(page,name)
    await checkWinter(page,name)
    await page.evaluate(()=>{
      const {elapsed}=gameState
      function tick(at) {
        gameState.elapsed=at
        app.ticker.update(app.ticker.lastTime+100)
      }
      tick(269900)
      const group=label=>app.stage.children.find(item=>item.label===label)
      const clouds=group('weather').children[0].texture
      const moon=()=>group('sky').children[2].texture.source.resource.toDataURL()
      const before=moon()
      tick(270000)
      if(clouds!==group('weather').children[0].texture || before===moon()) throw Error('Midnight must only repaint the moon')
      tick(elapsed)
    })
    await page.click('#sound')
    await page.waitForFunction(()=>!gameState.sound)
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
    // Measure the rendered lantern at a fixed angle, independent of the PNGs.
    await page.evaluate(async () => {
      const {advance,buy,selectTask}=await import('/src/game/rules.js')
      const state=window.gameState
      Object.assign(state,{light:0,coins:35,fish:10,motion:false,task:null,progress:0,cycle:0})
      state.levels.lens=0
      const ticker=app.ticker
      ticker.maxFPS=0
      function brightness() {
        ticker.update(ticker.lastTime+100)
        const halo=app.stage.children.find(group=>group.label==='halo').children[0]
        const pixels=app.canvas.getContext('2d').getImageData(halo.x-20,halo.y-20,40,40).data
        let sum=0
        for(let i=0;i<pixels.length;i+=4) sum+=pixels[i]+pixels[i+1]
        return sum
      }
      const dark=brightness()
      selectTask(state,'light')
      advance(state,state.savedAt+6000)
      selectTask(state,'light')
      const lit=brightness()
      if(!(lit>dark && buy(state,'lens'))) throw Error('Lens construction unavailable')
      const charge=state.light
      advance(state,state.savedAt+state.jobs.lens-state.elapsed)
      state.light=charge
      const improved=brightness()
      state.levels.lens=0
      if(!(improved>brightness())) throw Error('Lantern brightness mismatch')
    })
    await page.evaluate(() => {
      const state = window.gameState
      state.motion = false
      const frame = (plot,building) => {
        Object.assign(state,{plot,jobs:building ? {[plot?'greenhouse':'garden']:state.elapsed+10000} : {}})
        app.ticker.update(app.ticker.lastTime+100)
        return app.canvas.toDataURL()
      }
      const original = frame(0,false)
      const stages = [original, frame(0,true), frame(1,false), frame(1,true), frame(2,false)]
      if (new Set(stages).size !== stages.length || original !== frame(0,false)) {
        throw Error('Garden stages missing or outside view changed')
      }
    })
    if(!mobile) await checkAudio(page)
    await page.close()
  }
  console.log(results)
  await saveHashes()
  if (record) await writeFile(dir+'/metrics.json',JSON.stringify(results,null,2)+'\n')
} finally {
  await browser?.close()
  await server.close()
}


