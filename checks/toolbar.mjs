import assert from 'node:assert/strict'
import { chromium } from 'playwright-core'
import { preview } from 'vite'
import { enterGameOnLoad } from './enterGame.mjs'
import { afterMist } from './yearsFixture.mjs'

const server=await preview({preview:{host:'127.0.0.1',port:0}})
let browser
try {
  // Keep the real scrollbar gutters when comparing titles and switching tabs.
  browser=await chromium.launch({channel:'chrome',ignoreDefaultArgs:['--hide-scrollbars']})
  const desktop={width:1440,height:900}, phone={width:320,height:568}
  const errors=[]
  for (const late of [false,true]) {
    const page=await browser.newPage({locale:late?'en-GB':'de-DE',viewport:desktop})
    page.setDefaultTimeout(20000)
    page.on('pageerror',error=>errors.push(error.message))
    await page.addInitScript(enterGameOnLoad)
    if (late) {
      const state=afterMist()
      state.journal.light=state.elapsed
      state.journal.inside=false
      state.savedAt=0
      await page.addInitScript(state=>{
        Date.now=()=>0
        localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(state))
      },state)
    }
    const click=selector=>page.click(selector)
    const bar=page.locator('.toolbar')
    const places=page.locator('.destinations button:visible')
    async function checkPlaceLabels() {
      const labels=await places.evaluateAll(list=>list.map(button=>{
        const style=getComputedStyle(button)
        const text=document.createRange()
        text.selectNodeContents(button.lastChild)
        return {current:button.getAttribute('aria-current')==='location',color:style.color,
          font:style.fontFamily,size:style.fontSize,lines:text.getClientRects().length}
      }))
      const current=labels.filter(label=>label.current)
      const others=labels.filter(label=>!label.current)
      assert.equal(current.length,1)
      assert.equal(new Set(others.map(label=>label.color)).size,1)
      assert.notEqual(current[0].color,others[0].color,'highlight only the current location')
      assert.ok(labels.every(label=>label.font.includes('Jersey 10') && label.size===current[0].size &&
        label.lines===1),'single-line place labels at '+page.viewportSize().width)
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForSelector('#settings')
    await page.waitForFunction(()=>document.querySelector('#door').style.left)
    // The toolbar and menus share the same translated tip as the scene.
    const tip=page.locator('#scene-tip')
    await page.hover('#settings')
    await tip.waitFor()
    assert.equal(await tip.textContent(),late?'Game menu':'Spielmenü')
    assert.ok(await tip.evaluate(el=>getComputedStyle(el).fontFamily.includes('Jersey 10')))
    assert.equal(await page.getAttribute('#settings','title'),null)
    await page.keyboard.press('Escape')
    await tip.waitFor({state:'hidden'})
    await page.hover('#wood')
    await tip.waitFor()
    assert.equal(await tip.textContent(),await page.getAttribute('#wood','data-tooltip'))
    assert.ok(await tip.evaluate(el=>{
      const style=getComputedStyle(el)
      return style.fontFamily.includes('Nunito') && style.fontVariantNumeric==='tabular-nums'
    }))
    await page.mouse.move(1,1)
    await page.keyboard.press('Shift')
    await page.focus('#pause')
    assert.equal(await tip.textContent(),await page.getAttribute('#pause','data-tooltip'))
    assert.equal(await page.getAttribute('#pause','aria-describedby'),'scene-tip')
    await page.keyboard.press('Escape')
    assert.equal(await page.getAttribute('#pause','aria-describedby'),null)
    // Any write to width or height clears the drawing buffer, even if the
    // renderer restores its original size before the next animation frame.
    await page.evaluate(()=>{
      window.clears=0
      new MutationObserver(changes=>window.clears+=changes.length)
        .observe(document.querySelector('#scene'),{attributeFilter:['width','height']})
    })
    await page.evaluate(()=>{
      window.animations=[]
      document.addEventListener('animationstart',e=>{
        if(['rise','menu-in'].includes(e.animationName)) window.animations.push(e.target.id)
      })
    })
    const symbols=new Map()
    const face=selector=>page.locator(selector).evaluate(el=>getComputedStyle(el).backgroundImage)
    const restingFace=await face('#clock')
    assert.notEqual(restingFace,'none')
    for (const selector of ['#tasks','#journal','#sound','#settings']) {
      assert.equal(await face(selector),restingFace,selector+' resting button')
    }
    async function switchTo(button,windowSelector) {
      await click(button)
      await page.waitForSelector(windowSelector)
      await page.evaluate(()=>Promise.all(document.getAnimations().filter(a=>['rise','menu-in'].includes(a.animationName)).map(a=>a.finished)))
      assert.equal(await page.locator('dialog[open], #menu-window:not([hidden]), #light-switches:popover-open').count(),1)
      const frame=page.locator(windowSelector)
      // Move off the opener to check selection independently of hover.
      await page.mouse.move(1,1)
      assert.equal(await face(windowSelector+' .menu-heading button'),restingFace,button+' matches menu buttons')
      assert.notEqual(await face(button),restingFace,button+' highlights while open')
      const title=frame.locator('.menu-heading h2')
      const symbol=title.locator('img[alt=""]')
      assert.equal(await symbol.count(),1,button+' title icon')
      const source=await symbol.evaluate(async img=>{await img.decode();return img.src})
      if (await bar.locator(button).count() && button!=='#current') {
        const opener=bar.locator(button+' img[alt=""]')
        assert.equal(await opener.count(),1,button+' toolbar icon')
        assert.equal(await opener.getAttribute('src'),source,button+' matches its title')
      }
      if (button==='#clock') {
        const opener=page.locator(button+' img[alt=""]').last()
        assert.equal(await opener.getAttribute('src'),source,button+' matches its title')
      }
      const name=await title.innerText()
      assert.ok(name.trim(),button+' title')
      if (symbols.has(source)) assert.equal(symbols.get(source),name,button+' unique icon')
      symbols.set(source,name)
      const bounds=await frame.boundingBox()
      const barTop=(await page.locator('#panel').boundingBox()).y
      assert.ok(bounds.y>=0 && bounds.y+bounds.height<=barTop,button)
      const height=Math.min(720,barTop-20)
      const viewport=page.viewportSize().width
      const width=Math.min(790,viewport-16)
      assert.equal(bounds.width,width,button+' width')
      assert.equal(bounds.x,(viewport-width)/2,button+' horizontal position')
      assert.equal(bounds.height,height,button+' height')
      assert.equal(bounds.y+height,barTop-10,button+' bottom edge')
      assert.ok(await bar.evaluate(el=>[...el.querySelectorAll('button')].every(b=>{
        if (b.hidden) return true
        const rect=b.getBoundingClientRect()
        return b.contains(document.elementFromPoint(rect.x+rect.width/2,rect.y+rect.height/2))
      })),button+' blocked another control')
    }
    async function checkTabs(box,selector,scroll=box) {
      const frame=page.locator(box)
      const tabs=frame.locator(selector+':visible')
      const list=page.locator(scroll)
      const count=await tabs.count()
      assert.ok(count>=2,selector)
      const type=await tabs.evaluateAll(items=>items.map(el=>{
        const style=getComputedStyle(el)
        return [style.fontFamily,style.fontSize,style.fontWeight,style.lineHeight].join('/')
      }))
      assert.equal(new Set(type).size,1,selector+' tab typography')
      assert.ok(await tabs.evaluateAll(items=>items.every(el=>
        el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1)),selector+' tab text fits')
      const bounds=await frame.boundingBox()
      const start=await tabs.first().boundingBox()
      // The tabs stay in view. Click them directly so automation does not
      // scroll sticky headers into view and change the position being tested.
      async function select(index) {
        const tab=tabs.nth(index)
        const rect=await tab.boundingBox()
        await page.mouse.click(rect.x+rect.width/2,rect.y+rect.height/2)
        assert.ok(await tab.evaluate(el=>el.matches('[aria-pressed=true],[aria-selected=true]')),selector+' '+index)
        assert.deepEqual(await frame.boundingBox(),bounds,box)
        assert.deepEqual(await tabs.first().boundingBox(),start,selector)
      }
      await select(0)
      const top=await list.evaluate(el=>{el.scrollTop=180;return el.scrollTop})
      for (let i=1;i<count;i++) await select(i)
      await select(0)
      assert.equal(await list.evaluate(el=>el.scrollTop),top,selector)
    }
    const dimensions=selector=>page.locator(selector).evaluate(el=>{
      const heading=el.querySelector('.menu-heading')
      const title=heading.querySelector('h2')
      const close=heading.querySelector('button')
      const image=title.querySelector('.icon')
      return [el.offsetWidth,el.offsetHeight,heading.offsetTop,heading.offsetHeight,
        getComputedStyle(heading).backgroundColor,getComputedStyle(title).fontSize,
        getComputedStyle(title).fontFamily,getComputedStyle(title).color,
        getComputedStyle(heading).borderImageSource,getComputedStyle(heading,'::after').backgroundColor,
        image.getBoundingClientRect().x,image.offsetWidth,image.offsetHeight,
        close.getBoundingClientRect().x,close.offsetWidth,close.offsetHeight]
    })
    await click('#pause')
    await page.waitForSelector('#pause-dialog[open]')
    assert.equal(await page.getAttribute('#pause img','src'),await page.getAttribute('#pause-title img','src'))
    await click('#continue-watch')
    await switchTo('.status','#menu-window[data-page=light]')
    await switchTo('#tasks','#menu-window[data-page=tasks]')
    await switchTo('#upgrades','#menu-window[data-page=upgrades]')
    const reference=await dimensions('#menu-window')
    await switchTo('#open-workshop','#workshop[open]')
    assert.deepEqual(await dimensions('#workshop'),reference)
    if (late) {
      for (const room of ['bedroom','lantern']) {
        await click('[data-shop='+room+']')
        assert.ok(await page.locator('#crafts article').count()>0)
        assert.equal(await page.locator('#crafts > button').count(),0)
      }
    }
    await switchTo('#coast','#menu-window[data-page=coast]')
    await switchTo('#journal','#logbook[open]')
    assert.deepEqual(await dimensions('#logbook'),reference)
    assert.equal(await page.textContent('#logbook-title'),late?'Journal':'Tagebuch')
    await switchTo('#settings','#guide[open]')
    assert.deepEqual(await dimensions('#guide'),reference)
    const guideType=selector=>page.locator('#guide '+selector).first().evaluate(el=>{
      const {fontFamily,fontVariantNumeric,color}=getComputedStyle(el)
      return {fontFamily,fontVariantNumeric,color}
    })
    assert.match((await guideType('.island-links button')).fontFamily,/Jersey 10/)
    for (const selector of ['#zoom','.volumes span','#watch-delay','#game-stats dd','#last-save']) {
      const type=await guideType(selector)
      assert.match(type.fontFamily,/Nunito/)
      assert.equal(type.fontVariantNumeric,'tabular-nums',selector)
    }
    const gold=(await guideType('.volumes span')).color
    assert.equal((await guideType('#zoom')).color,gold)
    assert.equal((await guideType('#game-stats dd')).color,gold)
    assert.equal((await guideType('#island-time input:checked + span')).color,gold)
    assert.equal((await guideType('#camera-note')).color,(await guideType('#muted-hint')).color)
    assert.notEqual((await guideType('#storage')).color,(await guideType('#warning-note')).color)
    assert.match((await guideType('#help p')).fontFamily,/Nunito/)
    assert.match((await guideType('#help summary')).fontFamily,/Jersey 10/)
    await switchTo('#room-light','#light-switches:popover-open')
    assert.deepEqual(await dimensions('#light-switches'),reference)
    await click('#light-switches .close')
    assert.ok(await page.isHidden('#light-switches'))
    await switchTo('#clock','#calendar[open]')
    assert.deepEqual(await dimensions('#calendar'),reference)
    await page.keyboard.press('Escape')
    assert.equal(await page.locator('header button[aria-controls=logbook],button[aria-controls=project]').count(),0)
    await switchTo('#open-locations','#locations[open]')
    assert.deepEqual(await dimensions('#locations'),reference)
    await checkPlaceLabels()
    const icons=places.locator('img.icon[alt=""]')
    assert.equal(await icons.count(),await places.count())
    const sources=await icons.evaluateAll(async images=>Promise.all(images.map(async image=>{
      await image.decode()
      return image.src
    })))
    assert.equal(new Set(sources).size,await places.count())
    assert.equal(await page.evaluate(()=>window.clears),0)
    const animations=await page.evaluate(()=>window.animations)
    assert.ok(animations.includes('menu-window') && animations.includes('logbook') && animations.includes('locations'))
    assert.deepEqual(await places.allInnerTexts(),late?
      ['Jetty','Keeper’s room','Bedroom','Lantern room','Little bay','Upper cliffs','Chart room']:
      ['Steg','Wärterstube','Schlafzimmer'])
    const visits=late?['bay','chartroom','cliffs','lantern','bedroom','study','coast']:['bedroom','study','coast']
    for (const target of visits) {
      await click('.destinations [value='+target+']')
      await page.waitForSelector('#locations',{state:'hidden'})
      await page.mouse.move(1,1)
      const controls=page.locator('#view button.frame:visible:enabled, #lantern-windows button:visible span')
      // A room change can hide a control between two Playwright calls.
      // Compare all visible controls in the same frame.
      const faces=await controls.evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).backgroundImage))
      for (const face of faces) assert.equal(face,restingFace,target+' scene button')
      const labels=page.locator('#view button.frame:visible:not(#wall-next), #lantern-windows button:visible span, #bed-tools button:visible')
      assert.ok(await labels.evaluateAll(nodes=>nodes.every(el=>{
        const type=getComputedStyle(el)
        return type.fontFamily.includes('Jersey 10') && type.fontSize===getComputedStyle(document.querySelector('#tasks')).fontSize
      })),target+' scene actions match the toolbar')
      const spots=page.locator('#view .spot:visible, #door:visible')
      assert.ok(await spots.evaluateAll(nodes=>nodes.every(el=>getComputedStyle(el).backgroundImage==='none')),target+' transparent targets')
      if (target==='chartroom' && await page.isVisible('#wall-books')) {
        const books=page.locator('#wall-books')
        const position=await books.boundingBox()
        await books.hover()
        assert.deepEqual(await books.boundingBox(),position,'annual volumes stay centred on hover')
      }
      await click('#open-locations')
      assert.equal(await page.getAttribute('.destinations [aria-current=location]','value'),target)
    }
    await page.keyboard.press('Escape')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.evaluate(()=>window.animations=[])
    await page.setViewportSize({width:961,height:521})
    await switchTo('#upgrades','#menu-window')
    await switchTo('#open-workshop','#workshop[open]')
    await click('#open-workshop')
    assert.ok(await page.isHidden('#workshop'))
    await page.setViewportSize({width:844,height:390})
    await switchTo('#coast','#menu-window[data-page=coast]')
    await switchTo('#open-locations','#locations[open]')
    await page.setViewportSize({width:500,height:320})
    await checkPlaceLabels()
    await page.setViewportSize({width:844,height:390})
    await switchTo('#journal','#logbook[open]')
    await page.keyboard.press('Escape')
    for (const viewport of [desktop,{width:844,height:390},{width:700,height:740},{width:480,height:320},phone]) {
      await page.setViewportSize(viewport)
      const labels=await bar.locator('nav button').evaluateAll(nodes=>nodes.map(el=>{
        const {fontFamily,fontSize}=getComputedStyle(el)
        return [fontFamily,fontSize]
      }))
      assert.match(labels[0][0],/Jersey 10/)
      assert.ok(labels.every(([family,size])=>family===labels[0][0] && size===labels[0][1] && parseFloat(size)>0),
        'uniform navigation text at '+viewport.width)
      assert.ok(await page.locator('#clock time, .wallet b, #percent, #remaining').evaluateAll(nodes=>nodes.every(el=>{
        const style=getComputedStyle(el)
        return style.fontFamily.includes('Nunito') && style.fontVariantNumeric==='tabular-nums'
      })), 'counter typography')
      assert.ok(await page.locator('header, .wallet, #clock, .toolbar, .toolbar nav, .toolbar button').evaluateAll(nodes=>
        nodes.every(el=>el.scrollWidth<=el.clientWidth+1 && el.scrollHeight<=el.clientHeight+1)), 'bar fit at '+viewport.width)
    }
    await page.hover('#wood')
    await tip.waitFor()
    const stockTip=await tip.boundingBox()
    const clock=await page.locator('#clock').boundingBox()
    assert.ok(stockTip.x>=clock.x+clock.width || stockTip.y>=clock.y+clock.height,'stock tooltip clears clock')
    await page.keyboard.press('Escape')
    await switchTo('#current','#menu-window')
    await checkTabs('#menu-window','[data-duty]','#cards .card-list')
    await switchTo('#upgrades','#menu-window')
    await checkTabs('#menu-window','[data-section]','#cards .card-list')
    const labels=await page.locator('#cards [data-section]').allTextContents()
    assert.deepEqual(labels,late?['Essentials','Island','Coast']:['Grundausbau','Insel','Küste'])
    if (late) {
      await switchTo('#open-workshop','#workshop[open]')
      await checkTabs('#workshop','[data-shop]')
    }
    await switchTo('#journal','#logbook[open]')
    const journalHeader=await dimensions('#logbook')
    await checkTabs('#logbook','button[data-page]')
    await click('#timeline')
    assert.deepEqual(await dimensions('#logbook'),journalHeader)
    assert.equal(await page.getAttribute('#logbook-title img','data-icon'),'menu-index')
    await click('#timeline')
    assert.equal(await page.getAttribute('#logbook-title img','data-icon'),'read')
    await switchTo('#settings','#guide[open]')
    await checkTabs('#guide','[role=tab]')
    await page.keyboard.press('Escape')
    await switchTo('#room-light','#light-switches:popover-open')
    await checkTabs('#light-switches','[role=tab]','#light-list')
    await page.keyboard.press('Escape')
    await switchTo('#open-locations','#locations[open]')
    assert.equal(await places.count(),late?7:3)
    await checkPlaceLabels()
    assert.ok(await places.evaluateAll(list=>list.every(b=>b.scrollWidth<=b.clientWidth && b.clientHeight>=42)))
    await click('.destinations [value=bedroom]')
    await page.waitForSelector('#decorate')
    await switchTo('#settings','#guide[open]')
    await click('.island-links [data-open=clock]')
    await page.waitForSelector('#guide',{state:'hidden'})
    await page.waitForSelector('#calendar[open]')
    await page.keyboard.press('Escape')
    await page.waitForSelector('#calendar',{state:'hidden'})
    assert.deepEqual(await page.evaluate(()=>window.animations),[])
    await page.close()
    console.log('OK',late?'English, seven places':'German, first watch','toolbar, animations, scene and navigation')
  }
  assert.deepEqual(errors,[])
} finally {
  await browser?.close()
  await server.close()
}
