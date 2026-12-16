import { door } from './art/anchors.js'
import { glyph } from './art/icons.js'
import { random, surface } from './art/pixels.js'

export function clampPan(value,size,zoom) {
  const limit = size*(zoom-1)/2
  return Math.max(-limit,Math.min(limit,value))
}

// The entrance frames a live view of the same coast, with no second Pixi ticker.
function entrance(canvas) {
  const p = surface(240,170)
  const rand = random(829)
  const {rect,poly,glow} = p
  rect('#15151f',0,0,240,170)
  for(let y=0;y<148;y+=9) {
    for(let x=-(y%2)*14;x<240;x+=28) {
      rect(rand()?'#39303a':'#332f38',x,y,27,8)
      rect('#51414a',x+2,y,24)
    }
  }
  for(let y=143;y<170;y+=5) rect('#442c2a',0,y,240,4)
  for(const x of [15,207]) {
    rect('#1a1720',x,0,18,150)
    rect('#523026',x+2,0,11,148)
    rect('#8e5333',x+3,0,2,148)
  }
  rect('#181522',40,14,160,119)
  rect('#71442e',44,17,152,112)
  p.ctx.clearRect(48,21,144,103)
  for(const x of [84,152]) rect('#261d24',x,20,4,106)
  rect('#261d24',48,52,144,4)
  rect('#211a1b',36,125,168,9)
  rect('#b57b4b',37,125,165,2)
  rect('#17141c',57,117,16,8)
  poly('#59372a',58,117,62,107,68,107,72,117)
  rect('#ffb033',60,97,10,16)
  rect('#fff6b8',63,100,4,13)
  rect('#312023',59,95,12,3)
  glow(65,107,46,'#ff912a88')
  canvas.width=240
  canvas.height=170
  canvas.getContext('2d').drawImage(p.canvas,0,0)
}

export function setupView() {
  const $ = id => document.getElementById(id)
  const world = $('world'), canvas = $('scene'), view = $('view')
  let zoom=1, x=0, y=0, drag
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
  entrance($('entry').querySelector('canvas'))
  function changeView(inside) {
    $('entry').hidden=!inside
    world.inert=inside
    $('enter').innerHTML=glyph(inside?'exit':'door')
    $('enter').title=inside?'Zurück zum Steg':'Turm betreten'
    $('enter').setAttribute('aria-label',$('enter').title)
    for(const id of ['plus','minus','zoom']) $(id).hidden=inside
  }
  $('door').onclick=$('enter').onclick=$('exit').onclick=()=>{
    changeView($('entry').hidden)
    $($('entry').hidden?'enter':'exit').focus({preventScroll:true})
  }
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !$('entry').hidden && $('cards').hidden && !document.querySelector('dialog[open]')) $('exit').click()
  },true)
  changeView(false)
  apply()
  return ({x,y},{w,h})=>{
    $('door').style.left=(x+door.x)/w*100+'%'
    $('door').style.top=(y+door.y)/h*100+'%'
    $('door').style.width=21/w*100+'%'
    $('door').style.height=29/h*100+'%'
  }
}
