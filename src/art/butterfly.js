import { strata } from './ground.js'
import { seedHead } from './foliage.js'
import { surface } from './pixels.js'

const {round,sin,PI}=Math
const ink='#241c2c'

// Slightly fuller tips keep the one-pixel rims of the eyespots intact
// when the wing is reduced to 60% and turned towards the viewer.
function butterflySurface(w,h) {
  const p=surface(w,h)
  function oval(col,x,y,rx,ry=rx) {
    for(let i=-ry;i<=ry;i++) {
      const width=Math.floor(rx*Math.sqrt(1-(i/(ry+.35))**2))
      p.rect(col,x-width,y+i,2*width+1)
    }
  }
  return {...p,oval}
}

// Brimstone, small tortoiseshell, common blue, white, peacock, purple emperor.
function paintWing(kind,hind,glint) {
  const {canvas,rect:pixel,line:stroke,poly:shape,oval:spot}=butterflySurface(26,40)
  const black='#251d31',cream='#fff4c9',teal='#79ddf6'
  const cool=glint?'#9076eb':'#6653c3',lit=glint?'#aec4ff':'#8c8cf6'
  if(hind) {
    if(kind===0) {
      shape('#434328',1,17,14,16,19,20,19,25,15,32,14,36,9,34,4,34,1,29)
      shape('#b0b938',2,19,14,17,18,21,17,25,13,33,6,32,2,28)
      shape('#eced53',3,20,14,18,17,22,15,27,12,31,6,31,3,28)
      stroke('#c3c83c',3,21,12,30); stroke('#fff487',5,26,10,31)
      spot('#da8226',10,25,1); pixel(cream,10,24)
    } else{
      shape(black,1,17,13,14,18,17,20,22,19,26,17,28,17,31,13,32,11,35,6,35,2,31,1,26)
      if(kind===1) {
        shape('#8f3726',2,19,13,17,18,20,16,26,13,29,6,32,3,27)
        shape('#fa7a1d',3,20,12,18,17,21,15,25,10,29,6,28)
        shape('#5f2825',2,20,9,24,10,28,5,29,2,26)
        stroke('#fea733',10,27,15,23)
        for(const [x,y] of [[7,32],[12,30],[16,27],[18,23]]) {spot('#473388',x,y,1); pixel('#83ddfa',x,y-1,2,1)}
      } else if(kind===2) {
        shape('#ddebdc',2,18,14,17,18,21,17,26,11,32,6,33,3,29)
        shape('#224575',2,19,14,18,17,21,16,26,11,31,6,31,3,28)
        shape('#4386ed',3,20,14,19,16,22,14,26,9,29,5,28)
        stroke('#6bdfff',3,21,11,27,2)
        for(const [x,y] of [[7,30],[11,29],[14,26],[16,23]])pixel('#ffbb50',x,y,2,1)
      } else if(kind===3) {
        shape('#aaa99b',2,19,16,17,19,21,17,27,10,33,5,32,2,28)
        shape('#fff2c7',2,19,15,18,17,22,15,27,10,31,5,30,3,28)
        stroke('#e6d9a8',3,20,12,28); stroke('#fffcea',5,21,8,28,2)
        spot('#434248',14,23,1)
      } else if(kind===4) {
        shape('#702638',2,18,16,16,19,21,16,28,10,33,5,32,2,28)
        shape('#bd3832',2,19,14,18,16,24,10,32,5,30,2,27)
        spot('#ef803d',11,25,6,5); spot(black,11,25,5,5)
        spot('#5045a0',11,26,4,3); spot('#3dacf2',11,27,3,1)
        spot('#12192c',10,24,2); pixel(cream,12,24,2,2); pixel('#abf7ff',10,28,2)
        stroke('#fe9953',4,28,6,31)
      } else{
        shape('#453276',2,18,15,17,18,21,16,27,10,32,6,32,2,28)
        shape(cool,2,20,14,19,16,23,10,29,6,28)
        shape(cream,3,27,8,23,14,21,17,20,17,23,9,26,4,29)
        spot('#ff982d',13,27,2); spot(black,13,27,1); pixel(teal,13,27)
        stroke(lit,5,31,9,32)
      }
    }
  } else if(kind===0) {
    shape('#494125',1,17,5,10,11,5,19,3,23,0,22,9,23,14,19,20,12,22,2,20)
    shape('#dcc028',2,17,6,10,12,6,21,3,20,10,21,14,17,19,10,20,2,19)
    shape('#ffec45',3,16,9,9,20,4,19,11,20,14,15,18,5,19)
    shape('#fffa9a',4,15,10,8,19,5,10,11)
    stroke('#ecc42d',3,18,17,11); stroke('#ecc42d',4,18,18,16)
    spot('#d7781b',13,13,1); pixel('#fff8a5',14,12)
    stroke('#fffca7',8,8,14,5)
  } else{
    const rounded=kind===2||kind===3
    if(rounded)shape(black,1,19,3,12,8,6,14,3,19,3,22,5,23,10,22,16,19,20,12,22,2,20)
    else shape(black,1,19,4,12,10,6,17,2,23,2,24,5,23,10,24,13,21,16,21,18,16,21,11,22,2,20)
    if(kind===1) {
      shape('#ae3e24',2,18,6,11,16,5,21,8,20,15,16,19,3,20)
      shape('#ff8c26',3,18,7,10,16,6,19,10,18,14,15,18,4,19)
      shape('#ffcd48',5,13,10,7,19,4,18,10,15,8,9,13)
      shape(black,7,9,9,7,12,10,10,12)
      shape(black,12,5,15,4,17,8,14,9)
      shape(black,17,3,22,3,23,10,19,12,16,7)
      pixel(cream,18,5,3,2); pixel(cream,20,8,2,1)
      spot(black,9,16,1); spot(black,14,14,1); spot(black,18,16,2)
      stroke('#ffcb47',4,17,7,14)
      for(const [x,y] of [[20,14],[18,18],[14,20]])pixel('#66baff',x,y,2,1)
    } else if(kind===2) {
      shape('#e1f4ef',2,17,6,10,14,4,19,4,21,6,21,15,17,19,12,21,2,19)
      shape('#1d4377',2,18,7,9,15,5,19,5,21,8,19,16,16,19,5,20)
      shape('#337bea',3,18,8,9,16,6,19,8,18,15,14,18,4,19)
      shape('#5cc6fc',3,18,9,9,17,7,10,12,17,10,7,17,15,15,12,18)
      stroke('#acdffb',5,14,12,8); stroke('#acfbff',6,16,13,12)
      spot('#22395d',14,12,1); pixel(teal,17,15,2)
    } else if(kind===3) {
      shape('#cfcebc',2,18,5,12,11,6,18,4,21,7,21,16,18,19,11,21,2,19)
      shape('#fffaf0',3,17,6,12,11,7,18,5,20,15,17,18,5,19)
      shape('#363747',14,4,20,4,22,7,22,14,19,17,19,12,17,12,17,9,14,8)
      stroke('#74707a',17,5,21,9); pixel(cream,19,7,2)
      stroke('#e7dec2',3,18,16,10); spot('#302d39',13,13,2,1); spot('#504445',16,17,1)
    } else if(kind===4) {
      shape('#972b32',2,18,7,10,15,5,21,6,22,13,16,19,3,20)
      shape('#e54926',3,17,7,11,12,7,18,8,19,15,14,18,4,19)
      shape('#ff8d2f',5,13,9,8,14,5,11,10)
      stroke('#9d2820',3,18,13,14); stroke('#ff7042',4,18,12,16)
      spot('#ffc046',16,10,6,5); spot(black,16,10,5,4)
      spot('#895fbb',17,11,3,3); spot('#5ac4ff',18,12,2,1)
      spot('#151529',15,9,2); pixel(cream,17,8,2,2); pixel(cream,14,11,2)
      stroke('#ffcd78',10,7,12,5); pixel(cream,20,4,2); pixel('#ff9665',20,16,1,2)
    } else{
      shape('#382c6b',2,18,6,11,16,5,21,8,21,15,17,18,11,21,2,19)
      shape(cool,3,17,9,9,14,7,19,14,14,18,4,19)
      shape(lit,3,17,11,10,8,14,16,12,10,17)
      shape(cream,9,7,11,6,13,12,17,14,21,15,19,17,15,16,11,14)
      spot(black,8,13,1)
      pixel(cream,15,6,3,2); pixel(cream,19,8,2,2); pixel(cream,21,11,1,2)
      stroke('#c697ed',8,18,13,18); pixel(teal,16,19,2)
    }
  }
  // Keep the veins on the painted wing so they foreshorten with the wingbeat.
  const vein=['#9f932c','#7f3833','#264592','#ae9a7a','#83242b','#433181'][kind]
  if(hind) {
    stroke(vein,3,20,7,24)
    stroke(vein,7,24,8,29)
    stroke(vein,4,20,13,22)
    stroke(cream,4,22,6,24)
  } else {
    stroke(vein,3,18,8,13)
    stroke(vein,8,13,10,9)
    stroke(vein,8,13,12,12)
    stroke(cream,5,17,8,15)
  }
  return canvas
}

const bodies=[]
function thorax(bend,feet) {
  const index=(bend+1)*3+feet
  if(bodies[index]) return bodies[index]
  const {canvas,ctx,rect:dot,line,oval}=butterflySurface(16,32)
  ctx.translate(8,16)
  for(const s of [-1,1]) {
    line(ink,s,-5,5*s+bend,-13)
    dot(ink,5*s-1+bend,-14,2,2)
    dot('#ffc980',5*s-1+bend,-14,2)
    dot('#ffedac',5*s-1+bend,-14)
    dot('#926449',3*s+bend,-10)
    if(feet)line(ink,s,2,s*5,6+feet)
  }
  oval(ink,0,5,2,7)
  line('#976043',0,3,0,10)
  dot('#e5a84e',-1,5,3);dot('#e5a84e',-1,8,2)
  oval('#241925',0,-2,2,5)
  oval('#604339',0,-2,1,3)
  dot('#c38b50',-1,-4,1,3)
  dot('#f2bf75',-1,-5,2)
  dot('#c88748',0,1,2)
  dot('#754634',-1,6,3)
  oval(ink,0,-7,2,2)
  dot('#fff3c9',-1,-8)
  dot('#c89452',1,-7)
  bodies[index]=canvas
  return canvas
}

const wings=[]
export function drawButterfly(p,pose) {
  const {kind:k,x,y,t,open,angle,turn,rest,alpha=1,size}=pose
  const {ctx}=p
  if(!p.fine) return smallButterfly(p,pose)
  const sheets=wings[k]??=[false,true].map(hind=>{
    const base=paintWing(k,hind,false)
    return k===5?[base,paintWing(k,hind,true)]:[base]
  })
  const fold=1-open
  const body=thorax(round(1.3*sin(3.2*t+k)),rest>.3?round(rest*2):0)
  const flash=k===5?(.5+.5*sin(t*2.7+fold*3)):0
  ctx.save()
  ctx.translate(round(x*4)/4,round(y*4)/4)
  ctx.rotate(angle)
  ctx.scale(size/4,size/4)
  ctx.globalAlpha*=alpha
  const side=turn<0?-1:1
  const bank=turn*(.18+.87*fold)
  const span=.065+.935*sin(open*PI/2)
  function wing(sign,hind) {
    const depth=fold*(hind?10:14)
    const w=sign*span-bank*.83
    ctx.save()
    ctx.transform(w,-depth/23,sign*(hind?-.08:.025)*fold,1-.08*fold,0,hind?1:-1)
    const sheet=sheets[hind?1:0]
    ctx.drawImage(sheet[0],0,-19)
    if(flash>.01) {
      ctx.globalAlpha*=flash
      ctx.drawImage(sheet[1],0,-19)
    }
    ctx.restore()
  }
  wing(side,true);wing(side,false)
  if(fold>.62)ctx.drawImage(body,-8,-16)
  wing(-side,true);wing(-side,false)
  if(fold<=.62)ctx.drawImage(body,-8,-16)
  ctx.restore()
}

// At one pixel per world unit the marks need their own whole pixels.
const colours=[
  ['#ffec45','#eced53','#da8226'], ['#ff8c26','#fa7a1d','#83ddfa'],
  ['#5cc6fc','#337bea','#ffbb50'], ['#fffaf0','#fff2c7','#363747'],
  ['#e54926','#bd3832','#5ac4ff'], ['#6852c6','#453276','#fff4c9'],
]

function smallButterfly({ctx,rect},{kind,x,y,t,turn,open,size,alpha=1}) {
  const [fore,hind,mark]=colours[kind]
  const span=round(5*size*sin(open*PI/2))
  ctx.save()
  ctx.translate(round(x),round(y))
  ctx.globalAlpha*=alpha
  rect(ink,0,-2,1,5)
  for(const side of [-1,1]) {
    if(span<2 && side*turn>0) continue
    const w=span<2?2:span
    const left=side<0?-w:1,top=span<2?-4:-3
    rect(ink,left,top,w,4)
    rect(kind===5 && sin(t*2.7)>0?'#9076eb':fore,left,top+1,w,2)
    rect(hind,side<0?1-w:1,top+4,w-1,2)
    rect(mark,side*(w-1),top+1)
    if(kind===4 || kind===1) rect(mark,side*(w-1),top+4)
    rect(ink,side,-3)
  }
  ctx.restore()
}

export function sunStone({poly,line,fine}) {
  poly('#292939',-14,2,-9,-3,6,-3,12,1,7,3,-12,4)
  poly('#70605a',-12,1,-9,-3,6,-3,10,0)
  line('#d49859',-9,-3,5,-3)
  if(fine) {
    strata(fine,-9,-2.75,5,-2.75,-2,5.25,626)
    fine.line('#a48664',-12,1,6,.25,.25)
    fine.line('#181e32',3,0,1.25,3,.5)
  }
}

export function drawButterflies(p,world,visitors) {
  if(!visitors.length) return
  const {ctx}=p
  ctx.save()
  ctx.translate(world.x,world.y)
  for(const pose of visitors) {
    if(pose.stone) {
      ctx.save()
      ctx.translate(pose.stone.x,pose.stone.y)
      ctx.globalAlpha=pose.alpha
      sunStone(p)
      ctx.restore()
    }
    drawButterfly(p,pose)
    if(pose.grass) {
      const {x,y}=pose.grass
      const brush=p.fine??p
      ctx.save()
      ctx.globalAlpha=pose.alpha
      for(let i=0;i<15;i++) {
        const a=x-7.75+1.25*i,b=y+6.5-round(6*sin(i*.36))/4
        const drift=sin(pose.t*3+i*.55)
        brush.line('#304236',a,b,a-1+drift,b-3.5-i%5*.5,p.fine?.75:1)
        brush.line('#8a9952',a,b,a-1+drift,b-3.75-i%5*.5)
        brush.line('#667744',a,b-.75,a+1.75+drift,b-2.75-i%4*.5,p.fine?.5:1)
        if(p.fine) {
          brush.line('#aec269',a+1,b-2,a+1.75+drift,b-3-i%4*.5,.25)
          if(i%5===1) seedHead(brush,a-1+drift,b-3.75-i%5*.5,drift-.25,'#83733f','#dfc674')
        }
      }
      ctx.restore()
    }
  }
  ctx.restore()
}
