import { lightOn } from '../game/lights.js'
import { knot } from './ground.js'
import { clearBehind, detailSurface, quarterGrid, random } from './pixels.js'
import { drift4 } from './winter.js'
import { rivet } from './architecture.js'
import { lantern4 } from './pathLanterns.js'
import { hasPierRope } from './anchors.js'

const ink='#0b1321',rust='#77432e',oak='#a56438',brass='#e5a152'
const pale='#ffdc91',iron='#353442'

// The outer face of the drum stays visible when the glasshouse is complete.
function ropeDrum(p) {
  const {rect,oval,line}=p
  oval(ink,-146,11,3.75,6.25)
  oval('#42716b',-146,11,3,5.75)
  for(let i=0;i<9;i++) {
    const x=-147-1.25*i
    oval(ink,x,11,2.25,5.25)
    oval('#915036',x,11,2,4.75)
    oval('#ca8546',x-.25,10,1.75,3.5)
    line(pale,x-1,7,x,6.5,.5)
    for(let j=0;j<3;j++) line('#733d2c',x+1,9+j*2,x+2,9.5+j*2,.25)
  }
  const x=-158
  oval(ink,x,11,4,6.25)
  oval('#98603a',x,11,3.5,5.75)
  oval(pale,x-.5,10.75,3,5.25)
  oval(ink,x,11,3,5)
  oval('#385b5c',x,11,2.5,4.5)
  for(const d of [-1,1]) {
    line(ink,x-.5,10.5,x+d*2-.5,10.5+2.5*d,1)
    rivet(p,x,11+d*3.5)
  }
  oval(ink,x,11,1.75,2)
  oval(brass,x,11,1.25,1.5)
  line(ink,x-.75,10.25,x-4.25,13.75,1.5)
  line('#95aea4',x-.5,10.5,x-4,14,.5)
  rivet(p,x,11)
  rect(ink,x-6,13.25,3.5,2)
  rect('#c57439',x-5.5,13.75,2.5,1)
  rect(pale,x-5.5,13.75,2,.25)
}

function craneHook(p) {
  const {rect,line,oval}=p
  // Twisted line and a spliced eye above the forged open hook.
  rect(ink,-176.75,-2,1.5,16)
  rect('#b8773e',-176.25,-2,.75,16)
  for(let i=0;i<12;i++) line(pale,-176.25,i*1.25-1,-175.75,i*1.25-.75,.25)
  for(const y of [11.25,12.25]) {
    rect(ink,-177,y,2.25,1)
    rect(brass,-176.75,y+.25,1.75,.5)
  }
  oval(ink,-176,14,1.75,2)
  oval(brass,-176,14,1.25,1.5)
  oval(iron,-176,14,.75,1)
  const curve=[[-176,14.25],[-176,17.5],[-174.5,19],[-173,19],[-171.75,17.75],[-171.75,16]]
  for(const [color,w] of [[ink,2],[iron,1],['#a8b7ae',.5]]) {
    const a=w/2+(w===.5?.25:0)
    for(let i=1;i<curve.length;i++) {
      const [x,y]=curve[i-1],[u,v]=curve[i]
      line(color,x-a,y-a,u-a,v-a,w)
    }
  }
  rect(pale,-172,15.25,.5,.75)
}

// Timber jib, iron shoes and a brass sheave at the edge of the terrace.
export function winch4(p) {
  const {rect,line,oval}=p
  for(const x of [-161,-147]) {
    rect(ink,x,0,4,22)
    rect(rust,x+.5,.5,2.75,20)
    rect('#da8849',x+.5,1,.75,19)
    for(const y of [1,17.5,20]) {
      rect(ink,x-.75,y,5.5,2)
      rect('#386161',x-.25,y+.25,4.5,1.25)
      rect('#90ae95',x-.25,y+.25,4,.25)
      rivet(p,x+2,y+1)
    }
  }
  for(const [x,y] of [[-159,12],[-145,4]]) {
    line(ink,-174.5,-3.5,x-1.75,y-1.75,3.5)
    line('#683127',-174,-3,x-1.25,y-1.25,2.5)
    line('#b46233',-174,-3,x-1.25,y-1.25,1.5)
    line('#ffba64',-174,-3,x-1.25,y-1.25,.5)
  }
  for(const [x,y] of [[-166,-.5],[-159,1],[-145,4]]) {
    rect(ink,x-1.25,y-2,2.5,4.25)
    rect('#3e6561',x-1,y-1.75,2,3.5)
    rect('#8ab4a1',x-.75,y-1.75,.5,3.25)
    rivet(p,x,y)
  }
  // Lead the rope over a fairlead on the upright and down to the drum.
  line(ink,-173,-5.75,-158.5,-3.25,1.25)
  line(pale,-173,-5.5,-158.5,-3,.5)
  line(ink,-158.5,-3,-155,7,1.25)
  line('#d99956',-158.25,-2.75,-154.75,7,.5)
  oval(ink,-159,-1.75,1.75)
  oval('#ac662e',-159,-1.75,1.25)
  rivet(p,-159,-1.75)
  craneHook(p)
  oval(ink,-173,-2,3.75)
  oval(brass,-173,-2,3.25)
  oval(pale,-173.25,-2.5,2.75)
  oval(ink,-173,-2,2.5)
  for(const d of [-1,1]) {
    line('#b66c36',-175,-2+d*1.75,-171.5,-2-d*1.75,.75)
    rect(brass,-173.25,-2+2*d,.75,.75)
  }
  oval(ink,-173,-2,1.5)
  oval('#55877b',-173,-2,1.25)
  rivet(p,-173,-2)
  ropeDrum(p)
  drift4(p.snow?.fine,-172,-5.25,12,.75,2.5/14.5)
}

function endLamp(p,x,y,lit) {
  // A short socket seats the lantern on the rope-bound mooring post.
  p.rect(ink,x-3.25,y+4.5,6.5,2)
  p.rect(iron,x-2.75,y+5,5.5,1.25)
  p.rect(brass,x-2.5,y+5.75,4.75,.25)
  lantern4(p,x,y,false,lit)
}

function mooring(p,x,y,bottom,hasLamp) {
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
  if(!hasLamp) drift4(p.snow,x-.5,y-.5,6)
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
  const {rect,line,poly}=p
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
    line('#683026ab',x+.25,y-.25,x+4.25,81,.5)
    line('#fed389b5',x+.75,y-.25,x+4.75,81,.25)
    line('#efb26180',x+2.75,y-.25,x+4.75,84,.25)
    rect('#351d28',x+5.25,81.75,.75,.5)
    rect('#efbf79',x+5.5,81.75,.5,.25)
    rect('#33202b',x+2,y-1,.5,.5)
    rect('#ffdb91',x+2.25,y-.75,.5)
    if(!rand(0,4)) knot(p,x+5,83.5,1.125)
    p.frost?.line('#acd7e2',x+2,y-1,x+5,82,.5)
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
  for(let x=end;x<-34;x+=28) mooring(p,x,73,101,x+3===layout.endLamp)
}

function pierGear(p,{lampPost:x,coilX,fixtureLights}) {
  const {rect,line,oval}=p
  rect(ink,x,40,4,45)
  rect('#80482c',x+.5,41,2.75,43)
  rect('#cc8041',x+.5,41,.75,42)
  line(ink,x-10,41,x+.5,51,2.5)
  line('#925431',x-9.5,41,x+.5,51,1.5)
  line('#edab61',x-9.5,41,x+.5,51,.5)
  rect(ink,x-15,39,20,3.5)
  rect('#944c2d',x-14.5,39.5,18.75,1.5)
  rect('#e59b52',x-14,39.5,18,.5)
  rect('#613126',x-8,40.5,5,.25)
  // Iron strap around the beam, just above the brass eye.
  rect(ink,x-14.5,39,3,3.5)
  rect(iron,x-14,39.25,2,2.75)
  rect('#97a99d',x-14,39.25,.5,2.5)
  rivet(p,x-13,40.75)
  rivet(p,x-9,40.5)
  for(const h of [41,50,78,81]) {
    rect(ink,x-.25,h,4.5,1.75)
    rect('#a89b77',x+.25,h,2.75,.5)
    rivet(p,x+2,h+.75)
  }
  drift4(p.snow,x-15,39,20,2)
  lantern4(p,x-13,54,true,lightOn(fixtureLights,'dock'))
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
  const mask=detailSurface(layout.lampPost-20,38,-layout.lampPost,50,scale)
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
  p.moorings.paint(p,pier && ((q,x,y)=>endLamp(q,x,y,lightOn(layout.fixtureLights,'end'))))
}
