import { pool, windowReach, windowSlant } from './lighting.js'
import { clearsDesk } from './detail4.js'
import { landscapeBuffer } from './pixels.js'

// The window and the hearth are opposing light sources. Even at noon
// a snow squall can leave the back of the room in blue shadow.
export function roomLight({sky,rain,snow,frost,storm,thunderstorm,fog,wet}) {
  const sun=sky.sunAlpha*sky.direct
  const gale=Math.max(storm,thunderstorm)
  const cold=Math.max(snow,frost)
  const shelter=Math.max(rain*0.78,gale,cold,fog*0.65)
  const shade=0.28*(1-sky.daylight)+0.13*(1-sky.direct)+0.1*gale
  const warmth=Math.min(1,0.12+0.46*(1-sun)+0.46*shelter)
  const silver=Math.max(sky.moonlight*sky.direct,sky.daylight*(1-sky.direct)*0.46,fog*0.5,snow*0.65)
  return {shade,warmth,silver,sun,glint:sun*(0.62+0.38*wet)}
}

// Keep the outside sky and the lights used for the watch unobscured.
export function roomShadows(p,l,{shade}) {
  const {w,h,pane}=l
  p.ctx.clearRect(0,0,w,h)
  p.ctx.globalAlpha=shade
  p.rect(p.gradient(0,h,[[0,'#070d26'],[0.63,'#122440'],[1,'#0b1026']]),0,0,w,h)
  p.ctx.clearRect(pane.x,pane.y,pane.width,pane.height)
  p.ctx.globalAlpha=1
}

// The study stove and its copper kettle.
function hearthLight(p,{stove:x,floor:y},time,{fire,moon,sun}) {
  const {ctx,rect,line,glow}=p
  const drift=Math.sin(5*time)+.5*Math.sin(11*time)
  ctx.globalAlpha=fire
  pool(p,x+8,y+12,50,9,'#ff802794')
  for(let i=0;i<5;i++) {
    const a=x-13+i*11
    rect('#ffb3449d',a,y+1,7,.75)
    rect('#f4963b87',a+4,y+12,4,.5)
  }
  glow(x+6,y-48,46,'#ff641852')
  for(const s of [-1,1]) {
    rect('#ffbb55',x+6+s*16.75,y-61+drift,.5,20)
    line('#ff9534',x+6+s*16,y-67,x+6+s*12,y-73,.75)
  }
  // A streak travels across the hammered bands, with a much cooler rim.
  const a=x+6+drift*1.5
  glow(a,y-101,13,'#ff922996')
  rect('#ffe077',a-1,y-106,2,8)
  rect('#fffbc9',a,y-105,.75,6)
  for(const b of [-109,-97,-94,-90]) rect('#fff1aa',a-4,y+b,8,.5)
  ctx.globalAlpha=.75*(moon+sun)
  rect('#c5eaff',x+12,y-104,.5,5)
  line('#effbff',x+14,y-101,x+20,y-103,.5)
}

export function deskLight(p,l,{time},levels,action) {
  const {ctx,rect,line,glow}=p
  const {book,desk:y,lamp:x,chair}=l
  const {lamp,fire}=levels
  hearthLight(p,l,time,levels)
  ctx.globalAlpha=fire
  rect('#ffb65c',chair-22,y+43,19,.75)
  rect('#ffae4891',l.left+10,y+28,1,44)
  if(!lamp) return
  // The pool crosses the gutter, but the lettering stays legible.
  const sway=Math.sin(4*time)+Math.sin(8*time)*.55
  ctx.globalAlpha=lamp
  pool(p,x-7,y+1,46,5,'#ffad42bb')
  glow(book+19+sway*3,y-9,22,'#ffbe503d')
  if(action!=='tea') rect('#ffe5a7',l.tea-6,y-12,3,.75)
  const log=!clearsDesk(action)
  if(log) for(let i=3;i<99;i++) {
    const bend=Math.round(12*Math.sin(i/33))/4
    const edge=book+i/4
    const weight=Math.max(0,1-Math.abs(i-54-sway*8)/39)
    ctx.globalAlpha=lamp*weight
    rect('#fff3bc55',edge,y-bend-15,.25,15)
    rect('#fffdcf',edge,y-bend-15.5,.25,.5)
    rect('#ffe286',edge,y-bend+.5,.25,.5)
    rect('#ffc262',book-i/4,y-bend,.25,.5)
  }
  ctx.globalAlpha=lamp
  // Chimney, reservoir, wick wheel, inkwell and drawer pull.
  for(const s of [-1,1]) {
    rect('#fffed9',x+s*3.25,y-49+sway,.5,5)
    line('#fff0b1',x+s*5.25,y-39+sway,x+s*7.75,y-34+sway,.75)
    rect('#fffbd1',x+s*7,y-33+sway,.75,4)
  }
  for(const b of [-23,-19,-12,-6,-4]) {
    rect('#fff3a2',x-4+sway,y+b,4,.75)
    rect('#fffccf',x-3+sway,y+b-1,1,2)
  }
  rect('#ffdf80',x+12,y-20,1.5,1)
  if(log && action!=='write') {
    rect('#fff1bf',book+36,y-7+sway,.5,4)
    rect('#fff8c0',book+29+sway,y-10,5,.5)
  }
  rect('#ffe09a',book+26+sway,y+14,4,.75)
}

export function bedroomWindowLight(p,{bed:x,floor:y,pane},frame,{sun,moon,flash},fine=false) {
  const {ctx,glow}=p
  // The gaps between panes remain dark as the projection crosses the boards.
  const slant=windowSlant(frame.sky,{sun,moon})
  const span=pane.width/pane.cols
  const reach=90*windowReach(frame.sky)
  const wash=p.gradient(y+21,y+reach,[[0,'#eefaff00'],[.22,moon>sun || flash?'#a1ceff52':'#ffe6ac50'],[1,'#e1efff00']])
  ctx.globalAlpha=Math.min(1,sun+.72*moon+flash)
  if(ctx.globalAlpha) for(let i=0;i<pane.cols;i++) {
    const a=pane.x+i*span+slant*66,b=a+span-4
    const dx=slant*(reach-21)
    p.poly(wash,a,y+21,b,y+21,b+dx+3,y+reach,a+dx-1,y+reach)
    if(fine) {
      p.poly(wash,a+.75,y+21,a+1.5,y+21,a+dx+.75,y+reach,a+dx-.25,y+reach)
      p.poly(wash,b-2,y+21,b-1.5,y+21,b+dx+1.5,y+reach,b+dx+1,y+reach)
    }
  }
  ctx.globalAlpha=.62*moon+.46*sun+.34*flash
  glow(x+6,y-53,frame.sleeping?47:76,moon>sun?'#88cfffac':'#ffefbca9')
}

export function bedroomLight(p,l,frame,levels,pieces) {
  const {ctx,glow,rect}=p
  const {bed:x,floor:y}=l
  const {lamp}=levels
  ctx.globalAlpha=levels.fire*(frame.sleeping?.6:1)
  pool(p,l.stove,y+9,frame.sleeping?23:38,7,'#ff802794')
  glow(l.stove,y-35,frame.sleeping?25:37,'#ff641852')
  rect('#ffe197',l.stove+23,y-37,1.5,1.5)
  rect('#ffb3449d',l.stove-12,y+4,24,.75)
  bedroomWindowLight(p,l,frame,levels,true)
  rect('#fffae5',x+2,y-66,3,.75)
  if(frame.snow) {
    ctx.globalAlpha=frame.snow*(.55+.25*frame.sky.daylight)
    glow(l.chair,y-89,65,'#bfdef859')
  }
  if(!pieces.lamp?.shown || !lamp) return
  const raised=pieces.nightstand?.shown
  const base=y-(raised?30:0)
  ctx.globalAlpha=lamp
  glow(x-24,base-19,frame.sleeping?32:49,'#ff842098')
  glow(x-24,base-19,15,'#ffdf84dc')
  pool(p,x-24,base,frame.sleeping?16:27,4,'#ffbe51b2')
  rect('#fff2ae',x-28,base-4,9,.75)
  const gleam=x-24+Math.sin(frame.time*3)
  rect('#fff9bedb',gleam-5,base-14.5,10,.5)
  rect('#ffe49792',gleam-12,base-.5,20,.25)
  rect('#fff3bc99',gleam-7,base+.5,11,.5)
  rect('#ffce66',x+.75,base-22,.75,19)
  if(raised) {
    for(const b of [10,20]) rect('#ffef98',x-25,base+b,3,.75)
    glow(x+9,y-42,31,'#ffbf5866')
  }
}

function sunlight(p,l,frame,{sun,glint},table) {
  const {ctx,poly,rect}=p
  const {pane,desk,floor}=l
  const {sky,time}=frame
  const span=pane.width/pane.cols
  const slant=sky.shadowX*56
  const reach=windowReach(sky)
  const end=floor+(l.h-floor)*reach
  const x=pane.x+pane.width*sky.sunX
  const edge=x+slant*0.23
  const width=Math.round(Math.min(37,span*0.76))
  ctx.globalAlpha=sun
  const shaft=p.gradient(pane.bottom,end,[[0,'#ffe9ad30'],[1,'#ffe9ad00']])
  poly(shaft,x-width,pane.bottom,x+width,pane.bottom,
    x+width+slant,end,x-width+slant,end)
  if(p.fine) for(const offset of [-.88,-.75,-.72,-.16,.22,.54,.79]) {
    const left=x+offset*width
    poly(shaft,left,pane.bottom,left+.75,pane.bottom,left+slant+1.75,end,left+slant,end)
  }
  p.glow(edge,desk-4,84,'#fff0be52')
  // A thin mullion shadow splits the reflection on the tabletop.
  table.ctx.globalAlpha=glint
  table.poly('#fff1af72',edge-width,desk-16,edge-2,desk-16,edge+slant*0.16,desk+2,edge-width+slant*0.16,desk+2)
  table.poly('#ffedac52',edge+2,desk-16,edge+width/2,desk-16,edge+width/2+slant*0.16,desk+2,edge+3+slant*0.16,desk+2)
  table.rect('#fffac5',edge-width+slant*0.16,desk,width)
  table.rect('#ffec9985',edge-width+slant*0.16,desk+3,width,2)
  for(let i=0;i<9;i++) {
    const t=(time*0.08+i*0.37)%1
    ctx.globalAlpha=glint*Math.sin(t*Math.PI)
    const a=edge+(i%5-2)*5+3*Math.sin(time+i),b=desk-3-t*23
    if(p.fine) {
      rect('#fff9da',a,b,.5,.5)
      rect('#ffe2909c',a+.25,b+.5,.25,.5)
    } else rect('#fff9da',a,b)
  }
  ctx.globalAlpha=sun
  const boards=p.gradient(floor,end,[[0,'#ffedb943'],[1,'#ffedb906']])
  for(let i=0;i<pane.cols;i++) {
    const a=pane.x+i*span+slant, b=a+span-4
    poly(boards,a,floor+1,b,floor+1,b+slant*reach/3,end,a+slant*reach/3,end)
  }
}

export function reflectedLight(p,l,frame,levels,back) {
  const {ctx,rect,poly,glow}=p
  const {pane,desk,floor,stove,lamp,chair,book,left}=l
  const {x,bottom,width}=pane
  const {silver,warmth,sun}=levels
  const {flash,time}=frame
  // Only surface reflections stop at the spindles and blanket. Leave
  // the diffuse light and floating dust in the room's lighting layer.
  const tableWidth=l.right-left
  const table=p.table=landscapeBuffer(p.table,tableWidth,23,p.fine)
  table.ctx.save()
  table.ctx.translate(-left,16-desk)
  // Sky reflected from the sill, the brass edge of the scope and the paper.
  ctx.globalAlpha=silver
  rect('#b3ddff99',x,bottom,width)
  rect('#e1faff',l.scope-16,bottom-6,32)
  poly('#78b8f22b',x,bottom,x+width,bottom,x+width+27,desk+5,x-8,desk+5)
  if(p.fine && silver) {
    const span=width/pane.cols
    for(let i=0;i<pane.cols;i++) {
      const a=x+i*span+1
      rect('#f1ffffb3',a,bottom-.5,span-4,.5)
      rect('#86c9ee83',a+2,bottom+1,span-8,.25)
      poly('#bbdeff1e',a,bottom,a+span-4,bottom,a+span+13,desk+5,a+12,desk+5)
    }
  }
  glow(book,desk-9,69,'#99cbff4c')
  if(sun) sunlight(p,l,frame,levels,table)

  // Pool the firelight low around the chair, and the lamplight higher
  // over the log and the map. The two flames flicker independently.
  ctx.globalAlpha=warmth*(0.91+0.05*Math.sin(5*time)+0.04*Math.sin(11*time))
  glow(stove+14,floor-37,109,'#ff70143e')
  glow(left,desk+48,68,'#ff8b213d')
  rect('#ffb459bc',left+10,desk+28,2,43)
  rect('#ffcb75aa',chair-22,desk+43,17)
  rect('#ffdd8e94',stove-13,floor-90,44)
  ctx.globalAlpha=frame.wicks.study.brightness*warmth*(0.94+0.06*Math.sin(3*time))
  glow(lamp-18,desk-28,80,'#ff982e40')
  glow(book+16,desk-5,39,'#ffb03d2c')
  table.ctx.globalAlpha=ctx.globalAlpha
  table.rect('#ffe398a8',book+3,desk-2,21)
  table.rect('#ffca69a8',lamp-32,desk,61)
  if(flash) {
    ctx.globalAlpha=flash
    const wash=p.gradient(bottom,l.h,[[0,'#c7e5ff66'],[0.4,'#a3c7ff39'],[1,'#93b7ff12']])
    const span=width/pane.cols
    for(let i=0;i<pane.cols;i++) {
      const a=x+i*span, b=a+span-4
      poly(wash,a,bottom,b,bottom,b+31+i*4,l.h,a+28+i*4,l.h)
      if(p.fine) poly(wash,a+1,bottom,a+2,bottom,a+30+i*4,l.h,a+29+i*4,l.h)
    }
    glow(x+width/2,bottom,125,'#b1ceff84')
    rect('#f1fbff',x,bottom,width,2)
    table.ctx.globalAlpha=flash
    table.rect('#ccefff',left,desk,tableWidth)
  }
  table.ctx.globalAlpha=1
  table.ctx.globalCompositeOperation='destination-out'
  table.ctx.drawImage(back,chair-35,desk-14,62,78)
  table.ctx.restore()
  ctx.globalAlpha=1
  ctx.drawImage(table.canvas,left,desk-16,tableWidth,23)
}
