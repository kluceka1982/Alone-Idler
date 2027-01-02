import { enterGameOnLoad } from './enterGame.mjs'
import { newGame } from '../src/game/state.js'
import { navigate } from './watchNavigation.mjs'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { chromium } from 'playwright-core'
import { createServer, preview } from 'vite'
import { afterMist } from './yearsFixture.mjs'
import { yearOf } from '../src/game/calendar.js'

const options = { host:'127.0.0.1', port:0 }
const production = process.argv.includes('--preview')
const server = production ? await preview({ preview:options }) :
  await createServer({ server:{ ...options, watch:null, hmr:false } })
if (!production) await server.listen()
let browser
try {
  browser = await chromium.launch({ channel:'chrome' })
  await watchFlow(browser,server.resolvedUrls.local[0])
  for (const locale of ['en-GB','de-AT','fr-FR']) {
    const mobile = locale === 'fr-FR'
    const page = await browser.newPage({ locale, reducedMotion:'reduce',
      viewport:mobile ? {width:320,height:568} : {width:1280,height:800} })
    const errors = []
    page.on('pageerror', e => errors.push(e.message))
    await page.addInitScript(() => {
      window.advanceTime = seconds => {
        const now = Date.now() + seconds * 1000
        Date.now = () => now
      }
    })
    const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')))
    const switchTo = async (choice, lang) => {
      await page.selectOption('#language', choice)
      await page.waitForSelector('html[lang=' + lang + '] #language', {state:'attached'})
    }
    await page.goto(server.resolvedUrls.local[0])
    await page.waitForSelector('#loading-start:enabled')
    assert.ok(await page.isHidden('#loading-error'), 'Loading failed for ' + locale)
    assert.equal(await page.textContent('#loading-start'), locale === 'de-AT' ? 'Starten' : 'Start')
    assert.equal(await page.textContent('#loading-status span'), locale === 'de-AT' ? 'Spiel wird geladen …' : 'Loading game…')
    await page.click('#loading-start')
    await page.waitForSelector('.prologue-credit')
    assert.equal((await page.textContent('.prologue-credit')).trim(), 'A Browser-Idle-Companion-Diorama Game by chleb')
    if (locale !== 'en-GB') await page.click('#prologue-skip')
    await page.waitForSelector('#new-game:enabled')
    assert.equal(await page.locator('#start-screen').evaluate(el => getComputedStyle(el).animationName),'none')
    const german = locale === 'de-AT'
    assert.equal(await page.textContent('#new-game'), german ? 'Neues Spiel' : 'New game')
    assert.equal(await page.textContent('#prologue-play'), german ? 'Vorgeschichte' : 'Prologue')
    const about = german ? 'Über das Projekt' : 'About the project'
    assert.equal(await page.textContent('#start-about'), about)
    await page.click('#start-about')
    assert.equal(await page.textContent('#project-title'), about)
    await page.click('#project .close')
    assert.equal(await page.inputValue('#language'), 'auto')
    await page.click('#start-options')
    assert.ok(await page.locator('#language').evaluate(el => el.getBoundingClientRect().right <= innerWidth))
    if (german) {
      await page.selectOption('#art-preview','1')
      await switchTo('en','en')
      await page.waitForSelector('#new-game:enabled')
      assert.equal(await page.inputValue('#art-preview'),'1')
      assert.equal(await saved(), null)
    } else await page.click('#close-guide')
    assert.equal(await page.textContent('#new-game'), 'New game')
    assert.equal(await page.textContent('#start-about'), 'About the project')
    await page.click('#start-version')
    assert.equal(await page.textContent('#logbook-title'), 'Island logbook')
    const sill = await page.textContent('#entries article[data-version="0.44.41"]')
    assert.match(sill, /On the windowsill/)
    assert.match(sill, /the builder’s name on the windowsill by the door/)
    const reading = await page.textContent('#entries article[data-version="0.42.0"]')
    assert.match(reading, /One more page/)
    assert.match(reading, /a black ear twitched in the basket beside me/)
    const outlines = await page.textContent('#entries article[data-version="0.41.9"]')
    assert.match(outlines, /The first outlines/)
    assert.match(outlines, /then each post of the jetty/)
    const notes = await page.textContent('#entries article[data-version="0.41.8"]')
    assert.match(notes, /The last notes/)
    assert.match(notes, /faded with the sound of the surf/)
    const dark = await page.textContent('#entries article[data-version="0.41.7"]')
    assert.match(dark, /A moment in the dark/)
    assert.match(dark, /I slowly turned down the wick of my lantern/)
    const lantern = await page.textContent('#entries article[data-version="0.41.6"]')
    assert.match(lantern, /The lantern on the jetty/)
    assert.match(lantern, /slipped the compass into my pocket/)
    const music = await page.textContent('#entries article[data-version="0.41.5"]')
    assert.match(music, /Between the waves/)
    assert.match(music, /the soft wash of the sea/)
    const glow = await page.textContent('#entries article[data-version="0.41.4"]')
    assert.match(glow, /Out of the dark/)
    assert.match(glow, /I could make out the narrow jetty/)
    const departure = await page.textContent('#entries article[data-version="0.41.3"]')
    assert.match(departure, /Before the crossing/)
    assert.match(departure, /slip the line off the bollard/)
    const horn = await page.textContent('#entries article[data-version="0.41.2"]')
    assert.match(horn, /A call in the fog/)
    assert.match(horn, /I heard the foghorn before I caught sight of the island/)
    const crossing = await page.textContent('#entries article[data-version="0.41.1"]')
    assert.match(crossing, /A boat length ahead/)
    assert.match(crossing, /the planks creaked softly beneath my boots/)
    assert.match(await page.textContent('#entries article:last-child'), /The first watch/)
    assert.equal(await page.textContent('#logbook .done'),'Back to title screen')
    await page.click('#logbook .done')
    await page.click('#new-game')
    assert.equal(await page.textContent('#storage-prompt'), 'Does your browser automatically clear cookies and site data when you close it?')
    assert.deepEqual(await page.locator('#storage-question button').allTextContents(), ['Yes','No','I’m not sure'])
    await page.click('#storage-question [value=unsure]')
    await page.waitForSelector('#prologue[open]')
    assert.equal(await page.textContent('#prologue-skip'), 'Skip')
    assert.ok(await page.isHidden('.prologue-credit'))
    await page.waitForFunction(() => document.querySelector('#prologue p').textContent === 'From out at sea, the tower looked tiny.')
    await page.click('#prologue-skip')
    await page.waitForSelector('#settings img[data-icon=menu-gear]')
    assert.match(await page.getAttribute('#clock','aria-label'), /^Day 1, \d\d:\d\d, Spring – Open island calendar$/)
    await navigate(page,'#tasks')
    assert.match(await page.textContent('[data-key=wood]'), /Gather wood/)
    assert.match(await page.textContent('[data-key=light]'), /Tend lamp/)
    await page.click('[data-key=fish]')
    await page.evaluate(() => window.advanceTime(15))
    await page.waitForFunction(() => Number(document.querySelector('#fish b').textContent) > 5)
    await navigate(page,'#journal')
    assert.match(await page.textContent('#records'), /The first night/)
    for (const section of ['archive','log','book','album']) {
      await page.click('[data-page='+section+']')
      assert.doesNotMatch(await page.textContent('#records'), /undefined|[äöüß]/i)
      if (section === 'book') {
        assert.match(await page.textContent('#first-0'), /Herring/)
        assert.match(await page.textContent('#first-0 p'), /\bherring\b/)
      }
    }
    await page.click('[data-action=wonders]')
    assert.match(await page.textContent('#records .album-status strong'), /\d+ seen$/)
    assert.doesNotMatch(await page.textContent('#records'), /gesehen|\bWunder\b/)
    const hints = await page.locator('.wonder-hints small').allTextContents()
    assert.equal(hints.filter(h => h.startsWith('All year round · ')).length, 4)
    assert.ok(hints.includes('Spring, autumn and winter · On mornings with little wind and no rain or snow'))
    await page.keyboard.press('Escape')
    await page.click('#settings')
    await switchTo(german ? 'auto' : 'de','de')
    await page.waitForSelector('#settings img[data-icon=menu-gear]')
    assert.equal(await page.textContent('#tasks'), 'Aufgaben')
    assert.equal((await saved()).task,'fish')
    await page.reload()
    await page.click('#loading-start')
    await page.click('#prologue-skip')
    await page.waitForSelector('#continue-game:enabled')
    assert.equal(await page.textContent('#continue-game'), 'Weiterspielen')
    assert.equal(await page.inputValue('#language'), german ? 'auto' : 'de')
    assert.deepEqual(errors, [])
    await page.close()
    console.log('OK', locale, 'language, journal and saved watch')
  }

  // A watch saved in German before automatic and handwritten titles were distinguished.
  const seed = afterMist()
  seed.journal.rainbow = 46760000 // First seen in autumn, day 34.
  seed.workshop.plans = [
    { kind:'wood', amount:10000, title:'Holz sammeln', progress:0, started:seed.elapsed, finished:null },
    { kind:'fish', amount:5000, title:'Am Steg', progress:0, started:seed.elapsed, finished:null },
  ]
  seed.workshop.active = 0
  const page = await browser.newPage({ locale:'en-GB', reducedMotion:'reduce' })
  await page.addInitScript(state => {
    Date.now = () => state.savedAt
    localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(state))
  },seed)
  await page.goto(server.resolvedUrls.local[0])
  await page.click('#loading-start')
  await page.click('#prologue-skip')
  await page.click('#continue-game')
  await page.click('#storage-question [value=unsure]')
  await navigate(page,'#tasks')
  await page.click('[data-duty=leisure]')
  assert.match(await page.textContent('[data-break=sunsetRow]'),/Row at sunset.*17:30–19:30/)
  assert.match(await page.textContent('[data-invite=meadow]'),/Spring and summer · 05:00–21:00 · Dry, calm weather/)
  await page.click('[data-duty=tasks]')
  assert.equal(await page.textContent('#active-plan strong'),'Goal · Gather wood')
  await page.click('#active-plan')
  assert.deepEqual(await page.locator('#crafts article h3').allTextContents(),['Gather wood','Am Steg'])
  await page.keyboard.press('Escape')
  await navigate(page,'#journal')
  await page.click('[data-page=album]')
  await page.click('[data-action=wonders]')
  await page.click('#record-rainbow summary')
  assert.match(await page.innerText('#record-rainbow small'), /First sighting · Autumn.*\nDay 34 · 06:50/)
  assert.match(await page.innerText('.wonder-note:has(#record-rainbow) .wonder-choice'), /Spring to autumn/)
  await page.click('[data-page=archive]')
  await page.click('#archive-filters summary')
  await page.selectOption('#category','Sketches')
  assert.equal(await page.locator('#archive-sketches option').count(),seed.surveys.length)
  await page.fill('#archive-search','Coastal sketches Year ' + yearOf(seed.surveys[0].at))
  assert.equal(await page.locator('#archive-sketches option').count(),1)
  assert.equal(await page.inputValue('#sheet'),'0')
  await page.click('#logbook .close')
  await page.click('#settings')
  await page.selectOption('#language','en')
  await page.selectOption('#art-preview','1')
  await page.fill('[data-volume=music]','35')
  await page.uncheck('[data-channel=environment]')
  await page.click('#diorama-tab')
  await page.selectOption('#watch-camera','follow')
  await page.click('#save-tab')
  const download = page.waitForEvent('download')
  await page.click('#export-save')
  const buffer = await readFile(await (await download).path())
  await page.close()
  console.log('OK English goals and sketch searches in a saved German watch')

  // Import into a different profile whose automatic language and animation defaults differ.
  const target = await browser.newPage({ locale:'de-DE', reducedMotion:'no-preference' })
  await target.addInitScript(now => { Date.now = () => now },seed.savedAt)
  await target.goto(server.resolvedUrls.local[0])
  await target.click('#loading-start')
  await target.click('#prologue-skip')
  await target.click('#new-game')
  await target.click('#storage-question [value=yes]')
  await target.click('#prologue-skip')
  await target.click('#settings')
  await target.click('#save-tab')
  await target.setInputFiles('#save-file',{name:'watch.json',mimeType:'application/json',buffer})
  await target.waitForSelector('#confirm-save')
  assert.equal(await target.textContent('#confirm-title'),'Sicherung laden?')
  await target.click('#replace-save')
  await target.waitForSelector('html[lang=en] #settings img[data-icon=menu-gear]')
  await target.click('#settings')
  assert.equal(await target.inputValue('#language'),'en')
  assert.equal(await target.inputValue('#art-preview'),'1')
  assert.equal(await target.inputValue('[data-volume=music]'),'35')
  assert.equal(await target.isChecked('[data-channel=environment]'),false)
  assert.equal(await target.isChecked('#motion'),false)
  await target.click('#diorama-tab')
  assert.equal(await target.inputValue('#watch-camera'),'follow')
  await target.close()
  console.log('OK language, graphics, sound and diorama settings in a fresh browser profile')
} finally {
  await browser?.close()
  await server.close()
}

// Freeze the clock so that opening a menu cannot conceal a payout or a reset.
async function watchFlow(browser,url) {
  const page=await browser.newPage({locale:'de-DE',viewport:{width:320,height:568},hasTouch:true})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(enterGameOnLoad)
  await page.addInitScript(seed=>{
    Date.now=()=>0
    const key='licht-ueber-der-see:v1'
    if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(seed))
  },{...newGame(0),gameVersion:'0.43.7',motion:false,closeWarning:'15',
    wood:34,fish:16,light:24,oil:0,task:'fish',progress:2300})
  const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('licht-ueber-der-see:v1')))
  await page.goto(url)
  await page.waitForSelector('#tasks')
  const before=await saved()
  assert.equal(await page.textContent('#remaining'),'4 min')
  await page.tap('#current')
  assert.equal(await page.getAttribute('#menu-window','data-page'),'tasks')
  await page.tap('#menu-close')
  await page.tap('.status')
  assert.match(await page.innerText('[data-key=light]'),/Fortschritt/)
  assert.match(await page.innerText('[data-key=oil]'),/3 Kannen/)
  assert.deepEqual(await page.locator('[data-key=oil] .details span').allTextContents().then(list=>list.map(Number)),[30,15])
  assert.deepEqual(await saved(),before)
  await page.tap('[data-key=oil]')
  const {wood,fish,task,progress,oil}=await saved()
  assert.deepEqual({wood,fish,task,progress,oil},{wood:4,fish:1,task:'fish',progress:2300,oil:3})
  assert.equal(await page.textContent('#remaining'),'54 min')
  assert.match(await page.textContent('[data-key=oil] .shortfall'),/6 Holz, 4 Fisch/)
  assert.ok(await page.isDisabled('[data-key=oil]'))
  await page.tap('#menu-close')
  await page.close()

  const dark=await browser.newPage({locale:'en-GB',viewport:{width:320,height:568}})
  dark.on('pageerror',error=>errors.push(error.message))
  await dark.addInitScript(enterGameOnLoad)
  await dark.addInitScript(s=>{
    Date.now=()=>0
    localStorage.setItem('licht-ueber-der-see:v1',JSON.stringify(s))
  },{...newGame(0),motion:false,closeWarning:'15',light:0,wood:4,fish:1,coins:19})
  await dark.goto(url)
  await dark.click('.status')
  assert.match(await dark.textContent('#beacon-summary'),/Tend lamp/)
  assert.match(await dark.textContent('[data-key=oil] .shortfall'),/Still needed · 6 wood, 4 fish/)
  assert.ok(await dark.isDisabled('[data-key=oil]'))
  await dark.click('[data-key=light]')
  assert.equal(await dark.textContent('#work'),'Tend lamp')
  await dark.click('#upgrades')
  assert.match(await dark.textContent('[data-key=axe] .shortfall'),/Still needed · 8 wood, 1 coin/)
  assert.match(await dark.textContent('[data-key=store] .benefit'),/7 oil cans/)
  await dark.click('[data-section=island]')
  assert.match(await dark.textContent('[data-key=greenhouse] .requirement'),/Plant a garden bed first/)
  await dark.click('[data-section=shore]')
  assert.ok(await dark.isVisible('[data-key=rack]'))
  await dark.close()

  const seed=afterMist()
  seed.workshop.plans=[
    {kind:'wood',amount:10000,title:'Holz sammeln',progress:0,started:seed.elapsed,finished:null},
    {kind:'fish',amount:5000,title:'Am Steg',progress:0,started:seed.elapsed,finished:null}
  ]
  seed.workshop.active=0
  const late=await browser.newPage({locale:'de-DE',viewport:{width:390,height:844},reducedMotion:'reduce'})
  late.on('pageerror',error=>errors.push(error.message))
  await late.addInitScript(enterGameOnLoad)
  await late.addInitScript(s=>{
    Date.now=()=>s.savedAt
    const key='licht-ueber-der-see:v1'
    if(!localStorage.getItem(key)) localStorage.setItem(key,JSON.stringify(s))
  },seed)
  await late.goto(url)
  for(const lang of ['de','en','de']) {
    const english=lang==='en'
    if(await late.getAttribute('html','lang')!==lang) {
      await late.click('#settings')
      await late.selectOption('#language',lang)
    }
    for(const reload of [false,true]) {
      if(reload) await late.reload()
      await late.waitForSelector('html[lang='+lang+'] #tasks')
      assert.equal(await late.textContent('#tasks'),english?'Tasks':'Aufgaben')
      await navigate(late,'#open-workshop')
      await late.click('[data-shop=plans]')
      assert.deepEqual(await late.locator('#crafts article h3').allTextContents(),[english?'Gather wood':'Holz sammeln','Am Steg'])
      await late.fill('#title','Mein Steg')
      await late.setViewportSize({width:844,height:390})
      assert.equal(await late.inputValue('#title'),'Mein Steg')
      await late.setViewportSize({width:390,height:844})
      await late.click('#journal')
      await late.click('[data-page=archive]')
      const search=late.locator('#archive-search')
      await search.fill('')
      if(!await late.isVisible('#category')) await late.click('#archive-filters summary')
      await late.selectOption('#category',english?'Sketches':'Skizzen')
      assert.equal(await late.locator('#archive-sketches option').count(),seed.surveys.length)
      const query=(english?'Coastal sketches Year ':'Küstenskizzen Jahr ')+yearOf(seed.surveys[0].at)
      await search.fill(query)
      await late.setViewportSize({width:390,height:410})
      assert.equal(await search.inputValue(),query)
      assert.equal(await late.locator('#archive-sketches option').count(),1)
      await search.fill('')
      await late.click('#logbook .close')
      await late.setViewportSize({width:390,height:844})
    }
  }
  await late.close()
  assert.deepEqual(errors,[])
  console.log('OK fixed-time oil purchase and DE → EN → DE with reload, drafts, names, search and filters')
}
