import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { afterMist } from './yearsFixture.mjs'
import { nextNight, yearOf } from '../src/game/calendar.js'
import { importProgress, exportProgress } from '../src/game/state.js'

const state=afterMist()
state.elapsed=nextNight(state.elapsed)+120000
state.journal.light=6000
Object.assign(state,{closeWarning:'off',motion:false,autoSleep:false,task:null,progress:0})
Object.assign(state.built,{lamps:3000000,arbor:14000000,hut:18000000})
for(const key of ['lamp','nightstand','teaTable','lectern','chartDesk','teaLight','deskLamp','stairLight','hammock']) {
  state.workshop.pieces[key]={shown:true,at:state.elapsed}
}
state.workshop.plans=[
  {kind:'wood',amount:10000,title:'Holz sammeln',progress:0,started:state.elapsed,finished:null},
  {kind:'fish',amount:5000,title:'Am Steg',progress:0,started:state.elapsed,finished:null},
]
state.workshop.active=0
assert.ok(importProgress(exportProgress(state,false),false))
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({channel:'chrome'})
try {
  for(const [width,height,artScale] of [[1280,800,4],[320,568,1],[568,320,4]]) {
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},reducedMotion:'reduce'})
    page.setDefaultTimeout(10000)
    const errors=[]
    page.on('pageerror',err=>{errors.push(err.message);console.error(err.stack)})
    await page.addInitScript(seed=>{
      const slot='licht-ueber-der-see:v1'
      if(!localStorage.getItem(slot)) localStorage.setItem(slot,JSON.stringify(seed))
      Date.now=()=>seed.savedAt
      history.replaceState({resumeWatch:true},'')
    },{...state,artScale})
    const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')))
    const click=selector=>page.click(selector)
    const escape=()=>page.keyboard.press('Escape')
    const shot=async label=>{
      if(process.argv.includes('--screenshots')) {
        await page.waitForTimeout(300)
        await page.screenshot({path:'dist/lights-'+width+'-'+label+'.png'})
      }
    }
    const ready=async room=>{
      await page.waitForSelector('#room-light[data-room='+room+']')
      await page.waitForFunction(()=>document.querySelector('#scene').width!==300)
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
      assert.deepEqual(errors,[])
      assert.ok(await page.locator('.toolbar').evaluate(el=>el.scrollWidth<=el.clientWidth+1),room+' toolbar '+width)
    }
    const panel=async (room,keys)=>{
      await ready(room)
      await shot(room+'-dark')
      await click('#room-light')
      await page.waitForSelector('#light-switches:popover-open')
      assert.equal(await page.locator('[data-light][aria-pressed=true]').count(),0)
      await shot(room+'-menu')
      for(const key of keys) {
        const selector='[data-light='+key+']'
        await click(selector)
        assert.equal(await page.getAttribute(selector,'aria-pressed'),'true')
        assert.equal((await saved()).nightLights.on[key],true)
      }
      assert.equal(await page.locator('[data-light][aria-pressed=true]').count(),keys.length)
      await escape()
      await page.waitForSelector('#light-switches',{state:'hidden'})
      await ready(room)
      await shot(room+'-on')
    }
    await page.goto(server.resolvedUrls.local[0])
    await panel('coast',['dock','stepMiddle','porch'])
    await click('#to-bay')
    await panel('bay',['bayRight','boathouse'])
    await click('#from-bay')
    await click('#to-cliffs')
    await panel('cliffs',['fogBell','hammock'])
    await click('#from-cliffs')
    await click('#to-lantern')
    await panel('lantern',['deskLamp','teaLight'])
    await click('#from-lantern')
    await click('#enter')
    await ready('study')
    await click('#desk-lamp')
    assert.ok((await saved()).nightLights.on.study)
    await click('#to-chartroom')
    await ready('chartroom')
    await shot('chartroom-dark')
    await click('#room-light')
    assert.ok((await saved()).nightLights.on.chartroom)
    await shot('chartroom-on')
    await click('#from-chartroom')
    await click('#to-bedroom')
    await panel('bedroom',['books','bedside'])
    await click('#candles')
    if(await page.isVisible('#sill-candle')) {
      await click('#sill-candle')
      const on=(await saved()).nightLights.on
      assert.ok(on.sill && !on.books && on.bedside)
      await click('#sill-candle')
    }
    const before=(await saved()).nightLights
    assert.ok(!before.on.books && before.on.bedside)
    await page.reload()
    await ready('bedroom')
    assert.deepEqual((await saved()).nightLights,before)
    if(width===1280) for(const lang of ['en','de']) {
      const en=lang==='en'
      await click('#settings')
      await page.selectOption('#language',lang)
      await page.waitForSelector('html[lang='+lang+'] #room-light[data-room=bedroom]')
      await page.reload()
      await ready('bedroom')
      assert.deepEqual((await saved()).nightLights,before)
      await click('#room-light')
      assert.equal(await page.innerText('[data-light=books] span'),en?'Off':'Aus')
      assert.equal(await page.innerText('[data-light=bedside] span'),en?'On':'An')
      await shot(lang)
      await escape()
      await click('#tasks')
      await click('#active-plan')
      assert.deepEqual(await page.locator('#crafts article h3').allTextContents(),[en?'Gather wood':'Holz sammeln','Am Steg'])
      await escape()
      await click('#journal')
      await click('[data-page=archive]')
      if(!en) assert.equal(await page.inputValue('#archive-search'),'Coastal sketches Year '+yearOf(state.surveys[0].at))
      await page.fill('#archive-search','')
      if(!await page.isVisible('#category')) await click('#archive-filters summary')
      await page.selectOption('#category',en?'Sketches':'Skizzen')
      assert.equal(await page.locator('#archive-sketches option').count(),state.surveys.length)
      await page.fill('#archive-search',(en?'Coastal sketches Year ':'Küstenskizzen Jahr ')+yearOf(state.surveys[0].at))
      assert.equal(await page.locator('#archive-sketches option').count(),1)
      await click('#logbook .done')
    }
    assert.deepEqual(errors,[])
    console.log('OK',width,height,artScale,'lights, rooms, reload')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
