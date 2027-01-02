import { navigate } from './watchNavigation.mjs'
import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { afterMist } from './yearsFixture.mjs'
import { nextDawn, nextNight, yearOf } from '../src/game/calendar.js'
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
      window.now=JSON.parse(localStorage.getItem(slot)).savedAt
      Date.now=()=>window.now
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
      await page.waitForSelector('#room-light[data-room='+room+']',{state:'attached'})
      await page.waitForFunction(()=>document.querySelector('#scene').width!==300)
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
      assert.deepEqual(errors,[])
      assert.ok(await page.locator('.toolbar').evaluate(el=>el.scrollWidth<=el.clientWidth+1),room+' toolbar '+width)
    }
    const panel=async (room,keys)=>{
      await ready(room)
      await shot(room+'-dark')
      await navigate(page,'#room-light',click)
      await page.waitForSelector('#light-switches:popover-open')
      assert.equal(await page.locator('[data-light][aria-pressed=true]').count(),0)
      await shot(room+'-menu')
      for(const key of keys) {
        const selector='[data-light='+key+']'
        await click(selector)
        assert.equal(await page.getAttribute(selector,'aria-pressed'),'true')
        assert.equal((await saved()).lighting.night[key],true)
      }
      assert.equal(await page.locator('[data-light][aria-pressed=true]').count(),keys.length)
      await escape()
      await page.waitForSelector('#light-switches',{state:'hidden'})
      await ready(room)
      await shot(room+'-on')
    }
    await page.goto(server.resolvedUrls.local[0])
    const switches=async (period,keys)=>{
      await page.waitForSelector('#light-'+period+'[aria-selected=true]')
      assert.equal(await page.getAttribute('#light-options','aria-labelledby'),'light-'+period)
      assert.equal(await page.locator('#light-switches [aria-selected=true]').count(),1)
      assert.ok(await page.isVisible('#light-switches'))
      const lit=await page.locator('[data-light][aria-pressed=true]').evaluateAll(nodes=>nodes.map(el=>el.dataset.light))
      assert.deepEqual(lit.sort(),keys.sort())
      assert.deepEqual(errors,[])
    }
    const allLights=async period=>{
      const before=(await saved()).lighting
      const keys=await page.locator('[data-light]').evaluateAll(items=>items.map(item=>item.dataset.light))
      assert.ok(keys.length>1)
      assert.ok(await page.isDisabled('#lights-all-off'))
      await click('#lights-all-on')
      await switches(period,[...keys])
      const expected=structuredClone(before)
      for(const key of keys) expected[period][key]=true
      assert.deepEqual((await saved()).lighting,expected)
      assert.ok(await page.isDisabled('#lights-all-on'))
      await shot(period+'-all-on')
      await click('[data-light='+keys.at(-1)+']')
      assert.ok(await page.isEnabled('#lights-all-on'))
      assert.ok(await page.isEnabled('#lights-all-off'))
      await switches(period,keys.slice(0,-1))
      await click('#lights-all-off')
      await switches(period,[])
      assert.deepEqual((await saved()).lighting,before)
      assert.ok(await page.isDisabled('#lights-all-off'))
    }
    const advanceTo=async (boundary,offset=0)=>{
      const s=await saved()
      const elapsed=boundary(s.elapsed)+offset
      await page.evaluate(now=>window.now=now,s.savedAt+elapsed-s.elapsed)
      await page.waitForFunction(time=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).elapsed===time,elapsed)
    }
    const tabs=async (name,values)=>{
      for(const value of values) {
        const tab='[data-'+name+'='+value+']'
        await click(tab)
        assert.equal(await page.getAttribute(tab,'aria-pressed'),'true',tab)
        assert.deepEqual(errors,[])
      }
    }
    const night=['dock','end','stepMiddle','porch']
    await panel('coast',['stepMiddle','porch'])
    await navigate(page,'#room-light',click)
    await advanceTo(nextDawn)
    await switches('day',[])
    await allLights('day')
    await click('#light-night')
    await switches('night',['stepMiddle','porch'])
    for(const key of ['dock','end']) await click('[data-light='+key+']')
    await switches('night',night)
    assert.deepEqual((await saved()).lighting.day,{})
    assert.equal(await page.getAttribute('#room-light','data-lit'),'false')
    await page.focus('#light-night')
    await page.keyboard.press('ArrowLeft')
    await switches('day',[])
    await page.keyboard.press('End')
    await switches('night',night)
    await click('#light-day')
    await click('[data-light=path]')
    await click('[data-light=foot]')
    await click('[data-light=foot]')
    await switches('day',['path'])
    // The light popover has its own Escape level. Closing it must leave the
    // main destinations available, even after an absence report arrived.
    await advanceTo(nextNight,-1000)
    await escape()
    await page.waitForSelector('#light-switches',{state:'hidden'})
    assert.ok(await page.isVisible('.toolbar nav'))
    await navigate(page,'#upgrades',click)
    assert.ok(await page.isHidden('#light-switches'))
    await tabs('section',['island','shore','gear'])
    await navigate(page,'#open-workshop',click)
    await tabs('shop',['bedroom','lantern','years','plans','room'])
    await click('#upgrades')
    await tabs('section',['gear','shore','island'])
    await page.evaluate(()=>window.now+=1000)
    await page.waitForFunction(()=>document.querySelector('#light-night').getAttribute('aria-selected')==='true')
    await navigate(page,'#coast',click)
    await navigate(page,'#upgrades',click)
    await tabs('section',['gear'])
    await navigate(page,'#tasks',click)
    await tabs('duty',['leisure','tasks'])
    await escape()
    await navigate(page,'#room-light',click)
    await switches('night',night)
    await click('#light-day')
    await switches('day',['path'])
    await click('[data-light=stairs]')
    await click('#light-night')
    await advanceTo(nextDawn)
    await switches('night',night)
    await escape()
    await navigate(page,'#room-light',click)
    await switches('day',['path','stairs'])
    await page.reload()
    await ready('coast')
    await navigate(page,'#room-light',click)
    await switches('day',['path','stairs'])
    await advanceTo(nextNight)
    await switches('night',night)
    await escape()
    await navigate(page,'#journal',click)
    await tabs('page',['archive','log','book','album','diary'])
    await click('#logbook .close')
    await click('#to-bay')
    await ready('bay')
    await navigate(page,'#room-light',click)
    await allLights('night')
    await click('#light-day')
    await click('#lights-all-on')
    assert.equal(await page.getAttribute('#room-light','data-lit'),'false')
    await click('#light-night')
    await switches('night',[])
    await escape()
    await panel('bay',['bayRight','boathouse'])
    await click('#from-bay')
    await click('#to-cliffs')
    await panel('cliffs',['fogBell','hammock'])
    await click('#from-cliffs')
    await click('#to-lantern')
    await panel('lantern',['deskLamp','teaLight'])
    await click('#from-lantern')
    await navigate(page,'#enter',click)
    await ready('study')
    await click('#desk-lamp')
    assert.ok((await saved()).lighting.night.study)
    await click('#to-chartroom')
    await panel('chartroom',['chartroom'])
    await click('#from-chartroom')
    await click('#to-bedroom')
    await panel('bedroom',['books','bedside'])
    await click('#candles')
    if(await page.isVisible('#sill-candle')) {
      await click('#sill-candle')
      const on=(await saved()).lighting.night
      assert.ok(on.sill && !on.books && on.bedside)
      await click('#sill-candle')
    }
    const before=(await saved()).lighting
    assert.ok(!before.night.books && before.night.bedside)
    await page.reload()
    await ready('bedroom')
    assert.deepEqual((await saved()).lighting,before)
    if(width===1280) for(const lang of ['en','de']) {
      const en=lang==='en'
      await click('#settings')
      await page.selectOption('#language',lang)
      await page.waitForSelector('html[lang='+lang+'] #room-light[data-room=bedroom]',{state:'attached'})
      await page.reload()
      await ready('bedroom')
      assert.deepEqual((await saved()).lighting,before)
      await navigate(page,'#room-light',click)
      assert.equal(await page.innerText('#lights-all-on'),en?'All on':'Alle an')
      assert.equal(await page.innerText('#lights-all-off'),en?'All off':'Alle aus')
      assert.equal(await page.innerText('#light-day'),en?'Day':'Tag')
      assert.equal(await page.innerText('#light-night'),en?'Night':'Nacht')
      await click('#light-day')
      await switches('day',[])
      await click('#light-night')
      await switches('night',['bedside'])
      assert.equal(await page.innerText('[data-light=books] span'),en?'Off':'Aus')
      assert.equal(await page.innerText('[data-light=bedside] span'),en?'On':'An')
      await shot(lang)
      await escape()
      await navigate(page,'#tasks',click)
      await click('#active-plan')
      assert.deepEqual(await page.locator('#crafts article h3').allTextContents(),[en?'Gather wood':'Holz sammeln','Am Steg'])
      await escape()
      await navigate(page,'#journal',click)
      await click('[data-page=archive]')
      if(!en) assert.equal(await page.inputValue('#archive-search'),'Coastal sketches Year '+yearOf(state.surveys[0].at))
      await page.fill('#archive-search','')
      if(!await page.isVisible('#category')) await click('#archive-filters summary')
      await page.selectOption('#category',en?'Sketches':'Skizzen')
      assert.equal(await page.locator('#archive-sketches option').count(),state.surveys.length)
      await page.fill('#archive-search',(en?'Coastal sketches Year ':'Küstenskizzen Jahr ')+yearOf(state.surveys[0].at))
      assert.equal(await page.locator('#archive-sketches option').count(),1)
      await click('#logbook .close')
    }
    assert.deepEqual(errors,[])
    console.log('OK',width,height,artScale,'lights, rooms, reload')
    await page.close()
  }
} finally {
  await browser.close()
  await server.close()
}
