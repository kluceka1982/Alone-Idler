import { navigate } from './watchNavigation.mjs'
import { enterGameOnLoad } from './enterGame.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'
import { newGame } from '../src/game/state.js'
import { SERVICE_SHIFT } from '../src/game/supplies.js'
import { finishAtBench } from './workshopFixture.mjs'
import { furniture } from '../src/game/workshop.js'

const server=await createServer({server:{host:'127.0.0.1',port:0,watch:null,hmr:false}})
await server.listen()
let browser
try {
  browser=await chromium.launch({channel:'chrome'})
  for(const [width,height] of [[320,568],[390,844],[844,390],[900,600],[1440,900],[2560,1080]]) {
    const mobile=width<=844
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.setDefaultTimeout(12000)
    page.setDefaultNavigationTimeout(15000)
    if(width===900) await page.addInitScript(()=>{
      const connect=AudioNode.prototype.connect
      window.channels=[]
      AudioNode.prototype.connect=function(destination,...args) {
        if(destination instanceof AudioDestinationNode) window.master=this
        // Music passes through the storm fade before the master output.
        if(destination===window.master && !window.musicFade) window.musicFade=this
        else if(destination===window.master || destination===window.musicFade) window.channels.push(this.gain)
        return connect.call(this,destination,...args)
      }
    })
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>document.querySelector('#door').style.left)
    const press=selector=>mobile?page.tap(selector):page.click(selector)
    const bounds=()=>page.locator('#scene').boundingBox()
    const select=page.locator('#art-preview')
    assert.equal(await select.inputValue(),'4')
    assert.deepEqual(await select.evaluate(el=>Array.from(el.options,o=>o.value)),['1','4'])
    if(width===320 || width===1440) {
      const pixels=await page.locator('#scene').evaluate(canvas=>canvas.width)
      await press('#settings')
      await select.selectOption('1')
      await page.waitForFunction(w=>document.querySelector('#scene').width===w/4,pixels)
      await page.reload()
      await page.waitForFunction(()=>document.querySelector('#door').style.left)
      assert.equal(await select.inputValue(),'1')
      assert.equal(await page.locator('#scene').evaluate(canvas=>canvas.width),pixels/4)
      await press('#settings')
      await select.selectOption('4')
      await page.keyboard.press('Escape')
      await page.waitForFunction(w=>document.querySelector('#scene').width===w,pixels)
      assert.equal(await page.locator('#scene').evaluate(canvas=>canvas.width),pixels)
      assert.ok(await page.evaluate(()=>document.documentElement.classList.contains('art4')))
    }
    async function checkMenu(selector, columns) {
      const layout=await page.locator(selector).evaluate(panel=>{
        const {left,right,top,bottom,width}=panel.getBoundingClientRect()
        const cards=[...panel.querySelectorAll('.card')]
        return {
          onScreen:left>=0 && right<=innerWidth && top>=0 && bottom<=innerHeight+1,
          fits:panel.scrollWidth<=panel.clientWidth &&
            [...panel.querySelectorAll('button,.name,.details')].every(el=>el.scrollWidth<=el.clientWidth+1),
          columns:new Set(cards.map(el=>el.offsetLeft)).size,
          width,
        }
      })
      assert.ok(layout.onScreen && layout.fits,selector+' at '+width+' × '+height)
      if (columns && width<=480) assert.equal(layout.columns,1)
      if (columns) assert.ok(layout.columns>=1 && layout.columns<=columns)
      if (width>=1440) assert.ok(layout.width>=(selector==='#cards'?340:selector==='#feeding'?440:640),selector+' on desktop')
    }
    const initial=await bounds()
    for(const id of ['pause','sound','settings']) {
      assert.ok(await page.locator('#'+id).evaluate(button=>{
        const {x,y,width,height}=button.getBoundingClientRect()
        return width>=38 && height>=40 && button.contains(document.elementFromPoint(x+width/2,y+height/2))
      }),id+' on '+width)
    }
    assert.equal(await page.locator('#version,#about,[data-open=version],[data-open=about]').count(),0)
    await navigate(page,'#tasks',press)
    await checkMenu('#cards',3)
    await press('[data-key=fish]')
    assert.equal(await page.textContent('#work'),'Fischen')
    assert.deepEqual(await bounds(),initial)
    assert.ok(await page.isHidden('#cards'))
    await navigate(page,'#upgrades',press)
    await checkMenu('#cards',3)
    assert.equal(await page.locator('#cards .card').count(),4)
    await press('#menu-close')
    await press('.status')
    await checkMenu('#cards',1)
    assert.match(await page.textContent('[data-key=light]'),/Fortschritt/)
    await press('[data-key=oil]')
    assert.match(await page.textContent('[data-key=oil] small'),/1 \/ 4/)
    await navigate(page,'#coast',press)
    await checkMenu('#cards',2)
    assert.ok(await page.isDisabled('[data-key=buoys]'))
    assert.match(await page.textContent('#routes'),/Lagerstufe 5/)
    assert.equal(await page.textContent('#work'),'Fischen')
    await page.keyboard.press('Escape')
    await press('#door')
    assert.ok(await page.isVisible('#entry'))
    await page.waitForFunction(()=>document.querySelector('#desk').style.left)
    await press('#desk')
    assert.ok(await page.isVisible('#logbook'))
    await page.keyboard.press('Escape')
    assert.ok(await page.isVisible('#entry'))
    await press('#scope')
    assert.equal(await page.textContent('#zoom'),'150 %')
    assert.ok(await page.isHidden('#entry'))
    await navigate(page,'#zoom',press)
    for(const zoom of [125,150]) {
      await navigate(page,'#plus',press)
      assert.equal(await page.textContent('#zoom'),zoom+' %')
      assert.equal((await bounds()).width,width*zoom/100)
    }
    await page.focus('#scene')
    await page.keyboard.press('ArrowLeft')
    assert.ok((await bounds()).x > -width/4)
    if(!mobile) {
      await page.mouse.move(width/2,height/2)
      await page.mouse.down()
      await page.mouse.move(1,1,{steps:5})
      await page.mouse.up()
      assert.equal((await bounds()).x,-width/2)
    }
    const before=await bounds()
    await navigate(page,'#enter',press)
    await press('#exit')
    assert.deepEqual(await bounds(),before)
    await navigate(page,'#zoom',press)
    assert.deepEqual(await bounds(),initial)
    await navigate(page,'#journal',press)
    assert.ok(await page.isVisible('#logbook'))
    await checkMenu('#logbook')
    await page.keyboard.press('Escape')
    await press('#settings')
    assert.ok(await page.isVisible('#preferences'))
    await checkMenu('#guide')
    if(width===320 || width===1440) {
      // The first Escape dismisses the picker, leaving the menu and value intact.
      const language=page.locator('#language')
      if(await language.evaluate(el=>getComputedStyle(el).appearance==='base-select')) {
        const previous=await language.inputValue()
        await press('#language')
        await page.waitForSelector('#language:open')
        await page.keyboard.press('ArrowDown')
        await page.keyboard.press('Escape')
        await page.waitForSelector('#language:open',{state:'hidden'})
        assert.ok(await page.isVisible('#guide'))
        assert.equal(await language.inputValue(),previous)
      }
      await select.focus()
      for(const scale of ['1','4']) {
        await select.selectOption(scale)
        const check=await page.evaluate(async()=>{
          const el=document.querySelector('#art-preview')
          const stock=[...document.querySelectorAll('.wallet img')]
          await Promise.all(stock.map(img=>img.decode()))
          return [document.activeElement===el,document.documentElement.classList.contains('art4'),
            stock.map(img=>[img.dataset.icon,img.naturalWidth,img.naturalHeight])]
        })
        const size=32*Number(scale)
        assert.deepEqual(check,[true,scale==='4',['wood','fish','coins'].map(key=>[key,size,size])])
        assert.deepEqual(await bounds(),initial)
        assert.equal(await page.textContent('#work'),'Fischen')
      }
    }
    await press('#help-tab')
    assert.ok(await page.isVisible('#income'))
    await checkMenu('#guide')
    await press('#save-tab')
    await checkMenu('#guide')
    assert.match(await page.textContent('#last-save'),/\d\d:\d\d:\d\d Uhr/)
    assert.equal(await page.textContent('#island-day'),'1')
    assert.deepEqual(await page.locator('#game-stats dd').allTextContents().then(values=>values.slice(2)),
      [...Array(4).fill('Stufe 0 / 5'), '1 / 4', 'Unbebaut'])
    if(width===900) {
      await page.evaluate(()=>{
        window.restoreStorage = Storage.prototype.setItem
        Storage.prototype.setItem = () => { throw new Error('Storage disabled') }
      })
      const last = (await page.textContent('#last-save')).split(' Uhr')[0]
      const elapsed = await page.textContent('#play-time')
      await press('#preferences-tab')
      await press('#motion')
      await press('#save-tab')
      assert.match(await page.textContent('#storage'),/fehlgeschlagen/)
      await page.waitForFunction(old=>document.querySelector('#play-time').textContent!==old,elapsed)
      assert.ok((await page.textContent('#last-save')).startsWith(last))
      await page.evaluate(()=>{ Storage.prototype.setItem = window.restoreStorage })
      await page.waitForFunction(old=>!document.querySelector('#last-save').textContent.startsWith(old),last,{timeout:7500})
      assert.match(await page.textContent('#storage'),/Automatisch/)
    }
    await press('#reset-save')
    const lettering = selector => page.locator(selector).evaluate(el => {
      const {fontFamily, fontSize, color} = getComputedStyle(el)
      return {fontFamily, size:parseFloat(fontSize), color}
    })
    const message = await lettering('#confirm-text')
    const note = await lettering('#confirm-save .prompt-note')
    assert.match(message.fontFamily,/Nunito/)
    assert.equal(note.fontFamily,message.fontFamily)
    assert.ok(note.size < message.size && note.color !== message.color)
    assert.match((await lettering('#replace-save')).fontFamily,/Jersey 10/)
    const warning = (await lettering('#confirm-title')).color
    await press('#cancel-save')
    assert.equal(await page.textContent('#work'),'Fischen')
    if(width===320) {
      const download = page.waitForEvent('download')
      await press('#export-save')
      const buffer = await readFile(await (await download).path())
      const upload = buffer => page.setInputFiles('#save-file',{name:'test.json',mimeType:'application/json',buffer})
      await upload(Buffer.from('invalid'))
      await page.waitForSelector('#save-error:not(:empty)')
      assert.ok(await page.isHidden('#confirm-save'))
      await press('#reset-save')
      await Promise.all([page.waitForEvent('load'), press('#replace-save')])
      assert.equal(await page.textContent('#work'),'Keine Aufgabe')
      await press('#settings')
      await press('#save-tab')
      await upload(buffer)
      await Promise.all([page.waitForEvent('load'), press('#replace-save')])
      assert.equal(await page.textContent('#work'),'Fischen')
      await press('#settings')
    }
    await press('#preferences-tab')
    if(width===900) {
      assert.ok(await page.isVisible('#muted-hint'))
      await press('#audio')
      await page.waitForSelector('#muted-hint',{state:'hidden'})
      const levels=[1,1,1]
      for(const [i,name] of ['music','environment','feedback'].entries()) {
        const slider=page.locator('[data-volume='+name+']')
        await slider.press('Home')
        assert.equal(await slider.evaluate(el=>el.style.getPropertyValue('--level')),'0%')
        levels[i]=0
        await page.waitForFunction(expected=>expected.every((v,j)=>channels[j]?.value===v),levels)
        await slider.click()
        levels[i]=0.25
        await page.waitForFunction(expected=>expected.every((v,j)=>channels[j]?.value===v),levels)
        assert.equal(await slider.getAttribute('aria-valuetext'),'50 %')
        assert.equal(await slider.evaluate(el=>el.style.getPropertyValue('--level')),'50%')
      }
      await press('#audio')
      await page.waitForSelector('#muted-hint')
    }
    await page.keyboard.press('Escape')
    assert.ok(await page.locator('.toolbar').evaluate(e=>e.scrollWidth<=e.clientWidth))
    if(!mobile) {
      for(let i=0;i<2;i++) {
        await press('#sound')
        await page.waitForSelector('#sound[data-tooltip="Ton ausschalten"]')
        await page.waitForTimeout(300)
        await press('#sound')
        await page.waitForSelector('#sound[data-tooltip="Ton einschalten"]')
        await page.waitForTimeout(300)
      }
    }
    if(width===320 || width===1440) {
      await page.addInitScript(seed=>{
        window.islandNow=0
        Date.now=()=>window.islandNow
        localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(seed))
      },{...newGame(0),fish:250,motion:!mobile})
      await page.reload()
      await navigate(page,'#plus',press)
      await navigate(page,'#enter',press)
      await navigate(page,'#journal',press)
      await press('[data-page=book]')
      await press('[data-action=feed]')
      await checkMenu('#feeding')
      await press('#feeding [value="all"]')
      assert.equal(await page.inputValue('#feed-amount'),'250')
      await press('#feeding .close')
      assert.ok(await page.isVisible('#logbook'))
      assert.equal(await page.textContent('#fish b'),'250')
      await press('[data-action=feed]')
      assert.equal(await page.inputValue('#feed-amount'),'1')
      await press('#feeding [value="50"]')
      assert.match(await page.textContent('#feed-rounds'),/25 Angelrunden/)
      await press('#feed-confirm')
      assert.ok(await page.isHidden('#logbook'))
      assert.ok(await page.isHidden('#entry'))
      assert.equal(await page.textContent('#zoom'),'100 %')
      assert.equal(await page.textContent('#fish b'),'200')
      await navigate(page,'#tasks',press)
      assert.ok(await page.isEnabled('[data-key=fish]'))
      await press('#feed-gulls')
      assert.ok(await page.isHidden('#cards'))
      await press('#feeding [value="half"]')
      assert.equal(await page.inputValue('#feed-amount'),'100')
      for (const invalid of ['','0','-1','1.5','201']) {
        await page.fill('#feed-amount',invalid)
        assert.ok(await page.isDisabled('#feed-confirm'))
        assert.equal((await lettering('#feed-rounds')).color,warning)
      }
      await page.fill('#feed-amount','37')
      assert.notEqual((await lettering('#feed-rounds')).color,warning)
      assert.match(await page.textContent('#feed-rounds'),/44 Angelrunden/)
      await press('#feed-confirm')
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')).fish),163)
      const fireStock=()=>page.evaluate(()=>{
        const {wood,campfire}=JSON.parse(localStorage.getItem('licht-ueber-der-see:v1'))
        return [wood,campfire]
      })
      await navigate(page,'#tasks',press)
      await press('#campfire')
      await checkMenu('#feeding')
      assert.ok(await page.isDisabled('#feeding [value="50"]'))
      await press('#feeding [value="10"]')
      assert.match(await page.textContent('#feed-rounds'),/5 min/)
      await page.keyboard.press('Escape')
      assert.deepEqual(await fireStock(),[12,0])
      await navigate(page,'#tasks',press)
      await press('#campfire')
      await page.fill('#feed-amount','3')
      await press('#feed-confirm')
      assert.deepEqual(await fireStock(),[9,90000])
      await page.evaluate(()=>window.islandNow=90000)
      await page.waitForFunction(()=>document.querySelector('#clock').textContent.includes('21:00'))
      await navigate(page,'#tasks',press)
      assert.match(await page.textContent('#campfire'),/Regen · 0:32/)
      await press('#campfire')
      assert.match(await page.textContent('#feed-rounds'),/Regenpause/)
      await press('#feeding [value="all"]')
      await press('#feed-confirm')
      assert.deepEqual(await fireStock(),[0,302000])
      await page.evaluate(()=>window.islandNow=240000)
      await page.waitForFunction(()=>document.querySelector('#clock').textContent.includes('23:30'))
      assert.deepEqual(await fireStock(),[0,271200])
      await navigate(page,'#tasks',press)
      assert.ok(await page.isDisabled('#campfire'))
      assert.match(await page.textContent('#campfire span'),/^4:32$/)
      await page.keyboard.press('Escape')
      await navigate(page,'#tasks',press)
      await press('[data-key=fish]')
      assert.equal(await page.textContent('#work'),'Fischen')
    }
    assert.deepEqual(errors,[])
    console.log('OK',width,height)
    await page.close()
  }
  for (const [width,height] of [[320,568],[1440,900]]) {
    const mobile=width===320
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.setDefaultTimeout(12000)
    await page.addInitScript(seed=>{
      const key='licht-ueber-der-see:v1'
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(seed))
      window.currentSave=()=>JSON.parse(localStorage.getItem(key))
      const now=Number(sessionStorage.getItem('now')??0)
      Date.now=()=>now
    },{...newGame(0), motion:false, plot:2, store:5, wood:100000, fish:50000, coins:100000,
      oil:29, light:100, levels:{axe:5,lens:5,pier:5}})
    const press=selector=>mobile?page.tap(selector):page.click(selector)
    const shot=async label=>{
      if (process.argv.includes('--screenshots')) await page.screenshot({path:join(tmpdir(),'alone-'+width+'-'+label+'.png')})
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>document.querySelector('#door').style.left)
    await navigate(page,'#coast',press)
    const serviceType=selector=>page.locator('#cards '+selector).first().evaluate(el=>{
      const {fontFamily,fontVariantNumeric,color}=getComputedStyle(el)
      return {fontFamily,fontVariantNumeric,color}
    })
    const serviceName=await serviceType('.name')
    assert.match(serviceName.fontFamily,/Jersey 10/)
    const idleColor=(await serviceType('.arrival')).color
    for (const key of ['buoys','provisions']) {
      await press('[data-key='+key+']')
      assert.equal(await page.evaluate(k=>currentSave()[k],key),SERVICE_SHIFT)
      assert.match(await page.textContent('[data-key='+key+'] .arrival'),/24:00/)
    }
    for (const selector of ['.name small','.benefit','.arrival','.details','.coast-note']) {
      const type=await serviceType(selector)
      assert.match(type.fontFamily,/Nunito/)
      assert.equal(type.fontVariantNumeric,'tabular-nums',selector)
    }
    assert.notEqual((await serviceType('.arrival')).color,idleColor)
    assert.equal((await serviceType('.name')).color,serviceName.color)
    assert.ok(await page.locator('#cards,.card,.name,.details').evaluateAll(nodes=>nodes.every(e=>e.scrollWidth<=e.clientWidth)))
    await shot('dienst')
    await page.keyboard.press('Escape')
    await shot('fahrwasser')
    await page.evaluate(t=>sessionStorage.setItem('now',String(t)),SERVICE_SHIFT)
    await page.reload()
    await page.waitForSelector('#toast')
    assert.match(await page.textContent('#toast'),/20 Kutter, 20 Flöße/)
    const {wood,fish,coins}=await page.evaluate(()=>currentSave())
    assert.deepEqual([wood,fish,coins],[66000,33000,100000])
    await navigate(page,'#journal',press)
    await press('[data-page=log]')
    assert.deepEqual(await page.locator('#records dd').allTextContents(),['20','20'])
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'coastal services, purchases, deliveries and log')
    await page.close()
  }
  for (const [width,height] of [[320,568],[844,390],[1440,900]]) {
    const mobile=width<=844
    const page=await browser.newPage({locale:'de-DE',viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    await page.addInitScript(enterGameOnLoad)
    const errors=[]
    page.on('pageerror',error=>errors.push(error.message))
    page.setDefaultTimeout(12000)
    await page.addInitScript(seed=>{
      const key='licht-ueber-der-see:v1'
      if (!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(seed))
      window.currentSave=()=>JSON.parse(localStorage.getItem(key))
      window.now=Number(sessionStorage.getItem('now')??0)
      Date.now=()=>window.now
    },{...newGame(0), elapsed:10*SERVICE_SHIFT, motion:false, plot:2, store:5,
      wood:120000, fish:60000, coins:240000, oil:29, light:100, levels:{axe:5,lens:5,pier:5},
      journal:{map:0,inside:false,greenhouse:9*SERVICE_SHIFT}})
    const press=selector=>mobile?page.tap(selector):page.click(selector)
    const shot=async label=>{
      if (process.argv.includes('--screenshots')) await page.screenshot({path:join(tmpdir(),'alone-'+width+'-'+label+'.png')})
    }
    const fits=async()=>assert.ok(await page.locator('#workshop,#crafts,#records,.sections').evaluateAll(
      nodes=>nodes.every(el=>el.scrollWidth<=el.clientWidth)))
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForFunction(()=>document.querySelector('#door').style.left)
    await navigate(page,'#upgrades',press)
    await fits()
    await navigate(page,'#open-workshop',press)
    await press('[data-buy=bench]')
    await finishAtBench(page,'bench')
    await fits()
    const shopType=selector=>page.locator(selector).first().evaluate(el=>{
      const {fontFamily,fontVariantNumeric,color}=getComputedStyle(el)
      return {fontFamily,fontVariantNumeric,color}
    })
    assert.match((await shopType('#crafts h3')).fontFamily,/Jersey 10/)
    for (const selector of ['#shop-stock','#crafts article small','#crafts .details']) {
      const style=await shopType(selector)
      assert.match(style.fontFamily,/Nunito/)
      assert.equal(style.fontVariantNumeric,'tabular-nums',selector)
    }
    await shot('werkbank')
    await press('[data-buy=curtains]')
    assert.equal(await page.textContent('#crafts .details.paid'),'Bezahlt')
    await press('[data-buy=rug]')
    assert.equal(await page.evaluate(()=>currentSave().queued),'rug')
    await finishAtBench(page,'curtains')
    assert.equal(await page.evaluate(()=>currentSave().queued),null)
    await finishAtBench(page,'rug')
    for (const key of furniture.filter(key=>!['curtains','rug'].includes(key))) {
      await press('[data-buy='+key+']')
      await finishAtBench(page,key)
    }
    await press('[data-piece=rug]')
    assert.equal(await page.evaluate(()=>currentSave().workshop.pieces.rug.shown),false)
    await press('[data-piece=rug]')
    assert.equal(await page.locator('#crafts > button').count(),0)
    await navigate(page,'#open-locations',press)
    await press('.destinations [value=study]')
    await page.waitForFunction(()=>document.querySelector('#bench').style.left)
    await press('.status')
    await press('[data-key=oil]')
    await press('#menu-close')
    await press('#bench')
    await press('[data-shop=years]')
    await page.selectOption('#year','1')
    await press('[data-buy=binding]')
    await press('[data-read]')
    assert.match(await page.textContent('#records'),/Die erste Nacht/)
    await page.keyboard.press('Escape')
    await press('#bench')
    await press('[data-shop=plans]')
    await page.selectOption('#kind','lit')
    await page.fill('#title','<b>Mein Licht</b>')
    await press('#plan button')
    assert.equal((await shopType('#crafts [data-count]')).fontVariantNumeric,'tabular-nums')
    await press('[data-plan="0"]')
    await press('[data-plan="0"]')
    await page.keyboard.press('Escape')
    await navigate(page,'#tasks',press)
    assert.match(await page.textContent('#active-plan'),/Mein Licht/)
    await press('#active-plan')
    await fits()
    await shot('vorhaben')
    await page.evaluate(t=>sessionStorage.setItem('now',String(window.now+t)),SERVICE_SHIFT)
    await page.reload()
    await page.waitForFunction(()=>document.querySelector('#bench').style.left)
    assert.match(await page.textContent('#toast'),/Vorhaben erfüllt/)
    await press('#bench')
    await press('[data-shop=years]')
    await page.selectOption('#year','11')
    assert.equal((await shopType('#crafts .forecast dd')).color,(await shopType('#crafts h3')).color)
    await press('[data-buy=binding]')
    await press('[data-read]')
    await fits()
    assert.match(await page.textContent('#records'),/Meine Bilanz/)
    assert.match(await page.textContent('#records'),/Zwei Masten/)
    await shot('band')
    await press('[data-page=log]')
    assert.match(await page.textContent('#records'),/<b>Mein Licht<\/b>/)
    await press('[data-action=volumes]')
    await page.selectOption('#volume','1')
    assert.match(await page.textContent('#records'),/Die erste Nacht/)
    await page.keyboard.press('Escape')
    if (process.argv.includes('--screenshots')) {
      await page.waitForSelector('#toast',{state:'hidden',timeout:8500})
      await page.focus('#tasks')
    }
    await shot('stube')
    assert.deepEqual(errors,[])
    console.log('OK',width,height,'workbench, furnishings, bindings and personal plan')
    await page.close()
  }
} finally {
  await browser?.close()
  await server.close()
}
