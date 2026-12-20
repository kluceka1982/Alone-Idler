import { checkFrame } from './frame.mjs'
import { mkdir, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// The scene check supplies a real Pixi stage, a stopped ticker and an isolated save.
export async function checkStudy(page,name) {
  const record=process.argv.includes('--record-room')
  const dir='checks/study'
  if(record) await mkdir(dir,{recursive:true})
  const {frames,weather}=await page.evaluate(async ()=>{
    const {advance}=await import('/src/game/rules.js')
    const {rainIntensity}=await import('/src/game/weather.js')
    const $=id=>document.getElementById(id)
    const group=label=>app.stage.children.find(item=>item.label===label)
    const tick=(ms=0)=>{
      app.ticker.speed=ms/100
      app.ticker.update(app.ticker.lastTime+100)
    }
    const check=(ok,message)=>{ if(!ok) throw Error(message) }
    const state=window.gameState
    const original=structuredClone(state)
    Object.assign(state,{task:'fish',progress:3400,elapsed:90000,cycle:0,light:90,motion:true})
    state.levels.lens=2
    const saved=structuredClone(state)
    const result={}
    const capture=key=>{ result[key]=app.canvas.toDataURL().split(',')[1] }
    $('plus').click()
    $('plus').click()
    $('scene').dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowRight'}))
    const offset=$('world').style.transform
    $('enter').click()
    tick()
    const room=group('room')
    check(room.visible && !group('foreground').visible,'Incorrect layer visibility')
    const textures=app.stage.children.flatMap(group=>group.children.map(s=>s.texture))
    const nodes=window.audioNodes
    const tickerCount=app.ticker.count
    const rain=rainIntensity(state.elapsed)
    capture('regen')
    $('exit').click()
    tick()
    for(let i=0;i<20;i++) {
      $('enter').click()
      advance(state,state.savedAt+100)
      tick(100)
      check(room.visible && state.task==='fish','Interrupted fishing')
      check(!group('forest').visible && group('weather').visible,'Outside layers in room')
      $('exit').click()
      tick()
      check(!room.visible && group('foreground').visible,'Lost outside effects')
      check($('world').style.transform===offset && $('zoom').textContent==='150 %','Zoom or pan changed')
      check(state.sound && window.audioNodes===nodes,'Audio nodes recreated')
      check(app.ticker.count===tickerCount,'Ticker listeners increased')
      check(rainIntensity(state.elapsed)===rain,'Shower changed')
      const current=app.stage.children.flatMap(group=>group.children.map(s=>s.texture))
      check(textures.length===current.length && current.every(t=>textures.includes(t)),'Textures recreated')
    }
    const expected=structuredClone(saved)
    advance(expected,saved.savedAt+2000)
    check(JSON.stringify(expected)===JSON.stringify(state),'Save diverged from continuous progress')
    $('enter').click()
    tick(5000)
    capture('ofen')
    tick(27500)
    capture('stuhl')
    state.elapsed=0
    tick(7000)
    capture('fenster')
    state.motion=false
    tick()
    const still=app.canvas.toDataURL()
    tick(1000)
    check(app.canvas.toDataURL()===still,'Movement despite reduced motion')
    const weather={}
    function show(key,at,ms=0) {
      state.elapsed=at
      tick(ms)
      weather[key]=app.canvas.toDataURL().split(',')[1]
    }
    state.workshop={pieces:{curtains:{shown:true},flowers:{shown:true}},plans:[],bound:[]}
    show('sturm',3400000)
    tick(500)
    check(app.canvas.toDataURL().endsWith(weather.sturm),'Storm moved with reduced motion')
    const {roomLayout}=await import('/src/art/study.js')
    const {pane}=roomLayout(app.canvas.width,app.canvas.height)
    const fabric=()=>{
      const lighting=room.children.find(child=>child.visible && child.label==='study-lighting')
      const ctx=lighting.texture.source.resource.getContext('2d')
      // Only count opaque cloth over the glass, away from flickering lamps.
      const pixels=ctx.getImageData(pane.x,pane.y,18,Math.floor(pane.height/2)).data
      return pixels.filter((_,i)=>i%4===3).map(alpha=>Number(alpha===255)).join('')
    }
    const hanging=fabric()
    state.motion=true
    tick(660)
    const swaying=fabric()
    check(hanging.includes('1') && hanging!==swaying,'Missing draft in the curtains')
    state.workshop.pieces.curtains.shown=false
    tick()
    const bare=fabric()
    check(!bare.includes('1'),'Hidden curtains still visible')
    state.workshop.pieces.curtains.shown=true
    show('blitz',3746840)
    state.lightning=false
    show('ohne-blitz',3746840)
    check(weather.blitz!==weather['ohne-blitz'],'Missing light from the window')
    show('donner',3750000,3160)
    show('lauschen',3750500,500)
    show('eingerollt',3753100,2600)
    show('aufklaren',3845000,1000)
    show('sonne',990000)
    delete state.lightning
    $('exit').click()
    $('zoom').click()
    tick()
    Object.assign(state,original)
    return {frames:result,weather}
  })
  for(const [key,png] of Object.entries(frames)) {
    const file=dir+'/'+name+'-'+key+'.png'
    const bytes=Buffer.from(png,'base64')
    await checkFrame(file,bytes,record)
  }
  if(process.argv.includes('--screenshots')) for(const [key,png] of Object.entries({...frames,...weather})) {
    await writeFile(join(tmpdir(),'alone-'+name+'-'+key+'.png'),Buffer.from(png,'base64'))
  }
  console.log('OK',name,'20 round trips, task, weather, camera, textures, audio, reduced motion, curtains, lightning')
}
