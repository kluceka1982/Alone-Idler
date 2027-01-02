import { archX, cliffChartroom, cliffMeadow, windowScale } from './art/anchors.js'
import { fitTargets } from './targets.js'
import { actionLabel } from './language.js'
import { door, LAMP_Y } from './art/anchors.js'
import { icon } from './art/icons.js'
import { feedingAt } from './art/gulls.js'
import { lanternOpen } from './game/lantern.js'
import { cliffsOpen } from './game/cliffs.js'
import { placed } from './game/workshop.js'
import { setupLightControls } from './lightControls.js'

export function clampPan(value,size,zoom) {
  const limit = size*(zoom-1)/2
  return Math.max(-limit,Math.min(limit,value))
}

export function setupView(startInside=false,startBedroom=false,saveRoom,now=()=>performance.now(),state) {
  const $ = id => document.getElementById(id)
  const world = $('world'), canvas = $('scene'), view = $('view')
  const preview = $('art-preview')
  let zoom=1, x=0, y=0, drag, onChange
  const cliffButton=$('to-cliffs'),pines=$('kiefern')
  const coast=new Map(), interior=new Map(), finds=new Map()
  let viewWidth=view.clientWidth, viewHeight=view.clientHeight, roomHeight=world.clientHeight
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
  function canVisit(room) {
    switch(room) {
      case 'bay': return state?.built.landing!==undefined
      case 'cliffs': return cliffsOpen(state)
      case 'lantern': return lanternOpen(state)
      case 'chartroom': return state?.built.chartroom!==undefined
      default: return ['coast','study','bedroom'].includes(room)
    }
  }
  function setOutside(room,remember=true) {
    const bay=room==='bay', cliffs=room==='cliffs', lantern=room==='lantern'
    if (!canVisit(room)) return
    if(!$('from-panorama').hidden) showPanorama(false)
    $('lantern-controls').hidden=!lantern
    $('bay-controls').hidden=!bay
    $('cliff-controls').hidden=!cliffs
    refreshRoomLight()
    if(!cliffs) $('cliff-chartroom').hidden=true
    pines.hidden=true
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
  cliffButton.onclick=showCliffs
  // A keyboard user can still reach a landmark outside the current crop.
  world.addEventListener('focusin',({target})=>{
    if(target.style.pointerEvents!=='none' || world.inert) return
    const anchor=coast.get(target) ?? finds.get(target)
    if(!anchor) return
    x=(.5-anchor.x)*viewWidth*zoom
    y=(.5-anchor.y)*viewHeight*zoom
    apply()
  })
  $('from-cliffs').onclick=()=>{showCoast();$('waldweg').focus({preventScroll:true})}
  $('from-bay').onclick=()=>{showCoast();$('to-bay').focus({preventScroll:true})}
  function anchor(map,button,w,h,x,y,width,height) {
    map.set(button,{x:x/w,y:y/h,w:width/w,h:height/h})
  }
  function layoutTargets(outside) {
    const width=viewWidth, height=outside?viewHeight:roomHeight
    if(!width || !height) return
    const scale=outside?zoom:1
    const dx=outside?x+width*(1-scale)/2:0
    const dy=outside?y+height*(1-scale)/2:0
    const targets=[]
    function add({x,y,w,h},button) {
      if(button.hidden) return
      const cx=dx+x*width*scale, cy=dy+y*height*scale
      const sign=button===cliffButton
      const spot=button.dataset.discovery!==undefined
      const minWidth=sign?32:24
      const tapWidth=Math.max(minWidth,w*width*scale)
      const tapHeight=Math.max(24,h*height*scale)
      // A sliver of the arrow is still a destination. Once the motif leaves
      // the frame entirely it must not claim a tap on the next object.
      const half=sign?11/29*w*width*scale:tapWidth/2
      if(outside && (cx+half<=0 || cx-half>=width || cy+tapHeight/2<=0 || cy-tapHeight/2>=height)) {
        button.style.pointerEvents='none'
        button.style.left='-100%'
        return
      }
      button.style.pointerEvents=''
      const preferredWidth=spot?24:outside?32:button.id==='kettle'?28:44
      const preferredHeight=spot?24:outside?Math.min(34,height*.1):36
      targets.push({button,x:cx,y:cy,minWidth,w:Math.max(tapWidth,preferredWidth),h:Math.max(tapHeight,preferredHeight)})
    }
    finds.forEach(add)
    if(outside) coast.forEach(add)
    else if(!$('entry').hidden) interior.forEach(add)
    fitTargets(targets,width,height)
    for(const {button,box} of targets) {
      if(!box) {
        button.style.pointerEvents='none'
        continue
      }
      const style=button.style
      style.left=((box.left+box.right)/2-dx)/scale+'px'
      style.top=((box.top+box.bottom)/2-dy)/scale+'px'
      style.width=(box.right-box.left)/scale+'px'
      style.height=(box.bottom-box.top)/scale+'px'
    }
  }
  function apply() {
    x=clampPan(x,viewWidth,zoom)
    y=clampPan(y,viewHeight,zoom)
    world.style.transform='translate('+x+'px,'+y+'px) scale('+zoom+')'
    if(!world.inert) layoutTargets(true)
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
  const resize=new ResizeObserver(()=>{
    if (viewWidth && viewHeight) {
      x=x*view.clientWidth/viewWidth
      y=y*view.clientHeight/viewHeight
    }
    viewWidth=view.clientWidth
    viewHeight=view.clientHeight
    roomHeight=world.clientHeight
    apply()
    if(!$('entry').hidden) layoutTargets(false)
  })
  resize.observe(view)
  resize.observe(world)
  // Measure only on layout changes, never during the animation loop.
  const clock=$('clock'), tools=document.querySelector('header .wallet')
  let skyInset=0, inventoryInset=0
  const measure=new ResizeObserver(()=>{
    const top=view.getBoundingClientRect().top
    const height=Math.max(1,view.clientHeight)
    inventoryInset=Math.max(0,tools.getBoundingClientRect().bottom-top)/height
    skyInset=Math.max(inventoryInset,(clock.getBoundingClientRect().bottom-top)/height)
    $('lantern-windows').style.setProperty('--sky-inset',skyInset*100+'%')
  })
  for(const node of [clock,tools,view]) measure.observe(node)
  // The return of the night-mode button and longer activity names can
  // change the row count even if the device has not rotated.
  const railHeights=new Map([
    [document.querySelector('header'),'--header-height'],[$('trial'),'--trial-height'],
    [$('bed-tools'),'--bed-height'],[$('tower-tools'),'--tower-height'],
  ])
  const rails=new ResizeObserver(entries=>{
    for(const {target} of entries) {
      if(!target.offsetHeight) continue
      view.parentElement.style.setProperty(railHeights.get(target),target.offsetHeight+'px')
    }
  })
  for(const node of railHeights.keys()) rails.observe(node)
  $('desk').onclick=()=>$('journal').click()
  $('scope').onclick=()=>{
    zoom=1.5
    x=view.clientWidth/4
    y=-view.clientHeight*0.08
    apply()
    $('exit').click()
  }
  let wallPage=Math.max(0,Math.floor(((state?.wall?.length??0)-1)/4))
  const currentRoom=()=>!$('lantern-controls').hidden?'lantern':!$('chartroom').hidden?'chartroom':
    !$('bedroom').hidden?'bedroom':!$('entry').hidden?'study':!$('bay-controls').hidden?'bay':
    !$('cliff-controls').hidden?'cliffs':'coast'
  const refreshRoomLight=setupLightControls(state,currentRoom)
  function updateWall(page=wallPage) {
    const pages=Math.max(1,Math.ceil(state.wall.length/4))
    wallPage=page%pages
    $('wall-next').hidden=pages===1
    $('wall-next').textContent='Wand '+(wallPage+1)+' / '+pages+' →'
    $('wall-books').hidden=!state.workshop?.bound.length
  }
  $('wall-next').onclick=()=>updateWall(wallPage+1)
  function showChartroom(open,remember=true) {
    if(open && !canVisit('chartroom')) return
    if(open) {
      showBedroom(false,remember)
      updateWall()
    }
    $('chartroom').hidden=!open
    refreshRoomLight()
    if(remember && state && state.chartroom!==open) {
      state.chartroom=open
      onChange?.(true)
    }
  }
  function visitChartroom() {
    if($('entry').hidden) $('enter').click()
    showChartroom(true)
    $('wall-papers').focus({preventScroll:true})
  }
  $('cliff-chartroom').onclick=$('to-chartroom').onclick=visitChartroom
  $('from-chartroom').onclick=()=>{
    showChartroom(false)
    $('to-chartroom').focus({preventScroll:true})
  }
  function showDecor(open) {
    $('decor').hidden=!open
    $('decorate').setAttribute('aria-expanded',open)
  }
  function showBedroom(open,remember=true) {
    if(open) showChartroom(false,remember)
    $('bedroom').hidden=!open
    refreshRoomLight()
    showDecor(false)
    if (remember && open !== startBedroom) {
      startBedroom=open
      saveRoom?.(open)
    }
  }
  function visitBedroom() {
    if ($('entry').hidden) $('enter').click()
    showBedroom(true)
    $('decorate').focus({preventScroll:true})
  }
  $('to-bedroom').onclick=visitBedroom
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
    refreshRoomLight()
    world.inert=inside
    $('door').hidden=inside
    $('enter').dataset.tooltip=inside?'Zurück zum Steg':'Turm betreten'
    $('enter').innerHTML=icon(inside?'menu-exit':'menu-door')
    $('enter').setAttribute('aria-label',$('enter').dataset.tooltip)
    for(const id of ['plus','minus','zoom']) $(id).hidden=inside
  }
  function toggleTower() {
    changeView($('entry').hidden)
    onChange?.(!$('entry').hidden)
  }
  $('door').onclick=$('enter').onclick=$('exit').onclick=()=>{
    toggleTower()
    $($('entry').hidden?'enter':'exit').focus({preventScroll:true})
  }
  const locations=$('locations')
  const destinations=locations.querySelectorAll('.destinations button')
  for (const button of destinations) button.insertAdjacentHTML('afterbegin',icon('place-'+button.value))
  $('open-locations').onclick=()=>{
    showDecor(false)
    for (const button of destinations) {
      button.hidden=!canVisit(button.value)
      button.setAttribute('aria-current',button.value===currentRoom()?'location':'false')
    }
    locations.show()
    const current=locations.querySelector('[aria-current=location]')
    current?.focus({preventScroll:true})
    current?.scrollIntoView({block:'nearest'})
  }
  locations.onsubmit=event=>{
    const room=event.submitter?.value
    if (!canVisit(room)) return
    event.preventDefault()
    locations.close()
    switch(room) {
      case 'coast': showCoast(); canvas.focus({preventScroll:true}); break
      case 'bay': showBay(); break
      case 'cliffs': showCliffs(); break
      case 'lantern': showLantern(); break
      case 'bedroom': visitBedroom(); break
      case 'chartroom': visitChartroom(); break
      case 'study':
        if ($('entry').hidden) $('enter').click()
        showBedroom(false)
        showChartroom(false)
        $('exit').focus({preventScroll:true})
        break
    }
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && $('light-switches').matches(':popover-open')) return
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
  function positionDiscoveries(spots,{w,h,horizon},room='coast') {
    finds.clear()
    // Keep the original menu button and its bindings when the trail opens.
    const showPines=placed(state,'hammock') && room===(cliffsOpen(state)?'cliffs':'coast')
    if(showPines) {
      const parent=room==='cliffs'?view:world
      if(pines.parentElement!==parent) parent.append(pines)
    }
    if(pines.hidden===showPines) pines.hidden=!showPines
    if(showPines && room==='cliffs') {
      const {x,y,width}=cliffMeadow({w,h,horizon}).hammock
      anchor(finds,pines,w,h,x,y,width,26)
    }
    if(room==='cliffs' && state.built.chartroom!==undefined) {
      const {x,y,scale}=cliffChartroom({w,horizon})
      const entrance=$('cliff-chartroom')
      entrance.hidden=false
      anchor(finds,entrance,w,h,x,y-12*scale,30*scale,28*scale)
    }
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
        button.dataset.tooltip=title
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
      anchor(finds,button,w,h,x,y,width,height)
    }
    if(room!=='coast' && room!=='bedroom') layoutTargets(false)
  }
  function positionDoor({x,y},{w,h,horizon,layout}) {
    function spot(id,dx,dy,width,height) {
      anchor(coast,$(id),w,h,x+dx,y+dy,width,height)
    }
    spot('to-cliffs',layout.sign.x,layout.sign.y,29,25)
    // Keep the shared boundary between the lamp and the gallery even when
    // their centres are less than one finger apart in landscape.
    const spacing=$('to-lantern').hidden?9:Math.max(9,12*h/(viewHeight*zoom))
    spot('to-lantern',0,LAMP_Y+2-spacing,23,17)
    spot('galerie',0,LAMP_Y+2+spacing,54,18)
    spot('bank',layout.benchX,10,layout.compact?25:32,21)
    spot('laube',layout.arbor.x,layout.arbor.y-11,39,23)
    if(!pines.hidden) spot('kiefern',layout.hammock.x,layout.hammock.y,layout.hammock.width,26)
    else coast.delete(pines)
    spot('steg',layout.end+20,81,43,25)
    spot('to-bay',layout.end+69,103,40,17)
    spot('klippen',layout.camp.x+11,layout.camp.y-4,51,29)
    spot('waldweg',layout.clearing.x+6,layout.clearing.y+3,34,21)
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
    anchor(coast,$('arch'),w,h,archX(w),horizon-16,32,36)
    spot('door',door.x,threshold-entrance/2,21,entrance)
    layoutTargets(true)
  }
  function positionWool({w,h,scale,woolX,woolY},cat) {
    anchor(interior,$('wool'),w,h,woolX+(cat?.travel??0)*scale,woolY-(cat?.lift??0)*scale,26*scale,25*scale)
    layoutTargets(false)
  }
  function arrange(layout,world,bearings) {
    const {w,h}=world
    const {scope,pane,desk,book,chart,second,station,chair,seat,scale,woolX,woolY,rockX,floor,table}=layout
    interior.clear()
    function place(id,x,y,width,height) {
      anchor(interior,$(id),w,h,x,y,width,height)
    }
    if (table) return place('chart-table',table.x,table.y,table.width,table.height)
    if (seat!=null) {
      refreshRoomLight(layout)
      const ledge=pane.x+pane.width-30
      place('candles',ledge,pane.bottom-27,19,26)
      $('sill-candle').hidden=pane.width<=135
      if(pane.width>135) place('sill-candle',ledge-20,pane.bottom-13,19,26)
      place('wool',woolX,woolY,26*scale,25*scale)
      place('schaukelstuhl',rockX,seat-13*scale,69*scale,89*scale)
      place('katzenkorb',layout.basketX,layout.basketY-8*scale,55*scale,28*scale)
      place('lichtkreis',layout.bed-24*scale,floor-31*scale,34*scale,58*scale)
      return place('sessel',chair,seat-52*scale,86*scale,90*scale)
    }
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
    place('desk-lamp',layout.lamp,desk-28,25,51)
    place('bench',station.x,station.y+12,62,43)
    place('tisch',chair-4,desk+7,49,78)
  }
  function visibleArea({w,h}) {
    const left=(0.5-(0.5+x/view.clientWidth)/zoom)*w
    const top=(0.5-(0.5+y/view.clientHeight)/zoom)*h
    return [Math.round(left),Math.round(top),Math.round(w/zoom),Math.round(h/zoom)]
  }
  return {
    positionDoor,positionDiscoveries,positionWool,arrange,visibleArea,showCoast,showBay,showCliffs,showLantern,showPanorama,showDecor,
    get panorama(){return !$('from-panorama').hidden},
    arrangeLantern({w,h,lanternHorizon},{k,spots:{stairs},stairPoint}) {
      const style=$('tower-stairs').style
      style.left=stairs.x*k/w*100+'%'
      style.top=(lanternHorizon+stairs.y*k)/h*100+'%'
      style.width=(stairPoint(.206,0).x-stairPoint(-.206,0).x)*k/w*100+'%'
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
    updateWall,refreshRoomLight,toggleTower,
    get wallPage(){ return wallPage },
    get chartroom(){return !$('chartroom').hidden},
    get bedroom(){ return !$('bedroom').hidden },
    get bay(){return !$('bay-controls').hidden},
    get cliffs(){return !$('cliff-controls').hidden},
    get lantern(){return !$('lantern-controls').hidden},
    get room(){ return currentRoom() },
    get detailScale(){ return preview.value==='1'?1:4 },
  }
}
