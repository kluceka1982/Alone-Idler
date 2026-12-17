import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { advance, clock, OFFLINE_LIMIT } from '../src/game/rules.js'
import { DAY } from '../src/game/calendar.js'
import { setTimeout as wait } from 'node:timers/promises'

const seed = {
  ...newGame(0), motion: true, plot: 2, store: 5, oil: 29, light: 100,
  levels: { axe: 5, pier: 5, lens: 5 }, task: 'fish', progress: 7000, cycle: 9000,
  journal: { map: 0, three: 0, inside: false },
}

function setup(data) {
  const key='licht-ueber-der-see:v1'
  if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(data))
  window.readSave=()=>JSON.parse(localStorage.getItem(key))
  window.now=Number(sessionStorage.getItem('now')??0)
  Date.now=()=>window.now
  window.visibility=[]
  document.addEventListener('visibilitychange',()=>visibility.push(document.visibilityState))
}

// Expose the real ticker and simulation only to the local check.
const server = await createServer({
  server: { host: '127.0.0.1', port: 0 },
  plugins: [{
    name: 'acceptance',
    transform(code, id) {
      if (id.endsWith('/src/main.js')) return '('+setup+')('+JSON.stringify(seed)+')\n'+code+'\nwindow.watch = { state, ui, tick, save }'
      if (id.endsWith('/src/scene.js')) return code.replace('const app = new Application()', 'const app = window.stageApp = new Application()')
        .replace('ambience(current,pose,inside)', 'window.frame = current; ambience(current,pose,inside)')
    },
  }],
})
await server.listen()
let browser

async function open(width,height,mobile) {
  const context = await browser.newContext({ viewport: {width,height}, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: mobile ? 3 : 1 })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(15000)
  await page.goto(server.resolvedUrls.local[0])
  await ready(page)
  return {page,async close() { await context.close(); assert.deepEqual(errors,[]) }}
}

async function ready(page) {
  await page.waitForFunction(()=>window.watch && window.stageApp && document.querySelector('#door').style.left)
  await page.evaluate(()=>document.fonts.ready)
}

// Playwright pages force focus even in a background tab. Use a separate
// Chrome context for this check, with native document.visibilityState.
async function tabEvaluator(cdp,tab) {
  const target=await cdp.send('Target.attachToTarget',tab)
  let index=0
  return function evaluate(expression) {
    const id=++index
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>fail(new Error('Chrome did not reply to '+expression)),15000)
      function fail(error) {
        clearTimeout(timeout)
        cdp.off('Target.receivedMessageFromTarget',receive)
        reject(error)
      }
      function receive({message,sessionId}) {
        if (sessionId!==target.sessionId) return
        const reply=JSON.parse(message)
        if (reply.id!==id) return
        clearTimeout(timeout)
        cdp.off('Target.receivedMessageFromTarget',receive)
        if (reply.error || reply.result.exceptionDetails) reject(new Error(message))
        else resolve(reply.result.result.value)
      }
      cdp.on('Target.receivedMessageFromTarget',receive)
      const message=JSON.stringify({id,method:'Runtime.evaluate',params:{expression,returnByValue:true}})
      cdp.send('Target.sendMessageToTarget',{...target,message}).catch(fail)
    })
  }
}

async function background() {
  const cdp=await browser.newBrowserCDPSession()
  const context=await cdp.send('Target.createBrowserContext')
  const tab=await cdp.send('Target.createTarget',{...context,url:server.resolvedUrls.local[0]})
  const evaluate=await tabEvaluator(cdp,tab)
  async function until(expression) {
    for (let i=0;i<200;i++) {
      if (await evaluate(expression)) return
      await wait(50)
    }
    throw Error('Zeitlimit bei '+expression)
  }
  await until('!!window.watch && !!window.frame')
  const expected=structuredClone(seed)
  const other=await cdp.send('Target.createTarget',{...context,url:'about:blank',background:true})
  for (const away of [OFFLINE_LIMIT+3600000,0,1000,16000]) {
    await cdp.send('Target.activateTarget',other)
    await until('document.hidden')
    assert.deepEqual(await evaluate('readSave()'),expected)
    const now=expected.savedAt+away
    await evaluate('window.now='+now)
    await wait(250)
    assert.deepEqual(await evaluate('watch.state'),expected,'Simulation advanced while hidden')
    await cdp.send('Target.activateTarget',tab)
    await until('!document.hidden')
    advance(expected,now)
    assert.deepEqual(await evaluate('watch.state'),expected)
    if (away>15000) assert.deepEqual(await evaluate('readSave()'),expected)
    const {day,time}=clock(expected)
    const displayed=await evaluate("document.querySelector('#clock').textContent")
    assert.equal(displayed.replace(/\s+/g,' '),'Tag '+day+' '+time)
  }
  assert.deepEqual(await evaluate('visibility'),Array(4).fill(['hidden','visible']).flat())
  await evaluate("sessionStorage.setItem('now',String(window.now)); location.reload()")
  await until('!!window.watch && visibility.length===0')
  assert.deepEqual(await evaluate('readSave()'),expected)
  console.log('OK native tab switches, 8 h cap, payouts, first catches, tide, clock and reload')
  await cdp.send('Target.disposeBrowserContext',context)
}

async function layout() {
  const {page, close}=await open(320,568,true)
  await page.evaluate(()=>{
    Object.assign(watch.state,{elapsed:6250*1440000,wood:108888,fish:58888,coins:228888})
    watch.ui.update()
  })
  for(const [width,height] of [[320,568],[360,720],[381,700],[390,844],[541,720],[568,320],[600,320],[844,390],[871,720],[900,600],[1081,720],[1440,900]]) {
    await page.setViewportSize({width,height})
    const result=await page.evaluate(()=>{
      const box=el=>el.getBoundingClientRect()
      const failures=[]
      for (const el of document.querySelectorAll('header,.toolbar,.toolbar button,#clock,.wallet')) {
        if (!el.offsetWidth) continue
        const {left,right,top,bottom}=box(el)
        if (el.scrollWidth>el.clientWidth+1 || left<0 || right>innerWidth+1 || bottom>innerHeight+1) failures.push(el.id||el.className)
        if (el.matches('button') && (bottom-top<40 || !el.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2)))) failures.push(el.id+' hit area')
      }
      return failures
    })
    assert.deepEqual(result,[],width+' × '+height)
  }
  await page.setViewportSize({width:390,height:844})
  await page.tap('#plus')
  const cdp=await page.context().newCDPSession(page)
  const pan=()=>page.locator('#scene').boundingBox()
  const before=await pan()
  for (let i=0;i<=6;i++) {
    await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[{x:190+i*5,y:340+i*5}]})
    await wait(35)
  }
  await wait(120)
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  await wait(250)
  const after=await pan()
  assert.ok(after.x>before.x && after.y>before.y)
  await page.tap('#enter')
  await page.tap('#exit')
  assert.deepEqual(await pan(),after)
  await page.tap('#zoom')
  await page.tap('#tasks')
  await page.tap('[data-key=wood]')
  assert.equal(await page.textContent('#work'),'Holz sammeln')
  await page.locator('#current').press('Enter')
  await page.keyboard.press('Enter')
  assert.equal(await page.textContent('#work'),'Keine Aufgabe')
  assert.ok(await page.locator('#tasks:focus-visible').count())
  console.log('OK header and controls at 12 sizes, late game, touch drag, view and task')
  await close()
}

async function keyboard() {
  const {page,close}=await open(1440,900,false)
  const press=key=>page.keyboard.press(key)
  const focused=selector=>page.locator(selector+':focus-visible').waitFor({timeout:2000})
  await press('Tab')
  await focused('#scene')
  await press('Tab')
  await focused('#arch')
  await press('Tab')
  await focused('#door')
  await press('Enter')
  await focused('#exit')
  await press('Escape')
  await focused('#enter')
  await press('Tab')
  await press('Tab')
  await focused('#settings')
  await press('Enter')
  await focused('#preferences-tab')
  await press('ArrowRight')
  await focused('#save-tab')
  await press('Home')
  await press('Tab')
  await focused('#audio')
  for (let i=0;i<4;i++) await press('Tab')
  await focused('#motion')
  await press('Space')
  await press('Escape')
  await focused('#settings')
  await page.evaluate(()=>{window.now=1000;watch.tick()})
  assert.equal(await page.evaluate(()=>document.querySelector('.wallet').getAnimations({subtree:true}).length),0)
  await page.locator('#current').focus()
  await press('Enter')
  await focused('[data-key=wood]')
  await press('Escape')
  await focused('#current')
  await press('Tab')
  await focused('#tasks')
  await press('Space')
  await focused('[data-key=wood]')
  await press('Enter')
  await focused('#tasks')
  await press('Tab')
  await press('Tab')
  await press('Enter')
  await focused('#logbook .close')
  await press('Escape')
  await focused('#journal')
  const saved=await page.evaluate(()=>readSave())
  assert.equal(saved.motion,false)
  assert.equal(saved.task,'wood')
  assert.equal(saved.fish,seed.fish+12)
  assert.equal(saved.coins,seed.coins+12)
  console.log('OK keyboard navigation, focus, Escape, reduced motion and single payouts')
  await close()
}

async function matrix(page) {
  const count=await page.evaluate(()=>{
    const app=window.stageApp, ticker=app.ticker, s=watch.state
    app.stop()
    ticker.maxFPS=0
    const tick=()=>ticker.update(ticker.lastTime+100)
    const plane=name=>app.stage.children.find(x=>x.label===name)
    const snapshot=()=>app.canvas.toDataURL()
    const check=(ok,message)=>{ if(!ok) throw Error(message+' '+[s.elapsed,s.light,s.motion,plane('room').visible]) }
    let count=0
    for (const [elapsed,weather] of [[990000,'sun'],[90000,'rain'],[630000,'fog'],[270000,'night']]) {
      for (const light of [0,1,100]) for (const motion of [false,true]) {
        Object.assign(s,{elapsed,light,motion})
        const frames=[]
        for (const inside of [false,true]) {
          if (inside===document.querySelector('#entry').hidden) document.querySelector('#enter').click()
          tick()
          const first=snapshot()
          const before=JSON.stringify(s)
          const t=window.frame.time
          tick()
          tick()
          const {time,sky,rain}=window.frame
          check(({sun:sky.daylight===1 && !rain, rain:rain===1, fog:sky.mist>0.9 && !rain,
            night:!sky.daylight && !rain})[weather],'Weather mismatch')
          check(plane('room').visible===inside && plane('island').visible!==inside,'View mismatch')
          const beam=plane('farBeam').children[0]??plane('nearBeam').children[0]
          check((beam.alpha>0)===(light>0) && (plane('halo').children[0].alpha>0)===(light>0),'Lamp mismatch')
          check((time>t)===motion && (snapshot()!==first)===motion,'Motion mismatch')
          check(before===JSON.stringify(s),'Renderer changed progress')
          frames.push(first)
          count++
        }
        check(frames[0]!==frames[1],'Missing interior')
      }
    }
    return count
  })
  assert.equal(count,48)
  console.log('OK',page.viewportSize(),count,'weather × light × motion × view')
}

// Measure the live Pixi ticker while game time advances through steady rain.
async function performanceCheck(page) {
  const results=await page.evaluate(async ()=>{
    const app=window.stageApp, ticker=app.ticker
    if (ticker.maxFPS!==24) throw Error('Unexpected FPS cap')
    const origin=performance.now()
    const before=()=>{
      window.now=74000+Math.floor(performance.now()-origin)
    }
    ticker.add(before,null,100)
    const results=[]
    for (const view of ['coast','room']) {
      if (view==='room') document.querySelector('#enter').click()
      const sample=await new Promise((resolve,reject)=>{
        const timeout=setTimeout(()=>reject(Error('Ticker stalled')),30000)
        const intervals=[], costs=[]
        let start,last,skip=10
        const begin=()=>{ start=performance.now() }
        const end=()=>{
          const now=performance.now()
          if (skip>0) skip--
          else {
            intervals.push(now-last)
            costs.push(now-start)
          }
          last=now
          if (intervals.length<360) return
          clearTimeout(timeout)
          ticker.remove(begin)
          ticker.remove(end)
          const p95=list=>list.toSorted((a,b)=>a-b)[Math.ceil(list.length*0.95)-1]
          resolve({view,fps:360000/intervals.reduce((a,b)=>a+b),p95:p95(intervals),render95:p95(costs)})
        }
        ticker.add(begin,null,50)
        ticker.add(end,null,-100)
      })
      results.push(sample)
    }
    ticker.remove(before)
    document.querySelector('#exit').click()
    watch.tick()
    return results
  })
  for (const {view,fps,p95,render95} of results) {
    console.log(page.viewportSize().width,view,fps.toFixed(2),'fps, p95',p95.toFixed(2),'ms, render p95',render95.toFixed(2),'ms')
    assert.ok(fps>=23 && p95<2*1000/24 && render95<1000/24,'Frame target missed')
  }
}

async function endurance(page) {
  // Sample every two island hours for five full seasonal cycles. The simulation
  // and save path run normally, only the clocks and frame sampling are sped up.
  const result=await page.evaluate(async day=>{
    const app=window.stageApp, ticker=app.ticker
    const initial=structuredClone(watch.state)
    app.stop()
    ticker.maxFPS=0
    ticker.speed=day/12/100
    const count=ticker.count
    const textures=()=>app.stage.children.reduce((sum,g)=>sum+g.children.length,0)
    const full= textures()
    for (let i=1;i<=1200;i++) {
      window.now+=day/12
      watch.tick()
      if (i%2===1) document.querySelector('#enter').click()
      ticker.update(ticker.lastTime+100)
      if (ticker.count!==count || textures()>full) throw Error('Ticker or sprite count grew')
      if (i%60===0) {
        watch.save(watch.state)
        if (JSON.stringify(readSave())!==JSON.stringify(watch.state)) throw Error('Save diverged')
        await new Promise(requestAnimationFrame)
      }
    }
    sessionStorage.setItem('now',String(window.now))
    return {initial,final:readSave()}
  },DAY)
  const expected=structuredClone(seed)
  advance(expected,result.initial.savedAt)
  assert.deepEqual(result.initial,expected)
  for (let i=0;i<5;i++) advance(expected,expected.savedAt+OFFLINE_LIMIT)
  assert.deepEqual(result.final,expected)
  assert.equal(expected.fish,60750)
  assert.equal(expected.light,0)
  assert.equal(expected.journal.tide,150000)
  await page.reload()
  await ready(page)
  assert.deepEqual(await page.evaluate(()=>readSave()),expected)
  console.log('OK',page.viewportSize(),'100 island days, 600 switches, 20 saves, reload and batched rewards')
}

try {
  browser=await chromium.launch({channel:'chrome', args:['--enable-precise-memory-info'],
    ignoreDefaultArgs:['--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
  await background()
  await layout()
  await keyboard()
  for (const size of [[1440,900,false],[390,844,true]]) {
    const {page,close}=await open(...size)
    await matrix(page)
    await close()
    if (!process.argv.includes('--quick')) {
      const run=await open(...size)
      await performanceCheck(run.page)
      await endurance(run.page)
      await run.close()
    }
  }
} finally {
  await browser?.close()
  await server.close()
}
