import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { advance, clock, OFFLINE_LIMIT } from '../src/game/rules.js'
import { DAY, seasons, yearEnd } from '../src/game/calendar.js'
import { visibleWonder } from '../src/game/wonders.js'
import { setTimeout as wait } from 'node:timers/promises'
import { realtime } from './realtime.mjs'

const realTime=process.argv.includes('--realtime')
const previewScale=process.argv.includes('--original')?1:4

const seed = {
  ...newGame(0), closeWarning:'15', motion: true, plot: 2, store: 5, oil: 29, light: 100,
  levels: { axe: 5, pier: 5, lens: 5 }, task: 'fish', progress: 7000, cycle: 9000,
  journal: { map: 0, three: 0, inside: false },
}

function setup(data,realTime,scale) {
  if(scale===1) document.querySelector('#art-preview').value='1'
  const key='licht-ueber-der-see:v1'
  if(realTime) data.savedAt=Date.now()
  if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(data))
  window.readSave=()=>JSON.parse(localStorage.getItem(key))
  // The detailed sky and the keeper at the desk are allocated on first use.
  // Check each singleton separately so that neither can mask a leaked sprite.
  window.sceneCounts=()=>{
    const sprites=stageApp.stage.children.flatMap(group=>group.children)
    const skies=sprites.filter(sprite=>sprite.label==='wonder-sky-4x').length
    if(skies>1 || (skies && scale!==4)) throw Error('Unexpected wonder sky count: '+skies)
    const keepers=sprites.filter(sprite=>sprite.label==='study-keeper').length
    if(keepers>1) throw Error('Duplicate keeper in the study')
    return {sprites:sprites.length,regular:sprites.length-skies-keepers}
  }
  if(realTime) {
    window.sightings=JSON.parse(sessionStorage.getItem('sightings')??'[]')
    return
  }
  window.now=Number(sessionStorage.getItem('now')??0)
  Date.now=()=>window.now
  window.visibility=[]
  document.addEventListener('visibilitychange',()=>visibility.push(document.visibilityState))
}

// Expose the real ticker and simulation only to the local check.
const server = await createServer({
  cacheDir: realTime ? 'node_modules/.vite-realtime' : 'node_modules/.vite-acceptance',
  server: { host: '127.0.0.1', port: 0, watch:null, hmr:false },
  plugins: [{
    name: 'acceptance',
    transform(code, id) {
      if (id.endsWith('/src/art/interior.js')) return code.replace('const keeper=roomActor(layer,',
        "const keeper=roomActor((...args)=>Object.assign(layer(...args),{label:'study-keeper'}),")
      if (id.endsWith('/src/art/wonders.js')) return code.replace('sky.alpha=wonder.alpha',
        "if(fine) sky.label='wonder-sky-4x'; sky.alpha=wonder.alpha")
      if (id.endsWith('/src/main.js')) return '('+enterGameOnLoad+')()\n;('+setup+')('+JSON.stringify(seed)+','+realTime+','+previewScale+')\n'+code+'\nwindow.watch = { state, ui, tick, save }'
      if (id.endsWith('/src/scene.js')) return code.replace('const app = new Application()', 'const app = window.stageApp = new Application()')
        .replace('const current = frame.step(', 'const current = window.frame = frame.step(')
        .replace('observe(wonder.key)',realTime ? `{
          sightings.push([wonder.key,state.elapsed])
          sessionStorage.setItem('sightings',JSON.stringify(sightings))
          observe(wonder.key)
        }` : 'observe(wonder.key)')
    },
  }],
})
await server.listen()
let browser

async function open(width,height,mobile) {
  const context = await browser.newContext({locale:'de-DE', viewport: {width,height}, isMobile: mobile, hasTouch: mobile,
    deviceScaleFactor: mobile ? 3 : 1 })
  const page = await context.newPage()
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(15000)
  await page.goto(server.resolvedUrls.local[0])
  await ready(page)
  assert.equal(await page.evaluate(()=>stageApp.renderer.resolution),previewScale)
  return {page,async close() { await context.close(); assert.deepEqual(errors,[]) }}
}

async function ready(page) {
  await page.waitForFunction(()=>window.watch?.state && window.stageApp && window.frame)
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
    for (let i=0;i<500;i++) {
      if (await evaluate(expression)) return
      await wait(50)
    }
    throw Error('Zeitlimit bei '+expression)
  }
  await until('!!window.watch?.state && !!window.frame')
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
    const {day,time,season}=clock(expected)
    const displayed=await evaluate("document.querySelector('#clock').textContent")
    assert.equal(displayed.replace(/\s+/g,' '),'Tag '+day+' '+time+' '+seasons[season])
  }
  assert.deepEqual(await evaluate('visibility'),Array(4).fill(['hidden','visible']).flat())
  await evaluate("sessionStorage.setItem('now',String(window.now)); location.reload()")
  await until('!!window.watch?.state && visibility.length===0')
  assert.deepEqual(await evaluate('readSave()'),expected)
  console.log('OK native tab switches, 8 h cap, payouts, first catches, tide, clock and reload')
  const click=id=>evaluate("document.getElementById('"+id+"').click()")
  await click('settings')
  await click('save-tab')
  await click('time-shared')
  const before=await evaluate('watch.state.elapsed')
  for (const wait of [false,true]) {
    if (wait) await click('wait-on-return')
    await cdp.send('Target.activateTarget',other)
    await until('document.hidden')
    await evaluate('window.now+=3600000')
    await cdp.send('Target.activateTarget',tab)
    await until('!document.hidden')
    assert.equal(await evaluate('watch.state.elapsed'),before)
    assert.equal(await evaluate('document.querySelector("#pause-dialog").open'),wait)
    if (wait) {
      await evaluate('window.now+=8000;watch.tick()')
      await click('continue-watch')
      assert.equal(await evaluate('watch.state.elapsed'),before)
      assert.ok(await evaluate('document.querySelector("#guide").open'))
    }
  }
  await evaluate("sessionStorage.setItem('now',String(window.now+3600000)); location.reload()")
  await until('!!window.watch?.state && visibility.length===0 && !!window.frame')
  assert.ok(await evaluate('document.querySelector("#pause-dialog").open'))
  await click('continue-watch')
  await evaluate('window.now+=1000;watch.tick()')
  assert.equal(await evaluate('watch.state.elapsed'),before+1000)
  console.log('OK shared time, automatic return, explicit return over an open menu and reload')
  await cdp.send('Target.disposeBrowserContext',context)
}

async function layout() {
  const {page, close}=await open(320,568,true)
  await page.evaluate(()=>{
    Object.assign(watch.state,{elapsed:6250*1440000,wood:108888,fish:58888,coins:228888})
    watch.ui.update()
  })
  const sizes=[[320,568],[360,720],[381,700],[390,844],[541,720],[560,320],[568,320],[600,320],
    [720,900],[826,720],[844,390],[871,720],[900,600],[1081,720],[1440,900],[1920,1080]]
  for(const [width,height] of sizes) {
    await page.setViewportSize({width,height})
    const result=await page.evaluate(()=>{
      const box=el=>el.getBoundingClientRect()
      const failures=[]
      for (const el of document.querySelectorAll('header,header .wallet,.toolbar,.toolbar button,#clock')) {
        if (!el.offsetWidth) continue
        const {left,right,top,bottom}=box(el)
        if (el.scrollWidth>el.clientWidth+1 || left<0 || right>innerWidth+1 || bottom>innerHeight+1) failures.push(el.id||el.className)
        if (el.matches('button') && (bottom-top<40 || !el.contains(document.elementFromPoint((left+right)/2,(top+bottom)/2)))) failures.push(el.id+' hit area')
      }
      const bounds=selector=>box(document.querySelector(selector))
      if (bounds('header .wallet').left < bounds('.brand').right) failures.push('supplies overlap title or clock')
      if (bounds('#panel').height > (innerWidth<760 ? 106 : 72) || bounds('.toolbar').top < bounds('#panel').top) failures.push('toolbar height')
      return failures
    })
    assert.deepEqual(result,[],width+' × '+height)
  }
  await page.setViewportSize({width:320,height:568})
  await page.tap('#clock')
  assert.equal(await page.locator('#calendar [aria-current=date]').innerText(),'6251')
  assert.ok(await page.locator('#calendar').evaluate(el=>el.scrollWidth<=el.clientWidth))
  await page.tap('#calendar .close')
  await page.setViewportSize({width:568,height:320})
  await navigate(page,'#enter',s=>page.tap(s))
  await page.waitForFunction(()=>document.querySelector('#map').style.left)
  assert.ok(await page.evaluate(()=>document.querySelector('header').getBoundingClientRect().bottom <=
    document.querySelector('#map').getBoundingClientRect().top),'header covers chart')
  await page.tap('#exit')
  await page.setViewportSize({width:390,height:844})
  await navigate(page,'#plus',s=>page.tap(s))
  const cdp=await page.context().newCDPSession(page)
  const pan=async()=>{
    // Measure the camera after the header and canvas have both resized.
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
    return page.locator('#scene').boundingBox()
  }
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
  await navigate(page,'#enter',s=>page.tap(s))
  await page.tap('#exit')
  assert.deepEqual(await pan(),after)
  await navigate(page,'#zoom',s=>page.tap(s))
  await navigate(page,'#tasks',s=>page.tap(s))
  await page.tap('[data-key=wood]')
  assert.equal(await page.textContent('#work'),'Holz sammeln')
  await page.locator('#current').press('Enter')
  await page.keyboard.press('Enter')
  assert.equal(await page.textContent('#work'),'Keine Aufgabe')
  assert.ok(await page.locator('#current:focus-visible').count())
  console.log('OK header and controls at',sizes.length,'sizes, late game, touch drag, view and task')
  await close()
}

async function islandCalendar() {
  const {page,close}=await open(1440,900,false)
  const setTime=elapsed=>page.evaluate(at=>{
    watch.state.elapsed=at
    watch.ui.update()
  },elapsed)
  const current=page.locator('#calendar [aria-current=date]')
  await page.locator('#clock').press('Enter')
  assert.equal(await page.locator('#calendar-days td').count(),20)
  assert.ok(await page.isDisabled('#previous-year'))
  assert.equal(await current.getAttribute('aria-label'),'Tag 1 · Abnehmender Mond')
  await setTime(yearEnd(1)-15*DAY)
  assert.match(await page.textContent('#clock'),/Tag 6.*00:00 Sommer/)
  assert.equal(await current.innerText(),'6')
  await setTime(yearEnd(1)-1)
  assert.equal(await page.textContent('#calendar-note'),'Frühling ab Tag 21')
  assert.equal(await current.getAttribute('aria-label'),'Tag 20 · Vollmond')
  await setTime(yearEnd(1))
  assert.equal(await page.textContent('#calendar-year'),'Inseljahr 2')
  assert.equal(await current.innerText(),'21')
  await page.click('#previous-year')
  assert.equal(await current.count(),0)
  await page.click('#calendar-today')
  assert.equal(await current.innerText(),'21')
  await page.click('#next-year')
  assert.equal(await page.textContent('#calendar-year'),'Inseljahr 3')
  await page.keyboard.press('Escape')
  assert.ok(await page.locator('#clock:focus').count())
  await page.click('#clock')
  assert.equal(await current.innerText(),'21')
  await close()
  console.log('OK calendar, seasons, moon phases, year changes and navigation')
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
  if (await page.isVisible('#room-light')) await press('Tab')
  await press('Tab')
  await focused('#sound')
  await press('Tab')
  await focused('#pause')
  await press('Enter')
  await focused('#continue-watch')
  await page.waitForFunction(()=>!stageApp.ticker.started)
  await press('Escape')
  await focused('#continue-watch')
  await page.evaluate(()=>{window.now+=7200000;watch.tick()})
  assert.equal(await page.evaluate(()=>watch.state.elapsed),0)
  await press('Enter')
  await focused('#pause')
  await page.waitForFunction(()=>stageApp.ticker.started)
  await press('Tab')
  await focused('#settings')
  await press('Enter')
  await focused('#preferences-tab')
  await press('ArrowRight')
  await focused('#diorama-tab')
  await press('ArrowRight')
  await focused('#save-tab')
  await press('Home')
  await press('Tab')
  await focused('#zoom')
  await press('Tab')
  await focused('#plus')
  await press('Tab')
  await focused('#language')
  await press('Tab')
  await focused('#audio')
  await press('Tab')
  await focused('[data-channel=music]')
  await press('Tab')
  await focused('[data-channel=environment]')
  for (let i=0;i<4;i++) await press('Tab')
  await focused('#motion')
  await press('Tab')
  await focused('#parallax')
  await press('Tab')
  await focused('#lightning')
  await press('Space')
  await press('Shift+Tab')
  await press('Shift+Tab')
  await focused('#motion')
  await press('Space')
  assert.ok(await page.locator('#lightning').isDisabled())
  await press('Escape')
  await focused('#settings')
  await page.evaluate(()=>{window.now+=1000;watch.tick()})
  assert.equal(await page.evaluate(()=>document.querySelector('.wallet').getAnimations({subtree:true}).length),0)
  await page.locator('#current').focus()
  await press('Enter')
  await focused('[data-key=wood]')
  await press('Escape')
  await focused('#current')
  await press('Tab')
  await focused('#tasks')
  await press('Enter')
  await focused('[data-key=wood]')
  await press('Enter')
  await focused('#tasks')
  for(let i=0;i<4;i++) await press('Tab')
  await focused('#journal')
  await press('Enter')
  await focused('#logbook .close')
  await press('Escape')
  await focused('#journal')
  const saved=await page.evaluate(()=>readSave())
  assert.equal(saved.motion,false)
  assert.equal(saved.lightning,false)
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
    for (const [elapsed,weather] of [[990000,'sun'],[90000,'rain'],[630000,'fog'],[270000,'night'],
      [11220000,'drizzle'],[13920000,'overcast'],[1170000,'broken'],
      [3400000,'storm'],[3746840,'lightning'],[220000,'drips'],
      [20590000,'frost'],[26550000,'snow'],[26820000,'cover'],
      [2115000,'petals'],[11100000,'heat'],[8759000,'plankton'],[16755000,'leaves'],[21580000,'stars']]) {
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
          const {time,sky,rain,clouds,fog,storm,thunderstorm,flash,wet,drips,snow,snowCover,frost,seasonal,wonder}=window.frame
          check(({sun:sky.daylight===1 && clouds<0.2 && !rain, rain:rain===1, fog:fog===1 && !rain,
            drizzle:rain>0 && rain<0.5, overcast:clouds>0.8 && !rain, broken:clouds>0.3 && clouds<0.7 && !rain,
            storm:storm===1, lightning:thunderstorm===1 && (flash>0)===motion, drips:!rain && wet>0 && drips>0,
            frost:frost>0.8 && !snowCover, snow:snow===1 && !rain && !drips, cover:!snow && snowCover>0.9,
            night:!sky.daylight && !rain,petals:seasonal.petals>0,heat:seasonal.heat>0.5,
            plankton:wonder?.key==='plankton',leaves:seasonal.leaves>0,stars:seasonal.stars>0.5})[weather],'Weather mismatch')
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
  assert.equal(count,216)
  console.log('OK',page.viewportSize(),count,'weather × light × motion × view')
}

// Force slow delivery without changing the game rules or relying on a given CPU.
async function particleCheck(page) {
  const steps=await page.evaluate(async ()=>{
    const app=window.stageApp
    window.now=90000
    watch.tick()
    if(window.innerWidth<500) document.querySelector('#enter').click()
    app.ticker.speed=0
    const next=()=>new Promise(resolve=>app.ticker.addOnce(()=>resolve(window.frame),null,-100))
    // Entering the study can resize the canvas. Compare only settled
    // frames at the same resolution, with the simulation still frozen.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const first=await next()
    const state=JSON.stringify(watch.state)
    const original=app.canvas.toDataURL()
    const steps=[first.particleStep]
    app.ticker.maxFPS=15
    const deadline=performance.now()+50000
    while(steps.length<5) {
      const current=await next()
      if(performance.now()>deadline) throw Error('Particle steps: '+steps)
      if(current.particleStep===steps.at(-1)) continue
      steps.push(current.particleStep)
      if(current.particleStep===4) app.ticker.maxFPS=24
      if(JSON.stringify(current.light)!==JSON.stringify(first.light) || current.rain!==1 ||
          JSON.stringify(watch.state)!==state) throw Error('Changed light, rain or progress')
      if((app.canvas.toDataURL()===original)!==(current.particleStep===1)) throw Error('Particle image mismatch')
    }
    return steps
  })
  assert.deepEqual(steps,[1,2,4,2,1])
  console.log('OK',page.viewportSize(),'15 → 24 fps, reduced particles and restored original pixels')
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
    // On phones the header changes the canvas height after leaving the room.
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))
    const app=window.stageApp, ticker=app.ticker
    const initial=structuredClone(watch.state)
    app.stop()
    ticker.maxFPS=0
    // The test switches rooms within a single frame, before the next
    // ResizeObserver delivery. Draw both the coast and the study at this
    // canvas size so the count includes their lazily created layers.
    ticker.update(ticker.lastTime+100)
    document.querySelector('#enter').click()
    ticker.update(ticker.lastTime+100)
    const full=sceneCounts().regular
    document.querySelector('#exit').click()
    ticker.update(ticker.lastTime+100)
    ticker.speed=day/12/100
    const count=ticker.count
    for (let i=1;i<=1200;i++) {
      window.now+=day/12
      watch.tick()
      if (i%2===1) document.querySelector('#enter').click()
      ticker.update(ticker.lastTime+100)
      const {regular}=sceneCounts()
      if (ticker.count!==count || regular>full) throw Error('Ticker or sprite count grew at step '+i+
        ': '+ticker.count+'/'+count+' listeners, '+regular+'/'+full+' sprites')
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
  // The pane can hide an encounter. Require the first outdoor sighting at
  // the latest and only accept earlier entries on an actual indoor sample.
  for(let i=1;i<=1200;i++) {
    const at=result.initial.elapsed+i*DAY/12
    const key=visibleWonder(at)
    const inside=i%4===1 || i%4===2
    if(key && (!inside || result.final.journal[key]===at)) expected.journal[key]??=at
  }
  assert.deepEqual(result.final,expected)
  assert.equal(expected.fish,60750)
  assert.equal(expected.light,0)
  assert.equal(expected.journal.tide,150000)
  await page.reload()
  await ready(page)
  assert.deepEqual(await page.evaluate(()=>readSave()),expected)
  console.log('OK',page.viewportSize(),'100 island days, 600 switches, 20 saves, reload and batched rewards')
}

async function checkSightings(page) {
  const observations=await page.evaluate(()=>{
    const app=window.stageApp
    app.stop()
    app.ticker.maxFPS=0
    const click=id=>document.getElementById(id).click()
    const seen=at=>{
      window.now=at
      watch.tick()
      app.ticker.update(app.ticker.lastTime+100)
      if(window.frame.wonder?.key!=='migration') throw Error('Expected passing flock')
      return readSave().journal.migration??null
    }
    click('plus')
    click('plus')
    for(let i=0;i<12;i++) app.canvas.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
    const offscreen=seen(970000)
    click('enter')
    const pastWindow=seen(1006000)
    click('exit')
    click('zoom')
    const visible=seen(1006500)
    return [offscreen,pastWindow,visible,seen(1007000)]
  })
  assert.deepEqual(observations,[null,null,1006500,1006500])
  console.log('OK',page.viewportSize(),'flock outside zoom, past window and visible on coast')
}

async function reloadShower(page,at,kind) {
  const sample=()=>page.evaluate(()=>{
    const {rain,clouds,wind,fog,surf,snow,frost,snowCover}=window.frame
    return {rain,clouds,wind,fog,surf,snow,frost,snowCover}
  })
  await page.evaluate(at=>{
    sessionStorage.setItem('now',String(at))
    window.now=at
    watch.tick()
  },at)
  await page.waitForFunction(kind=>window.frame[kind]===1,kind)
  const weather=await sample()
  await navigate(page,'#plus')
  await navigate(page,'#enter')
  await page.waitForFunction(()=>stageApp.stage.children.find(g=>g.label==='room').visible)
  assert.deepEqual(await sample(),weather)
  const {width,height}=page.viewportSize()
  if(width<height) {
    const original=await page.evaluate(()=>structuredClone(watch.state))
    for(const viewport of [{width:height,height:width},{width,height}]) {
      await page.setViewportSize(viewport)
      await page.waitForFunction(landscape=>{
        const {canvas,stage}=stageApp
        return (canvas.width>canvas.height)===landscape && stage.children.find(g=>g.label==='room').visible
      },viewport.width>viewport.height)
      assert.deepEqual(await sample(),weather)
      assert.deepEqual(await page.evaluate(()=>watch.state),original)
      assert.equal(await page.evaluate(()=>stageApp.renderer.resolution),previewScale)
    }
  }
  await page.reload()
  await ready(page)
  assert.deepEqual(await sample(),weather)
  await page.locator('#exit').click()
  await page.waitForFunction(()=>!stageApp.stage.children.find(g=>g.label==='room').visible)
  assert.deepEqual(await sample(),weather)
  console.log('OK',page.viewportSize(),kind,'through zoom, room and reload')
}

async function reloadLightning(page) {
  await page.evaluate(()=>{
    sessionStorage.setItem('now','3746840')
    window.now=3746840
    watch.tick()
  })
  await page.waitForFunction(()=>window.frame.flash>0)
  await page.locator('#settings').click()
  await page.locator('#lightning').uncheck()
  await page.waitForFunction(()=>window.frame.flash===0)
  await page.reload()
  await ready(page)
  assert.ok(await page.evaluate(()=>watch.state.motion && watch.state.lightning===false &&
    window.frame.flash===0 && window.frame.thunderstorm===1))
  await page.locator('#settings').click()
  assert.equal(await page.locator('#lightning').isChecked(),false)
  await page.locator('#lightning').check()
  await page.waitForFunction(()=>window.frame.flash>0)
  console.log('OK',page.viewportSize(),'lightning setting through reload')
}

// Cover the end of the long session in the quick check too, including a
// reload inside the tower where the exterior door is never positioned.
async function reloadViews(page) {
  const expected=structuredClone(seed)
  advance(expected,7200000)
  await page.evaluate(now=>{
    window.now=now
    sessionStorage.setItem('now',String(now))
    watch.tick()
  },expected.savedAt)
  for(const inside of [true,false]) {
    await navigate(page,'#enter')
    expected.journal.inside=inside
    assert.deepEqual(await page.evaluate(()=>readSave()),expected)
    await page.reload()
    await ready(page)
    assert.equal(await page.evaluate(()=>stageApp.stage.children.find(g=>g.label==='room').visible),inside)
    assert.deepEqual(await page.evaluate(()=>watch.state),expected)
    assert.deepEqual(await page.evaluate(()=>readSave()),expected)
  }
  console.log('OK',page.viewportSize(),'2 h simulated save, reload in room and on coast')
}

const sizes=[[1440,900,false],[390,844,true]]

async function acceptance() {
  await background()
  await layout()
  await islandCalendar()
  await keyboard()
  for (const size of sizes) {
    const birds=await open(...size)
    await checkSightings(birds.page)
    await birds.close()
    const weather=await open(...size)
    await reloadShower(weather.page,90000,'rain')
    await reloadLightning(weather.page)
    await weather.page.reload()
    await ready(weather.page)
    await reloadShower(weather.page,26550000,'snow')
    await weather.close()
    const reload=await open(...size)
    await reloadViews(reload.page)
    await reload.close()
    const {page,close}=await open(...size)
    await matrix(page)
    await close()
    if (!process.argv.includes('--quick')) {
      const run=await open(...size)
      await performanceCheck(run.page)
      await endurance(run.page)
      await run.close()
      const slow=await open(...size)
      await particleCheck(slow.page)
      await slow.close()
    }
  }
}

try {
  browser=await chromium.launch({channel:'chrome', args:['--enable-precise-memory-info'],
    ignoreDefaultArgs:['--disable-backgrounding-occluded-windows','--disable-renderer-backgrounding','--disable-background-timer-throttling']})
  if(realTime) {
    console.log('Chrome',browser.version())
    await Promise.all(sizes.map(async size=>{
      const {page,close}=await open(...size)
      await realtime(page,seed,ready)
      await close()
    }))
  } else await acceptance()
} finally {
  await browser?.close()
  await server.close()
}
