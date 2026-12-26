import { lanternOpen } from './game/lantern.js'
import { dioramaOptions, keeperRoom, watchCamera } from './game/diorama.js'
import { needsLight } from './game/rest.js'
import { cliffsOpen } from './game/cliffs.js'
import { icon } from './art/icons.js'

const byId=id=>document.getElementById(id)
const cameraNotes={
  stay:'Die aktuelle Ansicht bleibt im Bild, auch wenn der Wärter geht.',
  rare:'Frühestens nach acht Minuten wechselt der Blick zwischen den verfügbaren Ansichten.',
  follow:'Der Blick folgt dem Wärter, wenn er bleibt. Jede Ansicht dauert mindestens fünf Minuten.',
}

// Hold just one still of the departing room, including a zoomed coast.
// The new room renders normally underneath it. No second simulation runs.
function dissolve() {
  const view=byId('view'), scene=byId('scene')
  const still=document.createElement('canvas')
  still.className='last-room'
  still.width=Math.min(scene.width,Math.round(view.clientWidth*devicePixelRatio))
  still.height=Math.min(scene.height,Math.round(view.clientHeight*devicePixelRatio))
  const ctx=still.getContext('2d')
  ctx.imageSmoothingEnabled=false
  const area=view.getBoundingClientRect(), crop=scene.getBoundingClientRect()
  ctx.scale(still.width/area.width,still.height/area.height)
  ctx.drawImage(scene,crop.left-area.left,crop.top-area.top,crop.width,crop.height)
  still.style.filter=getComputedStyle(scene).filter
  view.append(still)
  const fade=still.animate([{opacity:1},{opacity:0}],{delay:120,duration:1800,easing:'ease-in-out',fill:'both'})
  fade.onfinish=()=>still.remove()
}

export function setupDiorama(state,view,leisure,save) {
  const main=document.querySelector('main')
  const exit=byId('leave-diorama'), warning=byId('beacon-warning'), hint=byId('diorama-hint')
  const controls=[byId('view'),byId('trial'),document.querySelector('header'),byId('panel')]
  const automatic=byId('watch-auto'), fullscreen=byId('fullscreen-diorama')
  const settings=['delay','camera','tempo','weather']
  const destination=()=>keeperRoom(state,leisure.scene)
  const hasBay=()=>state.built.landing!==undefined
  const hasCliffs=()=>cliffsOpen(state)
  let camera,hintTimer,ownsScreen=false,resuming=false
  warning.innerHTML=icon('lantern')+'<span>Lampe warten</span>'
  fullscreen.hidden=!document.fullscreenEnabled || !main.requestFullscreen

  function refresh() {
    const options=dioramaOptions(state.diorama)
    for(const key of settings) byId('watch-'+key).value=options[key]
    byId('camera-note').textContent=cameraNotes[options.camera]
    automatic.checked=state.autoLeisure!==false
    byId('watch-delay').disabled=!automatic.checked
  }
  for(const key of settings) {
    const input=byId('watch-'+key)
    input.onchange=()=>{
      const value=key==='delay'?Number(input.value):input.value
      state.diorama=dioramaOptions({...state.diorama,[key]:value})
      if(leisure.current) leisure.current.tempo=state.diorama.tempo
      refresh()
      save()
    }
  }
  automatic.onchange=()=>{
    state.autoLeisure=automatic.checked
    leisure.step(true)
    refresh()
    save()
  }
  function message(text) {
    clearTimeout(hintTimer)
    hint.textContent=text
    hint.hidden=false
    hintTimer=setTimeout(()=>{hint.hidden=true},6500)
  }
  function change(room) {
    if(room===view.room) return
    document.querySelector('.last-room')?.remove()
    if(state.motion) dissolve()
    view.frameRoom(room)
  }
  function step() {
    if(!camera) return
    // Wait until the game has accounted for the absence. Start a fresh
    // hold at that time rather than cutting on the first frame back.
    if(resuming) {
      camera=watchCamera(state.diorama.camera,view.room,state.elapsed,destination(),hasBay,hasCliffs,()=>state.built.chartroom!==undefined,()=>lanternOpen(state))
      resuming=false
    }
    warning.hidden=!needsLight(state)
    change(camera.step(state.elapsed,destination()))
  }
  function leave() {
    if(!camera) return
    camera=null
    document.querySelector('.last-room')?.remove()
    resuming=false
    clearTimeout(hintTimer)
    hint.hidden=exit.hidden=true
    main.classList.remove('watching')
    for(const el of controls) el.inert=false
    leisure.input()
    if(ownsScreen && document.fullscreenElement===main) document.exitFullscreen().catch(()=>{})
    ownsScreen=false
    byId('settings').focus({preventScroll:true})
  }
  async function begin(full) {
    if(camera) return
    const options=dioramaOptions(state.diorama)
    byId('guide').close()
    byId('decor').hidden=true
    byId('decorate').setAttribute('aria-expanded',false)
    for(const el of controls) el.inert=true
    main.classList.add('watching')
    exit.hidden=false
    exit.focus({preventScroll:true})
    leisure.input()
    camera=watchCamera(options.camera,view.room,state.elapsed,destination(),hasBay,hasCliffs,()=>state.built.chartroom!==undefined,()=>lanternOpen(state))
    step()
    if(!options.introduced) {
      message('Klicken, tippen oder Esc drücken, um die Bedienung einzublenden.')
      state.diorama={...options,introduced:true}
      save()
    }
    if(full && !document.fullscreenElement) {
      ownsScreen=true
      try {
        await main.requestFullscreen()
        if(!camera && document.fullscreenElement===main) await document.exitFullscreen()
      } catch {
        ownsScreen=false
        if(camera) message('Vollbild ist nicht verfügbar. Zum Zurückkehren tippen, klicken oder Esc drücken.')
      }
    }
  }
  byId('start-diorama').onclick=()=>begin(false)
  fullscreen.onclick=()=>begin(true)
  exit.onclick=event=>{
    event.stopPropagation()
    leave()
  }
  window.addEventListener('keydown',event=>{
    if(!camera || state.paused || event.altKey || event.metaKey || event.ctrlKey) return
    if(!['Escape','ArrowLeft','ArrowRight'].includes(event.key)) return
    event.preventDefault()
    event.stopImmediatePropagation()
    if(event.key==='Escape') leave()
    else if(!event.repeat) change(camera.manual(event.key==='ArrowRight'?1:-1,state.elapsed))
  },true)
  document.addEventListener('fullscreenchange',()=>{
    if(ownsScreen && document.fullscreenElement!==main) leave()
  })
  document.addEventListener('visibilitychange',()=>{
    if(camera && !document.hidden && !state.sharedTime) resuming=true
  })
  return {
    refresh,step,
    get active(){return !!camera},
    get following(){return !!camera && state.diorama?.camera==='follow'},
    get roaming(){return !!camera && ['rare','follow'].includes(state.diorama?.camera)},
  }
}
