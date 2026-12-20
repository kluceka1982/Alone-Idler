import { archX, windowScale } from './art/anchors.js'
import { door, LAMP_Y } from './art/anchors.js'
import { glyph } from './art/icons.js'
import { feedingAt } from './art/gulls.js'

export function clampPan(value,size,zoom) {
  const limit = size*(zoom-1)/2
  return Math.max(-limit,Math.min(limit,value))
}

export function setupView(startInside=false,startBedroom=false,saveRoom,now=()=>performance.now()) {
  const $ = id => document.getElementById(id)
  const world = $('world'), canvas = $('scene'), view = $('view')
  const preview = $('art-preview')
  let zoom=1, x=0, y=0, drag, onChange
  let feedingStart = 0, fish = 0
  function showCoast(amount = 0) {
    if (!$('entry').hidden) $('exit').click()
    if (zoom !== 1) $('zoom').click()
    fish = amount
    feedingStart = now()
  }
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
  $('desk').onclick=()=>$('journal').click()
  $('scope').onclick=()=>{
    zoom=1.5
    x=view.clientWidth/4
    y=-view.clientHeight*0.08
    apply()
    $('exit').click()
  }
  function showBedroom(open,remember=true) {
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
    if (!inside) showBedroom(false,remember)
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
    if(e.key==='Escape' && !$('entry').hidden && $('cards').hidden && !document.querySelector('dialog[open]')) {
      if (!$('decor').hidden) $('decorate').click()
      else if (!$('bedroom').hidden) $('to-study').click()
      else $('exit').click()
    }
  },true)
  changeView(startInside || startBedroom)
  showBedroom(startBedroom)
  apply()
  function positionDoor({x,y},{w,h,horizon,layout}) {
    function spot(id,dx,dy,width,height) {
      const style=$(id).style
      style.left=(x+dx)/w*100+'%'
      style.top=(y+dy)/h*100+'%'
      style.width=width/w*100+'%'
      style.height=height/h*100+'%'
    }
    spot('bank',layout.benchX,10,layout.compact?25:32,21)
    spot('kiefern',layout.hammock.x,layout.hammock.y,layout.hammock.width,26)
    spot('steg',layout.end+20,81,43,25)
    spot('galerie',0,LAMP_Y+8,54,24)
    spot('klippen',layout.camp.x+11,layout.camp.y-4,51,29)
    spot('waldweg',layout.clearing.x+6,layout.clearing.y+3,34,21)
    spot('garten',layout.garden.x,6,layout.garden.width,27)
    spot('haustuer',door.x+7,door.y+25,31,20)
    $('arch').style.left=archX(w)/w*100+'%'
    $('arch').style.top=(horizon-16)/h*100+'%'
    $('arch').style.width=32/w*100+'%'
    $('arch').style.height=36/h*100+'%'
    spot('door',door.x,door.y,21,29)
  }
  function positionWool({w,h,scale,woolX,woolY},cat) {
    const style=$('wool').style
    style.left=(woolX+(cat?.travel??0)*scale)/w*100+'%'
    style.top=(woolY-(cat?.lift??0)*scale)/h*100+'%'
  }
  function arrange(layout,world,bearings) {
    const {w,h,scope,pane,desk,book,chart,second,station,chair,seat,scale,woolX,woolY,rockX,floor}=layout
    function place(id,x,y,width,height) {
      const style=$(id).style
      style.left=x/w*100+'%'
      style.top=y/h*100+'%'
      style.width=width/w*100+'%'
      style.height=height/h*100+'%'
    }
    if (seat!=null) {
      place('wool',woolX,woolY,26*scale,25*scale)
      place('schaukelstuhl',rockX,seat-13*scale,69*scale,89*scale)
      place('katzenkorb',layout.basketX,layout.basketY-8*scale,55*scale,28*scale)
      place('lichtkreis',layout.bed-24*scale,floor-31*scale,34*scale,58*scale)
      return place('sessel',chair,seat-52*scale,86*scale,90*scale)
    }
    place('tisch',chair-4,desk+7,49,78)
    place('ofen',layout.stove+6,floor-50,42,61)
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
    positionDoor,positionWool,arrange,visibleArea,showCoast,
    // A passing camera must not open the door in the story, clear the
    // second cup, move keyboard focus or save an automatic bedroom visit.
    frameRoom(room) {
      changeView(room!=='coast',false)
      if(room!=='coast') showBedroom(room==='bedroom',false)
    },
    get feeding(){ return feedingAt((now()-feedingStart)/1000,fish) },
    onChange(fn){onChange=fn},
    get inside(){ return !$('entry').hidden },
    get bedroom(){ return !$('bedroom').hidden },
    get room(){ return this.bedroom ? 'bedroom' : this.inside ? 'study' : 'coast' },
    get detailScale(){ return preview.value==='1'?1:4 },
  }
}
