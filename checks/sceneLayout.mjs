import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { afterMist } from './yearsFixture.mjs'
import { DAY } from '../src/game/calendar.js'
import { projects } from '../src/game/construction.js'
import { pieces } from '../src/game/recipes.js'
import { HOUR } from '../src/game/supplies.js'
import { newGame } from '../src/game/state.js'

function furnished() {
  const s=afterMist()
  Object.assign(s,{elapsed:300*HOUR+930000,wall:[0,1,2,3,4],wood:80000,fish:21000,coins:140000,
    motion:false,task:null,progress:0,manualLeisure:null,autoSleep:false,light:90,savedAt:0})
  s.journal.inside=false
  s.journal.wood=0
  s.journal.light=6000
  s.levels={pier:5,lens:5,axe:5}
  for(const key of Object.keys(projects)) s.built[key]??=8*HOUR
  for(const [i,key] of pieces.entries()) s.workshop.pieces[key]={shown:true,at:(90+i*3)*HOUR}
  return s
}

// Measure the elements which would receive a tap, including opaque panels
// and child icons. A geometric intersection alone is not a failed action.
async function targets(page,ids) {
  const samples=await page.evaluate(keys=>keys.map(id=>{
    const button=document.getElementById(id)
    const {x,y,width,height}=button.getBoundingClientRect()
    const hit=(u,v)=>button.contains(document.elementFromPoint(x+u*width,y+v*height))
    let count=0
    for(let i=0;i<20;i++) for(let j=0;j<20;j++) if(hit((i+.5)/20,(j+.5)/20)) count++
    if(id==='to-cliffs') {
      const frame=document.getElementById('view').getBoundingClientRect()
      // Allow subpixel rounding of the 32px target and its 2px focus ring.
      if(width<32-.05 || x+width+2>frame.right+.05) throw Error('Clipped cliff target at '+innerWidth)
    }
    return {id,count,center:hit(.5,.5)}
  }),ids)
  for(const {id,count,center} of samples) {
    assert.ok(center,page.viewportSize().width+' '+id+' center covered')
    assert.ok(count>=380,id+' only '+count+'/400')
  }
  return samples
}

// Exercise the real focus-visible styles, including the translated titles of
// discoveries. Only the most recently targeted button may describe the tip.
async function checkTooltips(page) {
  await page.keyboard.press('Shift')
  await page.evaluate(()=>{
    const tip=document.getElementById('scene-tip')
    const view=document.getElementById('view').getBoundingClientRect()
    const top=Math.max(view.top,document.querySelector('header').getBoundingClientRect().bottom)
    const bottom=Math.min(view.bottom,document.getElementById('world').getBoundingClientRect().bottom)
    for(const button of document.querySelectorAll('#view [data-tooltip]')) {
      if(button.closest('[inert]') || !button.getClientRects().length || getComputedStyle(button).pointerEvents==='none') continue
      button.focus({preventScroll:true})
      const box=tip.getBoundingClientRect()
      if(!box.width || box.left<view.left || box.right>view.right || box.top<top || box.bottom>bottom ||
          tip.scrollWidth>tip.clientWidth || tip.textContent!==button.dataset.tooltip || button.title ||
          document.querySelectorAll('[aria-describedby="scene-tip"]').length!==1)
        throw Error('Bad tooltip for '+button.dataset.tooltip+' at '+innerWidth+'px')
    }
    document.getElementById('scene').focus({preventScroll:true})
  })
}

async function checkNotifications(browser,url,scale) {
  const page=await browser.newPage({locale:'de-DE',viewport:{width:480,height:320},isMobile:true,hasTouch:true})
  const away=Object.assign(furnished(),{task:'wood',autoSleep:true,oil:14,light:98,buoys:8*HOUR,
    provisions:8*HOUR,alternateWork:true,wood:136000,fish:67000,coins:242000,gameVersion:'0.0.1'})
  await page.addInitScript(enterGameOnLoad)
  await page.addInitScript(({away,fresh,now,scale})=>{
    const returning=location.hash!=='#fresh'
    Date.now=()=>returning?now:0
    localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(returning?away:fresh))
    history.replaceState({artPreview:scale,resumeWatch:true},'')
  },{away,fresh:{...newGame(0),motion:false},now:9*HOUR,scale})
  page.setDefaultTimeout(10000)
  await page.goto(url)
  await page.waitForSelector('#update-later')
  assert.ok(await page.isHidden('#toast'))
  await page.tap('#update-later')
  await navigate(page,'#plus',s=>page.tap(s))
  await page.locator('#scene').press('ArrowUp')
  await page.tap('#to-lantern')
  await page.waitForFunction(()=>document.querySelector('#tower-stairs').style.width)
  await page.tap('#toast summary')
  await page.waitForSelector('#toast details[open]')
  await page.locator('#toast').evaluate(toast=>{
    const box=toast.getBoundingClientRect()
    const top=Math.max(...[...document.querySelectorAll('header,#lantern-windows span')].map(el=>el.getBoundingClientRect().bottom))
    const heading=getComputedStyle(toast.querySelector('summary strong'))
    const time=getComputedStyle(toast.querySelector('summary span'))
    if(!heading.fontFamily.includes('Jersey 10') || !time.fontFamily.includes('Nunito') ||
        time.fontVariantNumeric!=='tabular-nums') throw Error('Unexpected report typography')
    if(box.top<top || box.bottom>document.querySelector('#tower-tools').getBoundingClientRect().top)
      throw Error('Report covers lantern controls')
    if(toast.scrollHeight<=toast.clientHeight || toast.scrollWidth>toast.clientWidth) throw Error('Expected a vertical report')
    toast.scrollTop=toast.scrollHeight
    const summary=toast.querySelector('summary')
    const {x,y,width,height}=summary.getBoundingClientRect()
    if(!summary.contains(document.elementFromPoint(x+width/2,y+height/2))) throw Error('Cannot collapse report')
  })
  await page.tap('#toast summary')
  await navigate(page,'#journal',s=>page.tap(s))
  assert.ok(await page.isHidden('#toast'))
  await page.keyboard.press('Escape')
  await page.waitForSelector('#toast summary')
  await page.setViewportSize({width:320,height:568})
  await page.goto(url+'?test=notice#fresh')
  await navigate(page,'#upgrades',s=>page.tap(s))
  await page.tap('[data-key=axe]')
  assert.ok(await page.isHidden('#toast'))
  await page.tap('#menu-close')
  await page.waitForSelector('#toast')
  const toast=await page.locator('#toast').boundingBox()
  assert.ok(await page.isHidden('#cards') && toast.y+toast.height<=(await page.locator('#panel').boundingBox()).y)
  await page.close()
}

async function checkStatusBars(browser,url,scale,working) {
  const page=await browser.newPage({locale:'de-DE',viewport:{width:541,height:820},isMobile:true,hasTouch:true})
  const state=Object.assign(furnished(),{elapsed:10001*DAY,wood:139725,fish:69863,coins:243000,
    light:100,energy:960000,manualLeisure:'towerWrite'})
  if(working) Object.assign(state,{wood:139724,manualLeisure:null,task:'wood',progress:3550})
  await page.addInitScript(({state,scale})=>{
    Date.now=()=>0
    localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify({...state,closeWarning:'15'}))
    history.replaceState({artPreview:scale,resumeWatch:true},'')
  },{state,scale})
  page.setDefaultTimeout(10000)
  await page.goto(url)
  await page.waitForSelector(working ? '#current .meter span' : '#current.free')
  await page.evaluate(()=>document.fonts.ready)
  await navigate(page,'#plus',s=>page.tap(s))
  await navigate(page,'#plus',s=>page.tap(s))
  await page.locator('#scene').press('ArrowDown')
  for(const [width,height] of [[541,820],[590,760],[941,480],[460,320],[560,320],[341,600],[320,568]]) {
    await page.setViewportSize({width,height})
    await page.waitForFunction(([w,h])=>innerWidth===w && innerHeight===h,[width,height])
    await page.evaluate(working=>{
      const box=selector=>document.querySelector(selector).getBoundingClientRect()
      const current=box('#current'), work=box('#work')
      if(work.top<current.top || work.bottom>current.bottom || work.right>current.right ||
          current.right>box('.toolbar .options').left) throw Error('Crowded activity at '+innerWidth)
      const light=box('.status .meter')
      if(light.top<box('#remaining').bottom || light.bottom>box('.status').bottom)
        throw Error('Crowded light meter at '+innerWidth)
      if(working) {
        const meter=box('#current .meter'), fill=box('#current .meter span')
        if(Math.abs(light.bottom-meter.bottom)>1 || meter.top<work.bottom || meter.bottom>current.bottom || meter.width<24 ||
            fill.width<=0 || fill.width>=meter.width) throw Error('Invalid progress bar at '+innerWidth)
      }
    },working)
    await targets(page,['current','tasks','pause','settings'])
    await page.locator('.wallet').evaluate(wallet=>{
      if(wallet.scrollWidth>wallet.clientWidth) throw Error('Crowded stock display at '+innerWidth)
      for(const value of wallet.querySelectorAll('b')) {
        const slot=value.parentElement, bar=slot.querySelector('.meter').getBoundingClientRect()
        const fill=slot.querySelector('.meter span').getBoundingClientRect()
        if(!bar.width || !bar.height || fill.width>bar.width || bar.bottom>slot.getBoundingClientRect().bottom)
          throw Error('Invalid stock bar at '+innerWidth)
        const remaining=bar.width-2-fill.width
        if(slot.classList.contains('full') ? Math.abs(remaining)>.1 : remaining<1)
          throw Error('Full and nearly full must look distinct at '+innerWidth)
        if(value.getBoundingClientRect().bottom>bar.top)
          throw Error('Stock bar overlaps quantity at '+innerWidth)
      }
    })
    await targets(page,['journal','open-locations'])
  }
  await page.close()
}

async function checkTrialLabels(browser,url,scale) {
  const page=await browser.newPage({locale:'de-DE',viewport:{width:320,height:568},isMobile:true,hasTouch:true})
  const state=furnished()
  await page.addInitScript(({state,scale})=>{
    Date.now=()=>0
    localStorage.setItem('licht-ueber-der-see:v1:trial',JSON.stringify({...state,artScale:scale,closeWarning:'15'}))
  },{state,scale})
  page.setDefaultTimeout(10000)
  await page.goto(url+'?wache=flut')
  await page.waitForSelector('#trial')
  await page.evaluate(()=>document.fonts.ready)
  await navigate(page,'#plus',s=>page.tap(s))
  await navigate(page,'#plus',s=>page.tap(s))
  await page.locator('#scene').press('ArrowDown')
  await navigate(page,'#open-workshop',s=>page.tap(s))
  await page.tap('[data-shop=years]')
  await page.selectOption('#year','32')
  assert.equal(await page.textContent('#year option:checked'),'Jahr 32 · gebunden')
  assert.equal(await page.textContent('#year-days'),'Tag 621–640')
  await page.keyboard.press('Escape')
  await navigate(page,'#zoom',s=>page.tap(s))
  await page.tap('#to-lantern')
  await page.waitForFunction(()=>document.getElementById('tower-stairs').style.width)
  for(const panorama of [false,true]) {
    if(panorama) await page.tap('[data-window=west]')
    for(const [width,height] of [[320,568],[480,320],[1280,800]]) {
      await page.setViewportSize({width,height})
      await page.waitForFunction(scale=>{
        const scene=document.getElementById('scene')
        const unit=Math.min(scene.clientWidth/276,scene.clientHeight/284)
        if(scene.width!==Math.ceil(scene.clientWidth/unit)*scale ||
            scene.height!==Math.ceil(scene.clientHeight/unit)*scale) return false
        const link=document.getElementById('trial').getBoundingClientRect()
        const labels=document.querySelectorAll('#lantern-windows button span')
        return labels.length===4 && [...labels].every(label=>{
          const r=label.getBoundingClientRect()
          return r.top>=link.bottom && r.left>=0 && r.right<=innerWidth &&
            label.closest('button').contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })
      },scale)
      const top=await page.locator('#scene').evaluate(el=>el.getBoundingClientRect().top)
      assert.equal(top,width===480?48:0,'Trial link must not shorten the scene at '+width+'px')
    }
  }
  await page.close()
}

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const scale of [1,4]) {
    await checkTrialLabels(browser,server.resolvedUrls.local[0],scale)
    for(const working of [false,true]) await checkStatusBars(browser,server.resolvedUrls.local[0],scale,working)
    await checkNotifications(browser,server.resolvedUrls.local[0],scale)
  }
  for(const [width,height] of [[480,320],[360,480],[412,480],[568,320],[320,568],[844,390],[390,844],[1280,800]]) {
    const mobile=width<1000
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    page.setDefaultTimeout(10000)
    const errors=[]
    page.on('pageerror',e=>errors.push(e.message))
    await page.addInitScript(s=>{
      Date.now=()=>0
      localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(s))
    },furnished())
    const press=id=>['plus','zoom','tasks','upgrades'].includes(id) ? navigate(page,'#'+id,selector=>mobile?page.tap(selector):page.click(selector)) : mobile?page.tap('#'+id):page.click('#'+id)
    async function menu(id,activity) {
      await press(id)
      await page.waitForSelector('#cards [data-break="'+activity+'"]')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#cards',{state:'hidden'})
    }
    const samples=[]
    async function check(room,ids) {
      await page.mouse.move(0,0)
      await page.waitForFunction(()=>document.querySelector('#scene').width!==300)
      await page.evaluate(()=>document.fonts.ready)
      await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>requestAnimationFrame(resolve)))))
      samples.push(...await targets(page,ids))
      if(width===320 || width===480) await checkTooltips(page)
      if(process.env.PREVIEW_DIR) {
        // The four wall drawings are decoded asynchronously after changing pages.
        if(room==='chartroom') await page.waitForTimeout(350)
        await page.screenshot({path:join(process.env.PREVIEW_DIR,room+'-'+width+'.png')})
      }
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForSelector('#to-cliffs')
    await check('coast',['to-cliffs','waldweg','door','haustuer','laube','steg','to-bay','galerie','to-lantern','bank','garten'])
    if(width===480 || width===320) {
      for(const scale of [1,4]) {
        await page.selectOption('#art-preview',String(scale),{force:true})
        await page.waitForFunction(scale=>{
          const scene=document.getElementById('scene')
          const unit=Math.min(scene.clientWidth/276,scene.clientHeight/284)
          return scene.width===Math.ceil(scene.clientWidth/unit)*scale
        },scale)
        await press('plus')
        await targets(page,['galerie','to-lantern'])
        await page.keyboard.press('Shift')
        await page.focus('#galerie')
        await page.hover('#to-lantern')
        assert.equal(await page.textContent('#scene-tip'),'Laternenkammer')
        assert.equal(await page.locator('[aria-describedby="scene-tip"]').count(),1)
        await page.mouse.move(0,0)
        assert.equal(await page.textContent('#scene-tip'),'Turmgalerie')
        await press('galerie')
        await page.waitForSelector('#cards')
        await page.keyboard.press('Escape')
        await press('to-lantern')
        await page.waitForFunction(()=>document.getElementById('tower-stairs').style.width)
        await check('lantern',['tower-stairs','from-lantern','tend-lamp','laterne','tower-bench','observation-book'])
        await press('tower-stairs')
        await page.waitForSelector('#tasks')
        for(const zoom of [125,150]) {
          await press('plus')
          await checkTooltips(page)
          await page.evaluate(()=>{
            const scene=document.getElementById('scene')
            for(const direction of ['Left','Right']) for(const vertical of ['Up','Down']) {
              for(const key of [direction,vertical]) for(let i=0;i<10;i++)
                scene.dispatchEvent(new KeyboardEvent('keydown',{key:'Arrow'+key}))
              const frame=document.getElementById('view').getBoundingClientRect()
              for(const el of document.querySelectorAll('#world button')) {
                if(!el.getClientRects().length || getComputedStyle(el).pointerEvents==='none') continue
                const r=el.getBoundingClientRect()
                const hit=(u,v)=>el.contains(document.elementFromPoint(r.x+r.width*u,r.y+r.height*v))
                if(r.x<frame.left || r.right>frame.right || r.y<frame.top || r.bottom>frame.bottom ||
                    r.width<23.95 || r.height<23.95 || !hit(.5,.5) || !hit(.05,.05) ||
                    !hit(.95,.05) || !hit(.05,.95) || !hit(.95,.95))
                  throw Error('Obstructed '+(el.id || el.dataset.discovery)+' '+direction+' '+vertical)
              }
            }
          })
          await checkTooltips(page)
        }
        await press('zoom')
      }
    }
    if(width===480 || width===320 || !mobile) {
      await menu('laube','covered')
      await menu('waldweg','walk')
      assert.equal(await page.isVisible('#kiefern'),false)
    }
    await press('to-cliffs')
    await page.waitForSelector('#kiefern')
    await check('cliffs',['hoehe','from-cliffs','kiefern'])
    if(width===480 || width===320 || !mobile) await menu('kiefern','hammock')
    assert.equal(await page.isVisible('#to-cliffs'),false,'coast marker visible in the sky')
    await press('from-cliffs')
    await press('to-bay')
    await check('bay',['bucht','from-bay'])
    assert.equal(await page.isVisible('#to-bay'),false,'coast marker visible in the bay')
    await press('from-bay')
    await press('door')
    await page.waitForFunction(()=>document.getElementById('ofen').style.left)
    await check('study',['ofen','platte','bench','schoner','staffelei','tisch','fenster','scope','desk','desk-lamp','room-light','exit','to-chartroom','to-bedroom'])
    if(width===480 || width===320 || !mobile) {
      for(const [id,key] of [['ofen','warm'],['schoner','rigging'],['platte','record'],['staffelei','paint'],['fenster','watch']]) await menu(id,key)
      await press('bench')
      await page.waitForSelector('#workshop[open]')
      await page.keyboard.press('Escape')
      await press('glass')
      await page.waitForSelector('#logbook[open]')
      await page.keyboard.press('Escape')
    }
    await press('to-chartroom')
    await press('wall-next')
    await page.waitForFunction(()=>document.getElementById('chart-table').style.left)
    await check('chartroom',['chart-table','wall-papers','wall-books','wall-next','from-chartroom'])
    await press('chart-table')
    await page.waitForSelector('#logbook[open]')
    await page.keyboard.press('Escape')
    await press('from-chartroom')
    await press('to-bedroom')
    await page.waitForFunction(()=>document.getElementById('katzenkorb').style.left)
    await check('bedroom',['katzenkorb','schaukelstuhl','wool','lichtkreis','candles','room-light','sessel','sleep','decorate','to-study'])
    for(const scale of [1,4]) {
      await page.selectOption('#art-preview',String(scale),{force:true})
      for(const menu of ['tasks','upgrades']) {
        await press('decorate')
        await page.locator('#decor').evaluate(panel=>{
          const box=panel.getBoundingClientRect()
          const rect=selector=>document.querySelector(selector).getBoundingClientRect()
          if(box.top<Math.max(rect('header').bottom,rect('#view').top)-1 || box.bottom>rect('#bed-tools').top)
            throw Error('Clipped furnishing menu at '+innerWidth)
          for(const [scroll,button] of [[0,panel.querySelector('button')],[panel.scrollHeight,panel.querySelector('#bed-bench')]]) {
            panel.scrollTop=scroll
            const {x,y,width,height}=button.getBoundingClientRect()
            if(!button.contains(document.elementFromPoint(x+width/2,y+height/2))) throw Error('Covered '+button.textContent)
          }
          panel.scrollTop=0
        })
        await press(menu)
        assert.ok(await page.isVisible('#cards') && await page.isHidden('#decor'))
        assert.equal(await page.getAttribute('#decorate','aria-expanded'),'false')
        if(menu==='upgrades') {
          for (const section of ['gear','island','shore']) {
            await page.click('#cards [data-section='+section+']')
            if (await page.isVisible('#cards details:not([open]) summary')) await page.click('#cards summary')
            const clipped=await page.locator('#cards[data-layout='+section+']').evaluate(panel=>
              [...panel.querySelectorAll('.card')]
                .filter(card=>card.scrollWidth>card.clientWidth+1).map(card=>card.dataset.key))
            assert.deepEqual(clipped,[],section+' '+width+'px at '+scale+'×')
          }
          await page.keyboard.press('Escape')
          await page.locator('#decorate').press('Enter')
          assert.ok(await page.isHidden('#cards') && await page.isVisible('#decor'))
        }
        await page.keyboard.press('Escape')
      }
    }
    if(width===320) {
      await page.setViewportSize({width:568,height:320})
      await check('rotated',['katzenkorb','schaukelstuhl','to-study'])
      await page.setViewportSize({width,height})
    }
    await press('to-study')
    await press('exit')
    if(width===320) {
      // Drag until just the end of the arrow is visible.
      await press('plus')
      await page.mouse.move(208,136)
      await page.mouse.down()
      await page.mouse.move(194,136)
      await page.mouse.up()
      await targets(page,['to-cliffs'])
      await press('zoom')
    }
    await press('plus')
    await page.locator('#scene').press('ArrowRight')
    await page.locator('#scene').press('ArrowUp')
    await targets(page,['to-cliffs','waldweg','laube'])
    if(width===320 || width===390) {
      await press('plus')
      await page.locator('#scene').press('ArrowRight')
      await targets(page,['to-cliffs','waldweg'])
      await press('to-cliffs')
      await page.waitForSelector('#from-cliffs')
      await press('from-cliffs')
      // With the camera centred at 125%, the sign starts outside the viewport.
      await press('plus')
      await page.locator('#to-cliffs').focus()
      await targets(page,['to-cliffs'])
    }
    await press('zoom')
    await targets(page,['to-cliffs','to-bay'])
    assert.deepEqual(errors,[])
    console.log(width+' × '+height, samples.filter(t=>['to-cliffs','ofen','platte','bench','katzenkorb'].includes(t.id)).map(t=>t.id+' '+t.count+'/400').join(', '))
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
