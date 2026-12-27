import { clearBehind, detailSurface, quarterGrid, random } from './pixels.js'
import { drift4 } from './winter.js'
import { hasPierRope } from './anchors.js'

const ink='#0b1321',rust='#77432e',oak='#a56438',brass='#e5a152'
const pale='#ffdc91',iron='#353442'

// Behind the greenhouse, at the end of the upper terrace.
export function winch4({rect,line,oval}) {
  for(const x of [-161,-147]) {
    rect(ink,x,3,4,19)
    rect(rust,x+.5,4,2.75,17)
    rect('#d48644',x+.5,5,.5,14)
    rect(ink,x-.75,17,5.5,2)
    rect('#97826b',x,17.25,3,.5)
  }
  for(const [x,y] of [[-144,5],[-158,14]]) {
    line(ink,-174,-2,x,y,3)
    line('#844b2a',-173.5,-1.5,x,y,1.75)
    line('#cd8b52',-173.5,-1.5,x,y,.5)
  }
  line(ink,-173,-1,-173,15,.75)
  line('#997454',-172.5,0,-172.5,14)
  for(const [x,y] of [[-173,-.75],[-173,16]]) {
    oval(ink,x,y,1.75,2)
    oval('#be8550',x,y,1)
    oval(iron,x,y,.5)
  }
  line(ink,-173,17,-172,20,.75)
  line(ink,-172,20,-170,18,.75)
  for(let x=-154;x<=-145;x+=1.25) {
    oval(ink,x,11,3.75,6.25)
    oval('#b0814c',x,11,3.5,5.5)
    oval('#5c382c',x+.5,11,3,5)
    rect(pale,x-1,5.5,1,.75)
  }
  oval(ink,-143,11,3.75,6)
  oval(iron,-143,11,3,5)
  oval('#ba8451',-143,11,1.5,2)
  rect(ink,-143.5,10,1,1.75)
}

function lantern(p,x,y) {
  const {rect,poly,oval,line,glow}=p
  glow(x,y,21,'#ff912a5c')
  oval(ink,x,y-7,1.5,2)
  oval('#7b512f',x,y-7,.75,1.25)
  rect(ink,x-1,y-6,2,2)
  poly(ink,x-5,y-3.5,x,y-6.75,x+5,y-3.5,x+4,y-2.5,x-4,y-2.5)
  line(brass,x-4,y-3.75,x,y-6.5,.5)
  rect(ink,x-3.75,y-3.5,7.75,8)
  rect('#fa8825',x-3,y-3,6.25,6.5)
  rect('#ffdc71',x-2.75,y-2.75,5.75,6)
  rect('#fff8c6',x-1.5,y-2.5,3.25,5.75)
  for(const s of [-1,1]) {
    rect('#512519',x+s*1.75,y-3,.5,6.5)
    rect('#fee297',x+s*2.5,y-2.5,.25,3)
  }
  rect('#eea349',x-4,y-3.75,8,.5)
  rect(ink,x-4,y+3.5,8,1.25)
  rect('#c47a35',x-3.75,y+3.5,6,.5)
  rect(ink,x-2.25,y+4.5,4.5,1.5)
  rect(brass,x-2,y+5,2.25,.25)
  glow(x,y,8,'#ffb32850')
  drift4(p.snow,x-2,y-5.75,4,1)
}

export function pathLamp4(p,x,y) {
  const {rect,oval}=p
  oval('#131624b3',x,y,3.75,.75)
  rect(ink,x-1.5,y-19,3.25,20)
  rect(rust,x-1,y-18,1.75,18)
  rect(brass,x-1,y-18,.5,17)
  for(const h of [-17,-5,-2]) {
    rect(ink,x-2,y+h,4,1.5)
    rect('#a87c55',x-1.75,y+h,2.5,.5)
  }
  lantern(p,x,y-23)
}

function mooring(p,x,y,bottom) {
  const {rect,line,oval}=p
  const rand=random(889+x)
  rect(ink,x,y,5.5,bottom-y)
  rect('#533329',x+.5,y,4.25,bottom-y-.25)
  rect(oak,x+.5,y,2,bottom-y-.75)
  rect('#c1834c',x+.5,y,.5,bottom-y-1)
  for(let i=0;i<11;i++) {
    const u=x+rand(2,17)/4,v=y+rand(0,Math.floor(bottom-y-4))
    line(rand()?'#291d24aa':'#df975884',u,v,u+rand(-1,1)/4,v+3)
  }
  rect('#081729a8',x,bottom-5,5.5,5)
  for(const dy of [2,3.25,4.5]) {
    rect(ink,x-.5,y+dy,6.5,1.5)
    line('#a86a38',x-.25,y+dy,x+5.25,y+dy+.5,.75)
    for(let i=0;i<4;i++) line('#edbd73',x+i*1.25,y+dy+.25,x+.5+i*1.25,y+dy+.75)
  }
  oval(ink,x+2.5,y,3,1.25)
  oval('#ca8e51',x+2.5,y,2.25,.75)
  oval('#6e432d',x+2.5,y,1.25,.5)
  rect('#ffca7e',x+.5,y-.5,2.5)
  drift4(p.snow,x-.5,y-.5,6)
}

function rope({rect},x,y,span,sag) {
  for(let i=0;i<=span*4;i++) {
    const a=x+i/4,t=i/(span*4)
    const b=y+4*sag*t*(1-t)
    rect(ink,a,b-1,.25,2.25)
    rect(i%6<3?'#946139':'#c38347',a,b-.5,.25,1.25)
    rect(i%6<4?'#f4c77c':'#bc8345',a,b-.5,.25,.5)
    if(i%6===0) rect('#512f29',a,b,.25,.75)
  }
}

function barrel(p,x,y) {
  const {oval,rect,line}=p
  oval('#090f1a9e',x+1,y,8,1.5)
  for(let i=0;i<14*4;i++) {
    const t=i/56,r=5.5+Math.sin(t*Math.PI)*1.25,b=y-14+i/4
    rect(ink,x-r-.5,b,r*2+1)
    for(let j=0;j<7;j++) {
      const w=2*r/7,a=x-r+j*w
      rect(['#603421','#a55f32','#c68342','#9b572f','#824328','#633425','#40232a'][j],a,b,w-.25)
      rect('#f6b96770',a,b)
    }
    if(i%13===0) rect('#39212999',x-2,b,.5,1.75)
  }
  for(const h of [-12,-8,-3]) {
    const a=x-(h===-8?7:6.5)
    rect(ink,a,y+h,(x-a)*2,2)
    rect(iron,a+.25,y+h+.25,(x-a)*2-.5,1)
    rect('#c19b71',a+.5,y+h+.25,7.5,.5)
    for(const i of [2,6,10]) rect('#f8c074',a+i,y+h+.5,.5,.5)
  }
  oval(ink,x,y-14,6,1.75)
  oval('#be8756',x,y-14,5.5,1.25)
  oval('#45292b',x,y-14,4.5,.75)
  line('#77402c',x-3,y-14,x+3,y-14,.5)
  oval('#c6854e',x+1.5,y-14,.75,.5)
  drift4(p.snow,x-5,y-15,10,1)
}

function trap(p,x,y) {
  const {line,poly,oval,rect}=p
  poly(ink,x-1,y,x-1,y-5,x+2,y-10,x+12,y-10,x+16,y-6,x+16,y)
  poly('#59352b',x,y-1,x,y-5,x+2,y-9.5,x+12,y-9.5,x+15,y-5,x+15,y-1)
  for(let i=0;i<13;i+=2) {
    line('#b27239',x+i,y-1,x+i,y-5,.75)
    line('#e1a45d',x+i,y-5,x+2+i*.8,y-9,.75)
    line('#523329',x+i,y-1,x+i+2,y-5)
  }
  for(const h of [1,5,9]) {
    rect(ink,x,y-h,14,.75)
    rect('#cf8f4e',x+.25,y-h,12,.5)
  }
  oval('#bc7641',x+12.75,y-4.25,2.75,4.25)
  oval('#241b23',x+12.75,y-4.25,2,3.5)
  oval('#9c6238',x+12,y-4,1.5,2.5)
  oval(ink,x+12,y-4,1,1.75)
  drift4(p.snow,x+2,y-10,10,1)
}

function planks(p,{end,waterline}) {
  const {rect,line,poly,oval}=p
  const rand=random(176)
  // The moving tide continues these uprights at exactly the same spacing.
  for(let x=end;x<-18;x+=18) {
    rect(ink,x,86,6,waterline-85)
    rect('#58352a',x+.75,88,4,13)
    rect('#a36b40',x+.75,88,.75,11)
    rect('#8d5633',x+2,91,1,6)
    line(ink,x+1,99,x+12,88,2.75)
    line('#624032',x+1.5,99,x+12,88,1.5)
    line('#bb8452',x+2,99,x+12,89,.5)
    rect('#273947',x,waterline-2,6,2)
  }
  rect(ink,end,86,-end-14,7)
  rect('#603625',end+.5,88,-end-15,3.5)
  rect('#ac6939',end+.5,88,-end-15,.75)
  for(let x=end;x<-17;x+=5) {
    const wood=['#b77948','#95603c','#ad7144','#c1895b'][rand(0,3)]
    const y=87+rand(-1,2)/4
    poly(ink,x,y+1,x+4,81,x+9.5,81,x+5,y+1)
    poly(wood,x+.25,y,x+4.25,81,x+9,81,x+4.75,y)
    for(let i=0;i<4;i++) {
      const a=x+rand(4,17)/4
      line(i%2?'#69322c99':'#ffd78b88',a,y-.5,a+rand(4,11)/4,y-3.5)
    }
    line('#f3b568',x+.25,y,x+4.75,y,.5)
    rect('#33202b',x+2,y-1,.5,.5)
    rect('#ffdb91',x+2.25,y-.75,.5)
    if(!rand(0,4)) oval('#6c422c',x+5,83.5,1,.5)
    if(p.frost) line('#acd7e2',x+2,y-1,x+5,82,.5)
  }
  for(let x=end+7;x<-23;x+=18) {
    rect(ink,x,88,3.5,5)
    rect('#51535a',x+.5,88.25,2.5,4)
    for(const y of [89,91]) rect('#eab170',x+1,y,.75,.75)
    rect('#301e23',x+4,90,rand(6,12),.5)
  }
  for(let x=end+4;x<-25;x+=5) drift4(p.snow,x,81,5,1.5)
}

export function moorings4(p,layout) {
  const {end}=layout
  for(let x=end;x<-34;x+=28) if(hasPierRope(layout,x)) rope(p,x+3,77,28,4)
  for(let x=end;x<-34;x+=28) mooring(p,x,73,101)
}

function pierGear(p,{lampPost:x,coilX}) {
  const {rect,line,oval}=p
  rect(ink,x,44,4,41)
  rect('#80482c',x+.5,45,2.75,39)
  rect('#cc8041',x+.5,45,.75,38)
  line(ink,x-10,45,x+.5,55,2.5)
  line('#925431',x-9.5,45,x+.5,55,1.5)
  line('#edab61',x-9.5,45,x+.5,55,.5)
  rect(ink,x-15,43,20,3.5)
  rect('#944c2d',x-14.5,43.5,18.75,1.5)
  rect('#e59b52',x-14,43.5,18,.5)
  rect(ink,x-13.5,45,1.25,5)
  for(const h of [45,54,78,81]) {
    rect(ink,x-.25,h,4.5,1.75)
    rect('#a89b77',x+.25,h,2.75,.5)
    rect(brass,x+1.5,h+.5,.5,.5)
  }
  drift4(p.snow,x-15,43,20,2)
  lantern(p,x-13,54)
  for(const x of [-55,-42]) barrel(p,x,82)
  for(const [x,y] of [[-86,78],[-93,83],[-80,84]]) trap(p,x,y)
  // Spare coils lie against the barrels, well clear of the casting arm.
  for(let i=0;i<3;i++) {
    oval(ink,coilX,84-i*1.25,6,1.5)
    oval('#d29451',coilX,84-i*1.25,5.5,1)
    oval('#3d2523',coilX,84-i*1.25,4,.5)
  }
}

// Reuse the solid shapes for the wall behind the lamp and the wet planks
// beneath the traps. The lamp's halo must remain transparent.
export function paintPierGear(p,layout,scale,paint) {
  // On a short pier stow the coil one span further in when the steps open.
  if(layout.landingSteps && Math.abs(layout.coilX-(layout.end+69))<18)
    layout={...layout,coilX:layout.end+98}
  const mask=detailSurface(layout.lampPost-20,40,-layout.lampPost,48,scale)
  mask.ctx.translate(-mask.x*scale,-mask.y*scale)
  const brush=scale===4?quarterGrid(mask):mask
  paint({...brush,glow:()=>{}},layout)
  p.gear=mask
  if(p.snow) {
    clearBehind(p.snow,mask,scale)
    clearBehind(p.frost,mask,scale)
  }
  paint(p,layout)
}

export function jetty4(p,layout,pier) {
  planks(p,layout)
  paintPierGear(p,layout,4,pierGear)
  p.moorings.paint(p,pier && lantern)
}
