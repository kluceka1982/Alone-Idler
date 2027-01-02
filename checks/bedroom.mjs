import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import { finishAtBench } from './workshopFixture.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { bedroomPieces } from '../src/game/workshop.js'

const server = await createServer({
  server:{host:'127.0.0.1',port:0,watch:null},
})
await server.listen()
let browser

// Listen to each bus in isolation, using the browser's real synthesis graph.
async function sleepAudio(page) {
  const peaks=await page.evaluate(async()=>{
    const {createAudio}=await import('/src/audio.js')
    const rate=24000
    const context=new OfflineAudioContext(1,rate*9,rate)
    window.AudioContext=class { constructor(){ return context } }
    context.resume=async()=>{}
    const mix=createAudio()
    mix.setMusic({season:0,night:true},true)
    await mix.enable(true,{environmentMuted:true})
    delete context.resume
    mix.ambience({}, {},'bedroom','sleep')
    const sea=context.suspend(3), silent=context.suspend(6)
    const rendered=context.startRendering()
    await sea
    mix.setLevels({musicMuted:true})
    await context.resume()
    await silent
    mix.setLevels({musicMuted:true,environmentMuted:true})
    await context.resume()
    const samples=(await rendered).getChannelData(0)
    return [1,4,7].map(t=>samples.subarray(t*rate,(t+2)*rate).reduce((max,x)=>Math.max(max,Math.abs(x)),0))
  })
  assert.ok(peaks[0]>0 && peaks[1]>0 && peaks[0]<1 && peaks[1]<1)
  assert.equal(peaks[2],0)
}

// Isolate each loop from the surf and music. Compare the same stretch of
// samples a loop later so random sparks don't skew the volume check.
async function hearthAudio(page) {
  for(const [name,period] of [['stove',11],['purr',8],['kettle',11]]) {
    const levels=await page.evaluate(async ({period,kettle})=>{
      const {createAudio}=await import('/src/audio.js')
      // The fire is generated at the device rate, the kettle at 24 kHz.
      // Both loop after 11 seconds. Leave seasonal sounds switched off.
      const rate=48000
      const context=new OfflineAudioContext(1,rate*(period*2+10),rate)
      window.AudioContext=class { constructor(){ return context } }
      context.resume=async()=>{}
      const sources=[]
      const source=context.createBufferSource.bind(context)
      context.createBufferSource=()=>{
        const node=source()
        sources.push(node)
        return node
      }
      const mix=createAudio()
      mix.setMusic({season:0,night:true},!kettle)
      await mix.enable(true,{musicMuted:true})
      delete context.resume
      const sampleRate=period===11 && !kettle?rate:24000
      for(const node of sources) {
        if(node.buffer.duration!==period || node.buffer.sampleRate!==sampleRate) node.disconnect()
      }
      const frame={wind:0,surf:0,rain:0,sky:{daylight:0}}
      const room=home=>mix.ambience(frame,{},(kettle?!home:home)?'bedroom':'study','sleep')
      room(true)
      const half=context.suspend(period),leave=context.suspend(2*period)
      const back=context.suspend(2*period+5),mute=context.suspend(2*period+8)
      const result=context.startRendering()
      await half
      mix.setLevels({musicMuted:true,environment:0.5})
      await context.resume()
      await leave
      room(false)
      await context.resume()
      await back
      room(true)
      await context.resume()
      await mute
      mix.setLevels({musicMuted:true,environmentMuted:true})
      await context.resume()
      const samples=(await result).getChannelData(0)
      function rms(a,b) {
        const slice=samples.subarray(a*rate,b*rate)
        return Math.sqrt(slice.reduce((sum,x)=>sum+x*x,0)/slice.length)
      }
      const start=2*period
      return [rms(3,period),rms(period+3,start),rms(start+4,start+5),rms(start+7,start+8),rms(start+9,start+10)]
    },{period,kettle:name==='kettle'})
    const [full,half,away,back,muted]=levels
    assert.ok(full>0 && full<0.01,name+' should be audible but quiet')
    assert.ok(Math.abs(half/full-0.25)<0.01,name+' should follow the quadratic environment slider')
    assert.ok(away<full*0.001 && back>away && muted===0,name+' should fade out, return and mute')
    console.log('OK',name,name==='kettle'?'study':'sleep','volume, room change, mute',levels)
  }
}

try {
  browser = await chromium.launch({channel:'chrome'})
  for (const [width,height] of [[1280,800],[320,568],[844,390]]) {
    const mobile = width < 900
    const page = await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    page.setDefaultTimeout(5000)
    const errors = []
    page.on('pageerror',e=>errors.push(e.message))
    page.on('console',m=>{ if (m.type()==='error') errors.push(m.text()) })
    await page.addInitScript(seed=>{
      const key='licht-ueber-der-see:v1'
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(seed))
      window.readSave=()=>JSON.parse(localStorage.getItem(key))
      window.now=Number(sessionStorage.getItem('now'))
      Date.now=()=>window.now
      window.notes=[]
      const start=OscillatorNode.prototype.start
      OscillatorNode.prototype.start=function(...args) {
        window.notes.push(this.frequency.value)
        return start.apply(this,args)
      }
      // Resume directly so the start screen does not open its own audio context.
      history.replaceState({resumeWatch:true},'')
      window.contexts=0
      window.AudioContext=class extends AudioContext {
        constructor() {super(); window.contexts++}
      }
    },{...newGame(0),closeWarning:'off',sound:true,plot:2,store:5,oil:29,wood:90000,fish:45000,coins:140000,motion:false})
    const click=selector=>mobile?page.tap(selector):page.click(selector)
    const saved=()=>page.evaluate(()=>readSave())
    const shot=async label=>{
      if (process.argv.includes('--screenshots')) await page.screenshot({path:'dist/bed-'+width+'-'+label+'.png'})
    }
    const waitFrame=()=>page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
    await page.goto(server.resolvedUrls.local[0],{timeout:30000})
    await page.waitForFunction(()=>document.querySelector('#door').style.left)
    assert.equal(await page.evaluate(()=>contexts),0)
    await navigate(page,'#tasks',click)
    await shot('tasks')
    await click('#visit-bed')
    await page.waitForFunction(()=>notes.length>0)
    await waitFrame()
    await shot('empty')
    assert.equal(await page.getAttribute('#room-light','aria-label'),'Lichter')
    assert.deepEqual((await saved()).lighting.day,{})
    await click('#candles')
    assert.deepEqual((await saved()).lighting.day,{books:true})
    await click('#to-study')
    assert.equal(await page.getAttribute('#room-light','data-lit'),'false')
    await click('#desk-lamp')
    assert.equal(await page.getAttribute('#room-light','data-lit'),'true')
    assert.deepEqual((await saved()).lighting.day,{study:true,books:true})
    await navigate(page,'#room-light',click)
    const studySwitch=page.locator('[data-light=study] span')
    const switchPosition=()=>studySwitch.evaluate(el=>getComputedStyle(el,'::after').backgroundPosition)
    const litPosition=await switchPosition()
    await click('[data-light=study]')
    assert.equal(await page.getAttribute('[data-light=study]','aria-pressed'),'false')
    assert.notEqual(await switchPosition(),litPosition)
    await page.keyboard.press('Escape')
    await page.waitForSelector('#light-switches',{state:'hidden'})
    await click('#to-bedroom')
    await navigate(page,'#room-light',click)
    assert.equal(await page.getAttribute('[data-light=books]','aria-pressed'),'true')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#light-switches',{state:'hidden'})
    assert.ok(await page.isHidden('#night-mode'))
    await click('#decorate')
    await click('#bed-bench')
    await click('[data-buy=bench]')
    await finishAtBench(page,'bench')
    await shot('shop')
    for (const key of bedroomPieces) {
      await click('[data-buy='+key+']')
      await finishAtBench(page,key)
      assert.equal((await saved()).workshop.pieces[key].shown,false)
    }
    const afterCraft=await saved()
    await click('[data-place=lamp]')
    await shot('choices')
    for (const key of bedroomPieces) {
      await click('[data-decor='+key+']')
      assert.ok((await saved()).workshop.pieces[key].shown)
    }
    await click('[data-decor=lamp]')
    assert.equal((await saved()).workshop.pieces.lamp.shown,false)
    await click('[data-decor=lamp]')
    await click('#decorate')
    await click('#sleep')
    await page.waitForFunction(()=>document.documentElement.classList.contains('asleep'))
    assert.equal((await saved()).sleepSince,afterCraft.elapsed)
    assert.deepEqual((await saved()).lighting.day,{books:true})
    await navigate(page,'#room-light',click)
    await click('[data-light=garland]')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#light-switches',{state:'hidden'})
    await click('#candles')
    assert.deepEqual((await saved()).lighting.day,{garland:true})
    assert.equal((await saved()).sleepSince,afterCraft.elapsed)
    assert.equal(await page.getAttribute('#night-mode','aria-pressed'),'false')
    const beforeDim=await saved()
    await click('#night-mode')
    assert.deepEqual(await saved(),{...beforeDim,nightMode:true})
    assert.equal(await page.getAttribute('#night-mode','aria-pressed'),'true')
    await navigate(page,'#tasks',click)
    assert.equal(await page.getAttribute('#rest-night-mode','aria-pressed'),'true')
    await click('#rest-night-mode')
    assert.equal(await page.getAttribute('#night-mode','aria-pressed'),'false')
    await click('#menu-close')
    await click('#sleep')
    assert.equal((await saved()).sleepSince,null)
    await page.evaluate(t=>window.now=t+90000,afterCraft.savedAt)
    await page.waitForFunction(()=>document.documentElement.matches('.night.asleep') && notes.some(n=>Math.abs(n-98)<0.1))
    await page.evaluate(t=>window.now=t+110000,afterCraft.savedAt)
    await page.waitForFunction(()=>document.querySelector('#bed-status').textContent.includes('0:20'))
    await click('#settings')
    for (const key of ['music','environment']) {
      await click('[data-channel='+key+']')
      assert.ok((await saved()).volumes[key+'Muted'])
    }
    await page.keyboard.press('Escape')
    await page.evaluate(t=>sessionStorage.setItem('now',String(t+135000)),afterCraft.savedAt)
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#scene').width!==300 && document.documentElement.matches('.night.asleep'))
    assert.equal(await page.evaluate(()=>contexts),0)
    const state=await saved()
    assert.equal(state.slept-afterCraft.slept,45000)
    assert.equal(state.energy,960000)
    assert.equal(state.bedroom,true)
    assert.deepEqual(state.lighting.day,{garland:true})
    assert.equal(await page.getAttribute('#room-light','aria-label'),'Lichter')
    await navigate(page,'#room-light',click)
    assert.equal(await page.locator('[data-light][aria-pressed=true]').count(),0)
    await click('[data-light=books]')
    await click('[data-light=bedside]')
    await click('[data-light=books]')
    assert.deepEqual((await saved()).lighting.night,{bedside:true})
    await page.keyboard.press('Escape')
    await page.waitForSelector('#light-switches',{state:'hidden'})
    assert.ok(await page.isVisible('#bedroom'))
    assert.ok(bedroomPieces.every(k=>state.workshop.pieces[k].shown))
    assert.ok(state.volumes.musicMuted && state.volumes.environmentMuted)
    assert.match(await page.textContent('#toast'),/Geschlafen/)
    await navigate(page,'#journal',click)
    await click('[data-page=log]')
    assert.match(await page.textContent('#records'),/Zwei Schubladen/)
    await page.keyboard.press('Escape')
    await page.waitForSelector('#toast',{state:'hidden',timeout:8500})
    assert.ok(await page.evaluate(()=>getComputedStyle(document.querySelector('#scene')).filter.includes('brightness(0.9)')))
    await shot('night')
    assert.ok(await page.locator('#bedroom, #bed-tools, .toolbar').evaluateAll(nodes=>nodes.every(el=>el.scrollWidth<=el.clientWidth+1)))
    await click('#night-mode')
    const dimmed=()=>page.waitForFunction(()=>{
      const filter=getComputedStyle(document.querySelector('#scene')).filter
      return filter.includes('brightness(0.52)') && filter.includes('saturate(0.48)')
    })
    await dimmed()
    await shot('dimmed')
    await click('#to-study')
    await dimmed()
    await navigate(page,'#enter',click)
    await dimmed()
    await navigate(page,'#tasks',click)
    await click('#visit-bed')
    await page.reload()
    await page.waitForSelector('html.asleep.dimmed #night-mode[aria-pressed=true]')
    await dimmed()
    await click('#sleep')
    assert.equal((await saved()).sleepSince,null)
    assert.ok(await page.isHidden('#night-mode'))
    assert.ok(!await page.locator('html').evaluate(el=>el.classList.contains('dimmed')))
    await click('#to-study')
    await click('#to-bedroom')
    await click('#sleep')
    await page.waitForSelector('html.asleep.dimmed')
    await navigate(page,'#tasks',click)
    await click('[data-key=fish]')
    assert.equal((await saved()).sleepSince,null)
    assert.equal((await saved()).task,'fish')
    assert.ok(await page.isHidden('#night-mode'))
    await navigate(page,'#enter',click)
    assert.ok(await page.isHidden('#entry'))
    if (!mobile) {
      await sleepAudio(page)
      await hearthAudio(page)
    }
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'bedroom, crafting, sleep, audio, reload, console')
    await page.close()
  }
  const silent=await browser.newPage({locale:'de-DE'})
  await silent.addInitScript(enterGameOnLoad)
  const errors=[]
  silent.on('pageerror',e=>errors.push(e.message))
  await silent.addInitScript(()=>{ window.AudioContext=undefined })
  await silent.goto(server.resolvedUrls.local[0])
  await silent.click('#sound')
  await silent.waitForSelector('#toast')
  await navigate(silent,'#tasks')
  await silent.click('#rest-toggle')
  await silent.waitForSelector('html.asleep')
  await navigate(silent,'#tasks')
  await silent.click('[data-key=wood]')
  assert.equal(await silent.textContent('#work'),'Holz sammeln')
  assert.deepEqual(errors,[])
  await silent.close()
  console.log('OK sleep and work without Web Audio')
} finally {
  await browser?.close()
  await server.close()
}
