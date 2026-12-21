import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { HOUR } from '../src/game/supplies.js'
import { projects } from '../src/game/construction.js'

const server = await createServer({ server:{ host:'127.0.0.1',port:0,watch:null,hmr:false } })
await server.listen()
let browser
try {
  browser = await chromium.launch({channel:'chrome'})
  for (const [width,height] of [[1280,800],[320,568]]) {
    const page = await browser.newPage({viewport:{width,height},isMobile:width<500,hasTouch:width<500})
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    const initial={...newGame(0), motion:false, wood:500,fish:250,coins:1000, journal:{wood:0}}
    await page.addInitScript(data=>{
      const key='licht-ueber-der-see:v1'
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(data))
      Date.now=()=>Number(sessionStorage.getItem('now')??0)
    },initial)
    page.setDefaultTimeout(10000)
    const shot=async label=>{
      if(process.argv.includes('--screenshots')) await page.screenshot({path:join(process.env.PREVIEW_DIR ?? tmpdir(),'alone-sites-'+width+'-'+label+'.png')})
    }
    const ready=async()=>{
      await page.waitForFunction(()=>document.querySelector('#scene').width!==300)
      await page.evaluate(()=>document.fonts.ready)
    }
    const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')))
    const click=key=>page.click('[data-key="'+key+'"]')
    const jump=async t=>{
      await page.evaluate(t=>sessionStorage.setItem('now',String(t)),t)
      await page.reload()
      await ready()
    }
    await page.goto(server.resolvedUrls.local[0])
    await ready()
    await page.click('#upgrades')
    await page.click('[data-section=projects]')
    await click('shelter')
    await shot('menu')
    assert.equal((await save()).jobs.shelter,360000)
    assert.ok(await page.evaluate(()=>document.querySelector('#cards').scrollWidth<=document.querySelector('#cards').clientWidth))
    await page.click('[data-section=supplies]')
    await click('store')
    assert.equal((await save()).queued,'store')
    await click('store')
    assert.equal((await save()).queued,null)
    await click('store')
    await jump(200000)
    await shot('building')
    await jump(360000)
    assert.equal((await save()).built.shelter,360000)
    assert.equal((await save()).jobs.store,960000)
    await jump(960000)
    assert.equal((await save()).store,1)
    const full={...initial,elapsed:8*HOUR+180000, savedAt:960000,plot:2,store:5,
      levels:{pier:5,lens:5,axe:5},wood:120000,rainWater:100000,
      built:Object.fromEntries(Object.keys(projects).map(k=>[k,5*HOUR]))}
    await page.addInitScript(data=>localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(data)),full)
    await jump(960000)
    assert.equal(Object.keys((await save()).built).length,6)
    await shot('finished')
    await page.click('#upgrades')
    await page.click('[data-section=projects]')
    assert.match(await page.textContent('[data-key=vane]'),/Wind aus/)
    await shot('finished-menu')
    await page.click('#upgrades')
    await page.click('#journal')
    await page.click('[data-page=log]')
    assert.match(await page.textContent('#records'),/Unter dem Dach/)
    assert.match(await page.textContent('#records'),/Drei freie Plätze/)
    assert.deepEqual(errors,[])
    await page.close()
  }
  console.log('Bauplätze, Vormerkungen, Fertigstellung und Küstenansicht geprüft.')
} finally {
  await browser?.close()
  await server.close()
}
