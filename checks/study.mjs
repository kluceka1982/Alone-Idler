import assert from 'node:assert/strict'
import { mkdir, readFile, writeFile } from 'node:fs/promises'

// The scene check supplies a real Pixi stage, a stopped ticker and an isolated save.
export async function checkStudy(page,name) {
  const record=process.argv.includes('--record-room')
  const dir='checks/study'
  if(record) await mkdir(dir,{recursive:true})
  const frames=await page.evaluate(async ()=>{
    const {advance}=await import('/src/game/rules.js')
    const {rainIntensity}=await import('/src/art/particles.js')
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
    $('exit').click()
    $('zoom').click()
    tick()
    Object.assign(state,original)
    return result
  })
  for(const [key,png] of Object.entries(frames)) {
    const file=dir+'/'+name+'-'+key+'.png'
    const bytes=Buffer.from(png,'base64')
    if(record) await writeFile(file,bytes)
    else assert.ok(bytes.equals(await readFile(file)),'Room mismatch '+file)
  }
  console.log('OK',name,'20 round trips, task, weather, camera, textures, audio, reduced motion')
}
