import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { HOUR } from '../src/game/supplies.js'
import { projects } from '../src/game/construction.js'
import { atBay } from './bayFixture.mjs'

const server = await createServer({ server:{ host:'127.0.0.1',port:0,watch:null,hmr:false } })
await server.listen()
let browser
try {
  browser = await chromium.launch({channel:'chrome'})
  for (const [width,height] of [[1280,800],[320,568]]) {
    const page = await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:width<500,hasTouch:width<500})
    await page.addInitScript(enterGameOnLoad)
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
    const press=selector=>width<500?page.tap(selector):page.click(selector)
    const checkTabsAtEnd=async selector=>{
      const tabs=page.locator('#cards .sections')
      const before=await tabs.boundingBox()
      const last=page.locator(selector).last()
      await last.scrollIntoViewIfNeeded()
      assert.deepEqual(await tabs.boundingBox(),before)
      assert.ok(await last.evaluate(el=>{
        const {left,top,width,height}=el.getBoundingClientRect()
        return el.contains(document.elementFromPoint(left+width/2,top+height/2))
      }))
    }
    const checkWorkshopTabs=async ()=>{
      await page.locator('#workshop').evaluate(el=>{el.scrollTop=el.scrollHeight})
      assert.ok(await page.locator('.book-tabs [data-shop]:visible').evaluateAll(tabs=>
        tabs.length>=4 && tabs.every(tab=>{
          const r=tab.getBoundingClientRect()
          return tab.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })), 'Workshop tabs at '+width)
      await press('[data-shop=years]')
      assert.equal(await page.getAttribute('.book-tabs [data-shop=years]','aria-pressed'),'true')
    }
    const switchFromBench=async (target,built)=>{
      await navigate(page,'#open-workshop',press)
      assert.ok(await page.isVisible('#workshop'))
      if (built) await checkWorkshopTabs()
      else assert.ok(await page.isVisible('[data-buy=bench]'))
      if (target==='coast') await navigate(page,'#coast',press)
      else {
        await navigate(page,'#upgrades',press)
        await press('[data-section='+target+']')
        assert.ok(await page.isVisible('#cards [data-section='+target+'][aria-pressed=true]'))
        if (!await page.isVisible('#cards .card:visible')) await press('#cards summary')
        await checkTabsAtEnd('#cards .card:visible')
      }
      assert.ok(await page.isVisible('#cards .card'))
      assert.ok(await page.isHidden('#crafts'))
    }
    const jump=async t=>{
      await page.evaluate(t=>sessionStorage.setItem('now',String(t)),t)
      await page.reload()
      await ready()
    }
    await page.goto(server.resolvedUrls.local[0])
    await ready()
    await navigate(page,'#upgrades')
    await switchFromBench('gear',false)
    await switchFromBench('shore',false)
    await switchFromBench('island',false)
    const projectType=selector=>page.locator('#cards '+selector).first().evaluate(el=>{
      const {fontFamily,fontVariantNumeric,color}=getComputedStyle(el)
      return {fontFamily,fontVariantNumeric,color}
    })
    const title=await projectType('[data-key=shelter] .name')
    assert.match(title.fontFamily,/Jersey 10/)
    assert.equal((await projectType('[data-key=garden] .name')).color,title.color)
    for (const selector of ['#building-status','.name small','.benefit','.details','.shortfall']) {
      const type=await projectType(selector)
      assert.match(type.fontFamily,/Nunito/)
      assert.equal(type.fontVariantNumeric,'tabular-nums',selector)
    }
    assert.equal((await projectType('.requirement')).color,(await projectType('.shortfall')).color)
    const readyColor=(await projectType('[data-group=ready] h3')).color
    await click('shelter')
    await shot('menu')
    assert.equal((await save()).jobs.shelter,360000)
    assert.ok(await page.evaluate(()=>document.querySelector('#cards').scrollWidth<=document.querySelector('#cards').clientWidth))
    await press('#menu-close')
    const oilBuilding = async () => {
      await press('.status')
      const active=await page.locator('[data-key=oil]').evaluate(card=>card.classList.contains('active'))
      await navigate(page,'#upgrades',press)
      await press('[data-section=gear]')
      return active
    }
    assert.equal(await oilBuilding(),false)
    await click('store')
    assert.equal((await save()).queued,'store')
    assert.match((await projectType('[data-key=store] strong')).fontFamily,/Jersey 10/)
    await press('#menu-close')
    assert.equal(await oilBuilding(),false)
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
    const full={...initial,journal:{...atBay().journal,wood:0},legacyChaptersUntil:10*HOUR,
      elapsed:154*HOUR+900000, savedAt:960000,plot:2,store:5,
      workshop:{built:44*HOUR,pieces:{},years:{},plans:[],bound:[],active:null},
      levels:{pier:5,lens:5,axe:5},wood:120000,fish:21000,coins:30000,rainWater:100000,
      built:Object.fromEntries(Object.keys(projects).map(k=>[k,8*HOUR]))}
    Object.assign(full.built,{landing:12*HOUR,boathouse:44*HOUR,rowboat:60*HOUR,depot:24*HOUR,
      fogBell:48*HOUR,observatory:74*HOUR,chartroom:86*HOUR,breakwater:140*HOUR})
    await page.addInitScript(data=>{
      if (sessionStorage.getItem('now')==='960000') localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(data))
    },full)
    await jump(960000)
    assert.equal(Object.keys((await save()).built).length,Object.keys(projects).length)
    await shot('finished')
    await navigate(page,'#enter',press)
    await press('#bench')
    await checkWorkshopTabs()
    await page.keyboard.press('Escape')
    await press('#exit')
    await page.click('#to-bay')
    await page.waitForFunction(()=>!document.querySelector('#bay-controls').hidden)
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
    await shot('bay')
    await page.click('#bucht')
    await page.click('[data-break=boatshed]')
    assert.equal((await save()).manualLeisure,'boatshed')
    await page.click('#from-bay')
    await navigate(page,'#upgrades')
    await page.click('[data-section=island]')
    assert.ok(await page.isHidden('[data-key=vane]'))
    await press('#cards summary')
    assert.match(await page.textContent('[data-key=vane]'),/Wind aus/)
    assert.equal((await projectType('[data-key=vane] .details')).color,readyColor)
    assert.equal((await projectType('[data-key=vane] small')).color,readyColor)
    const islandCount=await page.locator('#cards .card:visible').count()
    await shot('finished-menu')
    await press('[data-section=shore]')
    assert.ok(await page.isHidden('[data-key=rowboat]'))
    await press('#cards summary')
    assert.equal(islandCount+await page.locator('#cards .card:visible').count(),Object.keys(projects).length+2)
    await press('[data-section=island]')
    assert.ok(await page.isVisible('[data-key=vane]'))
    await switchFromBench('gear',true)
    await switchFromBench('coast',true)
    await click('smoke')
    assert.ok(await page.isDisabled('[data-key=smoke]'))
    assert.equal((await save()).fish,20000)
    await shot('smoke')
    await press('#menu-close')
    await page.click('#laube')
    await page.click('[data-break=coveredTea]')
    assert.equal((await save()).manualLeisure,'coveredTea')
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
    await shot('tea')
    await navigate(page,'#journal')
    await page.click('[data-page=log]')
    assert.match(await page.textContent('#records'),/Unter dem Dach/)
    assert.match(await page.textContent('#records'),/Drei freie Plätze/)
    assert.match(await page.textContent('#records'),/Das Flugbrett/)
    await page.click('[data-page=album]')
    await page.click('[data-action=season-1]')
    await page.click('[data-action=slot-8]')
    await page.click('[data-action=gather]')
    assert.match(await page.textContent('#specimen'),/Blütenbesuch/)
    assert.equal((await save()).journal.bee1,full.elapsed)
    await shot('bee')
    await jump(960000+1440000)
    assert.equal((await save()).smoked,2000)
    assert.equal((await save()).journal.bee1,full.elapsed)
    await navigate(page,'#upgrades')
    await navigate(page,'#coast',press)
    await click('provisions')
    assert.equal((await save()).smoked,0)
    assert.equal((await save()).fish,2030)
    assert.deepEqual(errors,[])
    await page.close()
  }
  console.log('Bauplätze, Vormerkungen, Fertigstellung und Küstenansicht geprüft.')
} finally {
  await browser?.close()
  await server.close()
}
