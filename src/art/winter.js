import { clearBehind, quarterGrid, random, surface } from './pixels.js'
import { chimney, cottageWindows, door, hasPierRope, LAMP_Y } from './anchors.js'

export function winterDepth({snowCover=0,frost=0,sky}) {
  if(!snowCover && !frost) return {cover:0,rime:0}
  const light=0.66+0.34*sky.daylight
  const cover=Math.round(Math.sqrt(snowCover)*light*64)/64
  const rime=Math.round(frost*light*64)/64
  return {cover,rime}
}

// Blend the two opaque pixel colours at the same steps as the cached terrain.
export function snowTint(bare,white,cover) {
  if(!cover) return bare
  if(cover===1) return white
  const a=parseInt(bare.slice(1),16),b=parseInt(white.slice(1),16)
  const channel=shift=>Math.round((a>>shift&255)*(1-cover)+(b>>shift&255)*cover)
  return '#'+((channel(16)<<16)+(channel(8)<<8)+channel(0)).toString(16).padStart(6,'0')
}

// Only when building the winter terrain, trace the solid artwork without
// its glow. Remove older deposits before painting the object's own snow.
export function paintOverSnow(p,scale,x,y,width,height,paint) {
  if(p.snow) {
    const sheet=surface(width*scale,height*scale)
    sheet.ctx.translate(-x*scale,-y*scale)
    const mask=scale===4?quarterGrid(sheet):sheet
    paint({...mask,glow:()=>{}})
    for(const plane of [p.snow,p.frost]) clearBehind(plane,{canvas:mask.canvas,x,y},scale)
  }
  return paint(p)
}

// Short lips of packed snow follow each exposed plane, including slanted
// edges. Keep the shadow blue under the wind-scoured cap.
export function drift4(p,x,y,width,depth=1.5,slope=0) {
  if(!p) return
  const rand=random(641+x*284+y*628)
  for(let i=0;i<width;) {
    const w=Math.min(width-i,rand(3,14)/4,Math.abs(slope)>.5 ? .5 : 4)
    const h=depth*(.6+rand(0,4)*.1)
    const top=y+i*slope-h
    p.rect('#7899b8',x+i,top,w,h+.75)
    p.rect('#c8deed',x+i,top,w,h+.25)
    p.rect('#effbff',x+i,top,w,.5)
    if(w>=1.5) {
      p.rect('#ffffff',x+i+.25,top-.25,w*.6,.25)
      p.rect('#accbe2',x+i+w-.5,top+.5,.5,h*.6)
      p.rect('#577b9ab0',x+i+.25,top+h+.5,w*.65,.25)
    }
    if(!rand(0,4)) p.rect('#aac6db',x+i,top+h,.5,1.25)
    i+=w
  }
}

// Draw on the same local pixel grid as the masonry, wood and grass.
// Only winter needs the extra canvases. Keep the unpainted original for thaw.
export function winterPlane(p,layout,rime) {
  const {width,height,originX,originY}=layout
  function sheet() {
    const layer=surface(width,height)
    layer.ctx.translate(originX,originY)
    return layer
  }
  p.snow=sheet()
  if(rime) p.frost=sheet()
  const bare=surface(width,height)
  let saved=false
  return (cover,frost)=>{
    if(!saved) {
      bare.ctx.drawImage(p.canvas,0,0)
      saved=true
    }
    const {ctx}=p
    ctx.save()
    ctx.resetTransform()
    ctx.clearRect(0,0,width,height)
    ctx.drawImage(bare.canvas,0,0)
    if(p.frost && frost) {
      ctx.globalAlpha=frost
      ctx.drawImage(p.frost.canvas,0,0)
    }
    ctx.globalAlpha=cover
    ctx.drawImage(p.snow.canvas,0,0)
    ctx.restore()
  }
}

// Broken blue undersides and a narrow bright lip on windswept ledges.
export function snowCap(p,x,y,width,depth=2) {
  if(p.fine) return drift4(p.fine,x,y,width,depth)
  const rand=random(641+x*71+y*157)
  for(let i=0;i<width;) {
    const span=Math.min(width-i,rand(2,7))
    const top=y-depth+rand(0,1)
    p.rect('#8da9c5',x+i,top,span,y-top+1)
    p.rect('#d1e4ee',x+i,top,span,Math.max(1,y-top))
    if(rand(0,3)) p.rect('#f4fbff',x+i,top,span)
    i+=span
  }
}

export function lanternSnow(p,x,y) {
  drift4(p,x-4.5,y-4,2.75,.75,-2.25/2.75)
  drift4(p,x+1.75,y-6.25,2.75,.75,2.25/2.75)
}

export function snowyRoof(p,compact,greenhouse) {
  const {ctx,rect,poly,line}=p
  const rand=random(387)
  ctx.save()
  if(compact) ctx.scale(0.78,1)
  poly('#a3bed4',-145,-22,-123,-48,-26,-49,-26,-22)
  poly('#d6e8f1',-142,-24,-123,-48,-44,-49,-66,-30,-112,-24)
  for(let i=0;i<6;i++) {
    const y=-47+i*4
    for(let x=-122-i*3;x<-34;x+=rand(6,13)) {
      rect(rand()?'#eff9ff':'#8ba7c0',x,y+rand(0,2),rand(3,8))
      if(!rand(0,3)) rect('#687e99',x-1,y+3,rand(2,4))
    }
  }
  snowCap(p,-143,-22,114,3)
  snowCap(p,-123,-47,96)
  if(p.fine) {
    for(const [x] of cottageWindows) {
      drift4(p.fine,x-2.5,7.75,16,1.25)
      drift4(p.fine,x-1.75,-12,14,.875)
    }
    const flecks=random(388)
    for(let i=0;i<180;i++) {
      const b=flecks(-177,-102)/4,a=flecks(-121,-34)
      p.fine.line(i%3?'#fbffffb0':'#6e91b094',a,b,a+flecks(2,17)/4,b-.25,.25)
    }
    drift4(p.fine,-143,-22,20,1,-1.2)
  }
  // Snow parts around the two warm chimney bases.
  for(const [x,y] of [[-111,-53],[chimney.x,chimney.y]]) {
    ctx.clearRect(x-5,y,11,18)
    snowCap(p,x-5,y+17,12,1)
    snowCap(p,x-6,y,4,1)
    snowCap(p,x+3,y,4,1)
  }
  if(greenhouse) snowCap(p,-141,-14,27)
  else snowCap(p,-86,9,29)
  ctx.restore()
  line('#a6bdd8',door.x-15,-7,door.x,-18,2)
  // The right eave passes behind the suspended lantern.
  line('#a6bdd8',door.x,-18,door.x+11,-9,2)
  line('#eefaff',door.x-15,-8,door.x,-19)
  line('#dcebf6',door.x,-19,door.x+11,-10)
  if(p.fine) {
    drift4(p.fine,door.x-15,-7,15,1,-.74)
    drift4(p.fine,door.x,-18,11,1,.78)
    lanternSnow(p.fine,9,-2)
  }
}

export function snowyGallery(p) {
  const y=LAMP_Y
  p.poly('#9ebad2',-21,y-14,-15,y-21,-4,y-26,4,y-26,16,y-21,22,y-14)
  p.poly('#e3f2f7',-21,y-14,-15,y-21,-4,y-26,2,y-26,7,y-16)
  p.line('#f9fffc',-19,y-17,-5,y-26)
  snowCap(p,-21,y-13,43)
  snowCap(p,-27,y+6,55)
  snowCap(p,-27,y+15,54,1)
  if(p.fine) {
    for(let i=-16;i<=16;i++) {
      const a=i*1.14,b=y-23+Math.abs(i)*.56
      p.fine.line(i%3?'#fbffffb0':'#658baa80',a,b,a*.85,b+2+Math.cos(i),.25)
    }
    drift4(p.fine,-26,y+5.75,53,1.25)
  }
  if(p.fine) for(const side of [-1,1]) {
    p.fine.line('#8EADC7',side*4,y-25,side*16,y-15,.5)
    p.fine.line('#f9fdff',side*5,y-25,side*17,y-15,.5)
  }
}

export function snowyJetty(p,layout,moorings) {
  const {end}=layout
  const rand=random(410)
  for(let x=end+4;x<-25;x+=5) {
    p.rect('#a4bfd4',x,81,5,rand(1,3))
    p.rect('#e3f2f8',x,81,rand(2,5))
    p.rect('#c1d9e7',x-3,87,rand(1,4))
  }
  for(let x=end;x<-34;x+=28) {
    if(x+3!==layout.endLamp) snowCap(moorings,x-1,73,7)
    if(hasPierRope(layout,x)) for(let j=5;j<28;j++) {
      if(rand(0,4)) moorings.rect('#dfedf7',x+j,76+4*Math.sin(j*Math.PI/28))
    }
  }
}
