// The window and the hearth are opposing light sources. Even at noon
// a snow squall can leave the back of the room in blue shadow.
export function roomLight({sky,rain,snow,frost,storm,thunderstorm,fog,wet}) {
  const sun=sky.daylight*sky.direct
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

function sunlight(p,l,frame,{sun,glint}) {
  const {ctx,poly,rect}=p
  const {pane,desk,floor}=l
  const {sky,time}=frame
  const span=pane.width/pane.cols
  const slant=sky.shadowX*56
  const x=pane.x+pane.width*sky.sunX
  const edge=x+slant*0.23
  const width=Math.round(Math.min(37,span*0.76))
  ctx.globalAlpha=sun
  poly('#ffe9ad24',x-width,pane.bottom,x+width,pane.bottom,
    x+width+slant,l.h,x-width+slant,l.h)
  p.glow(edge,desk-4,84,'#fff0be52')
  // A thin mullion shadow splits the reflection on the tabletop.
  ctx.globalAlpha=glint
  poly('#fff1af72',edge-width,desk-16,edge-2,desk-16,edge+slant*0.16,desk+2,edge-width+slant*0.16,desk+2)
  poly('#ffedac52',edge+2,desk-16,edge+width/2,desk-16,edge+width/2+slant*0.16,desk+2,edge+3+slant*0.16,desk+2)
  rect('#fffac5',edge-width+slant*0.16,desk,width)
  rect('#ffec9985',edge-width+slant*0.16,desk+3,width,2)
  for(let i=0;i<9;i++) {
    const t=(time*0.08+i*0.37)%1
    ctx.globalAlpha=glint*Math.sin(t*Math.PI)
    rect('#fff9da',edge+(i%5-2)*5+3*Math.sin(time+i),desk-3-t*23)
  }
  ctx.globalAlpha=sun
  for(let i=0;i<pane.cols;i++) {
    const a=pane.x+i*span+slant, b=a+span-4
    poly('#ffedb937',a,floor+1,b,floor+1,b+slant/3,l.h,a+slant/3,l.h)
  }
}

export function reflectedLight(p,l,frame,levels) {
  const {ctx,rect,poly,glow}=p
  const {pane,desk,floor,stove,lamp,chair,book,left}=l
  const {x,bottom,width}=pane
  const {silver,warmth,sun}=levels
  const {flash,time}=frame
  // Sky reflected from the sill, the brass edge of the scope and the paper.
  ctx.globalAlpha=silver
  rect('#b3ddff99',x,bottom,width)
  rect('#e1faff',l.scope-16,bottom-6,32)
  poly('#78b8f22b',x,bottom,x+width,bottom,x+width+27,desk+5,x-8,desk+5)
  glow(book,desk-9,69,'#99cbff4c')
  if(sun) sunlight(p,l,frame,levels)

  // Pool the firelight low around the chair, and the lamplight higher
  // over the log and the map. The two flames flicker independently.
  ctx.globalAlpha=warmth*(0.91+0.05*Math.sin(5*time)+0.04*Math.sin(11*time))
  glow(stove+14,floor-37,109,'#ff70143e')
  glow(left,desk+48,68,'#ff8b213d')
  rect('#ffb459bc',left+10,desk+28,2,43)
  rect('#ffcb75aa',chair-22,desk+43,17)
  rect('#ffdd8e94',stove-13,floor-90,44)
  ctx.globalAlpha=warmth*(0.94+0.06*Math.sin(3*time))
  glow(lamp-18,desk-28,109,'#ff982e44')
  glow(book+16,desk-5,56,'#ffb03d3a')
  rect('#ffe398a8',book+3,desk-2,21)
  rect('#ffca69a8',lamp-32,desk,61)
  if(flash) {
    ctx.globalAlpha=flash
    const wash=p.gradient(bottom,l.h,[[0,'#c7e5ff66'],[0.4,'#a3c7ff39'],[1,'#93b7ff12']])
    const span=width/pane.cols
    for(let i=0;i<pane.cols;i++) {
      const a=x+i*span, b=a+span-4
      poly(wash,a,bottom,b,bottom,b+31+i*4,l.h,a+28+i*4,l.h)
    }
    glow(x+width/2,bottom,125,'#b1ceff84')
    rect('#f1fbff',x,bottom,width,2)
    rect('#ccefff',left,desk,l.right-left)
  }
  ctx.globalAlpha=1
}
