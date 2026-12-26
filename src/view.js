import { archX, windowScale } from './art/anchors.js'
import { actionLabel } from './language.js'
import { door, LAMP_Y } from './art/anchors.js'
import { glyph } from './art/icons.js'
import { feedingAt } from './art/gulls.js'
import { lanternOpen } from './game/lantern.js'
import { cliffsOpen } from './game/cliffs.js'

export function clampPan(value,size,zoom) {
  const limit = size*(zoom-1)/2
  return Math.max(-limit,Math.min(limit,value))
}

export function setupView(startInside=false,startBedroom=false,saveRoom,now=()=>performance.now(),state) {
  const $ = id => document.getElementById(id)
  const world = $('world'), canvas = $('scene'), view = $('view')
  const preview = $('art-preview')
  let zoom=1, x=0, y=0, drag, onChange
  let feedingStart = 0, fish = 0
  function showCoast(amount = 0) {
    if (!$('lantern-controls').hidden || !$('bay-controls').hidden || !$('cliff-controls').hidden) setOutside('coast')
    if (!$('entry').hidden) $('exit').click()
    if (zoom !== 1) $('zoom').click()
    fish = amount
    feedingStart = now()
  }
  let shipSince
  function showPanorama(open) {
    $('lantern-controls').classList.toggle('panorama',open)
    $('from-panorama').hidden=!open
    canvas.setAttribute('aria-label',open?'Meerblick':'Laternenkammer')
  }
  function setOutside(room,remember=true) {
    const bay=room==='bay', cliffs=room==='cliffs', lantern=room==='lantern'
    if (bay && state?.built.landing===undefined || cliffs && !cliffsOpen(state)) return
    if(lantern && !lanternOpen(state)) return
    if(!$('from-panorama').hidden) showPanorama(false)
    $('lantern-controls').hidden=!lantern
    $('bay-controls').hidden=!bay
    $('cliff-controls').hidden=!cliffs
    world.inert=lantern || bay || cliffs || !$('entry').hidden
    for (const id of ['plus','minus','zoom']) $(id).hidden=world.inert
    canvas.setAttribute('aria-label',lantern?'Laternenkammer':bay?'Die kleine Bucht':cliffs?'Obere Klippen':'Küste – bei Zoom mit Pfeiltasten oder Ziehen verschieben')
    if (remember && state && (state.lantern!==lantern || state.bay!==bay || state.cliffs!==cliffs)) {
      state.lantern=lantern
      state.bay=bay
      state.cliffs=cliffs
      onChange?.(false)
    }
  }
  function showLantern() {
    if(!lanternOpen(state)) return
    if (!$('entry').hidden) $('exit').click()
    setOutside('lantern')
    $('laterne').focus({preventScroll:true})
  }
  $('to-lantern').onclick=showLantern
  $('from-panorama').onclick=()=>{
    showPanorama(false)
    $('lantern-windows').querySelector('[data-window="'+state.horizon.direction+'"]').focus({preventScroll:true})
  }
  $('tower-stairs').onclick=$('from-lantern').onclick=()=>{showCoast();$('to-lantern').focus({preventScroll:true})}
  function showBay() {
    if (!$('entry').hidden) $('exit').click()
    setOutside('bay')
    $('bucht').focus({preventScroll:true})
  }
  $('to-bay').onclick=showBay
  function showCliffs() {
    if (!$('entry').hidden) $('exit').click()
    setOutside('cliffs')
    $('hoehe').focus({preventScroll:true})
  }
  $('to-cliffs').onclick=showCliffs
  $('from-cliffs').onclick=()=>{showCoast();$('waldweg').focus({preventScroll:true})}
  $('from-bay').onclick=()=>{showCoast();$('to-bay').focus({preventScroll:true})}
  function apply() {
    x=clampPan(x,view.clientWidth,zoom)
    y=clampPan(y,view.clientHeight,zoom)
    world.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')'
    canvas.style.cursor=zoom>1?'grab':'default'
    $('zoom').textContent=zoom*100+' %'
    $('minus').disabled=zoom===1
    $('plus').disabled=zoom===1.5
  }
  $('plus').onclick=()=>{ zoom=Math.min(1.5,zoom+0.25); apply() }
  $('minus').onclick=()=>{ zoom=Math.max(1,zoom-0.25); apply() }
  $('zoom').onclick=()=>{ zoom=1; apply() }
  canvas.onpointerdown=e=>{
    if(zoom===1 || e.button!==0 || !e.isPrimary) return
    canvas.setPointerCapture(e.pointerId)
    drag={ x:e.clientX-x, y:e.clientY-y }
  }
  canvas.onpointermove=e=>{
    if(!drag || !canvas.hasPointerCapture(e.pointerId)) return
    x=e.clientX-drag.x
    y=e.clientY-drag.y
    apply()
  }
  canvas.onlostpointercapture=()=>{ drag=null }
  canvas.onkeydown=e=>{
    const delta={ ArrowLeft:[36,0],ArrowRight:[-36,0],ArrowUp:[0,36],ArrowDown:[0,-36] }[e.key]
    if(!delta) return
    e.preventDefault()
    x+=delta[0]
    y+=delta[1]
    apply()
  }
  new ResizeObserver(apply).observe(view)
  // Measure only on layout changes, never during the animation loop.
  const clock=$('clock'), wallet=document.querySelector('.wallet')
  let skyInset=0, inventoryInset=0, viewHeight=view.clientHeight
  const measure=new ResizeObserver(()=>{
    const top=view.getBoundingClientRect().top
    const height=Math.max(1,view.clientHeight)
    viewHeight=height
    inventoryInset=Math.max(0,wallet.getBoundingClientRect().bottom-top)/height
    skyInset=Math.max(inventoryInset,(clock.getBoundingClientRect().bottom-top)/height)
    $('lantern-windows').style.setProperty('--sky-inset',skyInset*100+'%')
  })
  for(const node of [clock,wallet,view]) measure.observe(node)
  // The return of the night-mode button and longer activity names can
  // change the row count even if the device has not rotated.
  const header=document.querySelector('header'), tools=$('bed-tools')
  const rails=new ResizeObserver(entries=>{
    for(const {target} of entries) {
      if(!target.offsetHeight) continue
      const property=target===header?'--header-height':'--bed-height'
      view.parentElement.style.setProperty(property,target.offsetHeight+'px')
    }
  })
  rails.observe(header)
  rails.observe(tools)
  $('desk').onclick=()=>$('journal').click()
  $('scope').onclick=()=>{
    zoom=1.5
    x=view.clientWidth/4
    y=-view.clientHeight*0.08
    apply()
    $('exit').click()
  }
  let wallPage=Math.max(0,Math.floor(((state?.wall?.length??0)-1)/4))
  function updateWall(page=wallPage) {
    const pages=Math.max(1,Math.ceil(state.wall.length/4))
    wallPage=page%pages
    $('wall-next').hidden=pages===1
    $('wall-next').textContent='Wand '+(wallPage+1)+' / '+pages+' →'
    $('wall-books').hidden=!state.workshop?.bound.length
  }
  $('wall-next').onclick=()=>updateWall(wallPage+1)
  function showChartroom(open,remember=true) {
    if(open && state?.built.chartroom===undefined) return
    if(open) {
      showBedroom(false,remember)
      updateWall()
    }
    $('chartroom').hidden=!open
    if(remember && state && state.chartroom!==open) {
      state.chartroom=open
      onChange?.(true)
    }
  }
  $('to-chartroom').onclick=()=>{
    if($('entry').hidden) $('enter').click()
    showChartroom(true)
    $('wall-papers').focus({preventScroll:true})
  }
  $('from-chartroom').onclick=()=>{
    showChartroom(false)
    $('to-chartroom').focus({preventScroll:true})
  }
  function showBedroom(open,remember=true) {
    if(open) showChartroom(false,remember)
    $('bedroom').hidden=!open
    $('decor').hidden=true
    $('decorate').setAttribute('aria-expanded',false)
    if (remember && open !== startBedroom) {
      startBedroom=open
      saveRoom?.(open)
    }
  }
  $('to-bedroom').onclick=()=>{
    if ($('entry').hidden) $('enter').click()
    showBedroom(true)
    $('decorate').focus({preventScroll:true})
  }
  $('to-study').onclick=()=>{
    showBedroom(false)
    $('to-bedroom').focus({preventScroll:true})
  }
  function changeView(inside,remember=true) {
    if (!$('lantern-controls').hidden || !$('bay-controls').hidden || !$('cliff-controls').hidden || (remember && (state?.bay || state?.cliffs || state?.lantern))) setOutside('coast',remember)
    if (!inside) {
      showBedroom(false,remember)
      showChartroom(false,remember)
    }
    $('entry').hidden=!inside
    world.inert=inside
    $('door').hidden=inside
    $('enter').innerHTML=glyph(inside?'exit':'door')
    $('enter').title=inside?'Zurück zum Steg':'Turm betreten'
    $('enter').setAttribute('aria-label',$('enter').title)
    for(const id of ['plus','minus','zoom']) $(id).hidden=inside
  }
  $('door').onclick=$('enter').onclick=$('exit').onclick=()=>{
    changeView($('entry').hidden)
    onChange?.(!$('entry').hidden)
    $($('entry').hidden?'enter':'exit').focus({preventScroll:true})
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !$('lantern-controls').hidden && $('cards').hidden && !document.querySelector('dialog[open]') &&
        !document.querySelector('.watching')) return $($('from-panorama').hidden?'from-lantern':'from-panorama').click()
    if(e.key==='Escape' && !$('cliff-controls').hidden && $('cards').hidden && !document.querySelector('dialog[open]') &&
        !document.querySelector('.watching')) return $('from-cliffs').click()
    if(e.key==='Escape' && !$('bay-controls').hidden && $('cards').hidden && !document.querySelector('dialog[open]') &&
        !document.querySelector('.watching')) return $('from-bay').click()
    if(e.key==='Escape' && !$('entry').hidden && $('cards').hidden && !document.querySelector('dialog[open]')) {
      if (!$('decor').hidden) $('decorate').click()
      else if (!$('chartroom').hidden) $('from-chartroom').click()
      else if (!$('bedroom').hidden) $('to-study').click()
      else $('exit').click()
    }
  },true)
  changeView(startInside || startBedroom,false)
  if((state?.bay || state?.cliffs || state?.lantern) && !startInside && !startBedroom) setOutside(state.lantern?'lantern':state.cliffs?'cliffs':'bay',false)
  showBedroom(startBedroom)
  if(state?.chartroom) showChartroom(true,false)
  apply()
  // Keep the same button through camera movement and the bobbing of a bottle.
  const discoveries=new Map()
  function positionDiscoveries(spots,{w,h},room='coast') {
    for(const [key,button] of discoveries) {
      if(spots.has(key)) continue
      if(document.activeElement===button) canvas.focus({preventScroll:true})
      button.remove()
      discoveries.delete(key)
    }
    for(const [key,{title,x,y,width,height}] of spots) {
      let button=discoveries.get(key)
      if(!button) {
        button=document.createElement('button')
        button.type='button'
        button.className='spot'
        button.dataset.discovery=key
        button.title=title
        button.setAttribute('aria-label',actionLabel(title,'untersuchen'))
        discoveries.set(key,button)
        const parent=room==='coast'?world:room==='study'?$('entry'):room==='chartroom'?$('chartroom'):view
        if(room!=='coast') {
          button.dataset.storyRoom=room
          button.setAttribute('aria-controls','logbook')
          button.setAttribute('aria-haspopup','dialog')
          button.setAttribute('aria-label',actionLabel(title,'im Tagebuch untersuchen'))
        }
        parent.append(button)
      }
      button.style.left=x/w*100+'%'
      button.style.top=y/h*100+'%'
      button.style.width=width/w*100+'%'
      button.style.height=height/h*100+'%'
    }
  }
  function positionDoor({x,y},{w,h,horizon,layout}) {
    function spot(id,dx,dy,width,height) {
      const style=$(id).style
      style.left=(x+dx)/w*100+'%'
      style.top=(y+dy)/h*100+'%'
      style.width=width/w*100+'%'
      style.height=height/h*100+'%'
    }
    spot('bank',layout.benchX,10,layout.compact?25:32,21)
    spot('laube',layout.arbor.x,layout.arbor.y-11,39,23)
    spot('kiefern',layout.hammock.x,layout.hammock.y,layout.hammock.width,26)
    spot('steg',layout.end+20,81,43,25)
    spot('to-bay',layout.end+69,103,40,17)
    spot('galerie',0,LAMP_Y+11,54,18)
    spot('to-lantern',0,LAMP_Y-7,23,17)
    spot('klippen',layout.camp.x+11,layout.camp.y-4,51,29)
    spot('waldweg',layout.clearing.x+6,layout.clearing.y+3,34,21)
    spot('to-cliffs',layout.sign.x,layout.sign.y,29,25)
    // Keep the leisure action on the bed frame or glass above the flower row.
    const picking=discoveries.has('herb') || [...discoveries.keys()].some(key=>key.startsWith('bloom'))
    const gap=Math.max(12,14*h/Math.max(1,viewHeight))
    const gardenY=state.plot===2 || gap>14 ? 8-Math.max(15,gap) : 8+gap
    spot('garten',layout.garden.x,picking?gardenY:6,layout.garden.width,picking?16:27)
    // Let the two touch targets grow away from the threshold they share.
    const minTap=Math.max(24,Math.min(34,viewHeight*.1))*h/Math.max(1,viewHeight)
    const entrance=Math.max(29,minTap), porch=Math.max(20,minTap)
    const threshold=door.y+14.5
    spot('haustuer',door.x+7,threshold+porch/2,31,porch)
    $('arch').style.left=archX(w)/w*100+'%'
    $('arch').style.top=(horizon-16)/h*100+'%'
    $('arch').style.width=32/w*100+'%'
    $('arch').style.height=36/h*100+'%'
    spot('door',door.x,threshold-entrance/2,21,entrance)
  }
  function positionWool({w,h,scale,woolX,woolY},cat) {
    const style=$('wool').style
    style.left=(woolX+(cat?.travel??0)*scale)/w*100+'%'
    style.top=(woolY-(cat?.lift??0)*scale)/h*100+'%'
  }
  function arrange(layout,world,bearings) {
    const {w,h}=world
    const {scope,pane,desk,book,chart,second,station,chair,seat,scale,woolX,woolY,rockX,floor,table}=layout
    function place(id,x,y,width,height) {
      const style=$(id).style
      style.left=x/w*100+'%'
      style.top=y/h*100+'%'
      style.width=width/w*100+'%'
      style.height=height/h*100+'%'
    }
    if (table) return place('chart-table',table.x,table.y,table.width,table.height)
    if (seat!=null) {
      place('wool',woolX,woolY,26*scale,25*scale)
      place('schaukelstuhl',rockX,seat-13*scale,69*scale,89*scale)
      place('katzenkorb',layout.basketX,layout.basketY-8*scale,55*scale,28*scale)
      place('lichtkreis',layout.bed-24*scale,floor-31*scale,34*scale,58*scale)
      return place('sessel',chair,seat-52*scale,86*scale,90*scale)
    }
    place('tisch',chair-4,desk+7,49,78)
    place('ofen',layout.stove+6,floor-50,42,61)
    place('kettle',layout.stove+1,floor-100,38,32)
    place('schoner',pane.x-25,floor-170,30,30)
    place('platte',layout.playerX,layout.playerY-14,30,30)
    place('staffelei',layout.easelX,layout.easelY-18,32,36)
    // Keep the centre of the leisure target clear of the arch observation.
    place('fenster',pane.x+pane.width*.73,pane.y+pane.height*.45,pane.width*.5,pane.height*.85)
    place('map',chart.x+chart.w/2,chart.y+chart.h/2,chart.w,chart.h)
    const zoom=windowScale(world,pane)
    place('glass',pane.x+bearings.x*zoom,pane.y+pane.height*0.72-16*zoom,24*zoom,31*zoom)
    place('cat-clue',pane.x+Math.round(pane.width*0.72),pane.bottom-15,24,32)
    place('cup',second,desk-9,24,26)
    place('scope',scope,pane.bottom-5,49,20)
    place('desk',book,desk-8,58,27)
    place('bench',station.x,station.y+12,62,43)
  }
  function visibleArea({w,h}) {
    const left=(0.5-(0.5+x/view.clientWidth)/zoom)*w
    const top=(0.5-(0.5+y/view.clientHeight)/zoom)*h
    return [Math.round(left),Math.round(top),Math.round(w/zoom),Math.round(h/zoom)]
  }
  return {
    positionDoor,positionDiscoveries,positionWool,arrange,visibleArea,showCoast,showBay,showCliffs,showLantern,showPanorama,
    get panorama(){return !$('from-panorama').hidden},
    arrangeLantern({w,h,lanternHorizon},{k,spots:{stairs}}) {
      const style=$('tower-stairs').style
      style.left=stairs.x*k/w*100+'%'
      style.top=(lanternHorizon+stairs.y*k)/h*100+'%'
      style.width=82*k*stairs.zoom/w*100+'%'
      style.height=38*k*stairs.zoom/h*100+'%'
      $('lantern-windows').style.setProperty('--top',lanternHorizon*.64/h*100+'%')
    },
    showShip(){ showCliffs(); shipSince=state.elapsed },
    get shipSince(){return shipSince},
    get skyInset(){
      if(view.parentElement.classList.contains('watching')) return 0
      return this.bay?inventoryInset:skyInset
    },
    // A passing camera must not open the door in the story, clear the
    // second cup, move keyboard focus or save an automatic bedroom visit.
    frameRoom(room) {
      const inside=room==='study' || room==='bedroom' || room==='chartroom'
      changeView(inside,false)
      if(inside) {
        showBedroom(room==='bedroom',false)
        showChartroom(room==='chartroom',false)
      }
      if(room==='lantern' || room==='bay' || room==='cliffs') setOutside(room,false)
    },
    get feeding(){ return feedingAt((now()-feedingStart)/1000,fish) },
    onChange(fn){onChange=fn},
    get inside(){ return !$('entry').hidden },
    updateWall,
    get wallPage(){ return wallPage },
    get chartroom(){return !$('chartroom').hidden},
    get bedroom(){ return !$('bedroom').hidden },
    get bay(){return !$('bay-controls').hidden},
    get cliffs(){return !$('cliff-controls').hidden},
    get lantern(){return !$('lantern-controls').hidden},
    get room(){ return this.lantern?'lantern':this.chartroom ? 'chartroom' : this.bedroom ? 'bedroom' : this.inside ? 'study' : this.bay?'bay':this.cliffs?'cliffs':'coast' },
    get detailScale(){ return preview.value==='1'?1:4 },
  }
}
