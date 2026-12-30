import { gable, rivet, sprite, timber } from './architecture.js'
import { random } from './pixels.js'

const ink='#111724',teal='#44736d',light='#ffe5a0'

// Local coordinates are relative to the foot of the stack. Only the lengths
// of the boards change, so the rope and end grain keep their scale.
function bundle(p,w) {
  const {rect,oval,line}=p,rand=random(398+w)
  oval('#0a101bb0',w/2,0,w/2+2,.75)
  for(const [x,y,oak] of [[-.75,-2,'#a3512c'],[.75,-4,'#833c29'],[-.25,-6,'#b56232']]) {
    const end=x+w-1.75
    rect(ink,x,y,w+1.75,2.5)
    rect(oak,x+.5,y+.5,w+.75,1.5)
    rect('#e59146',x+.5,y+.25,w+.75,.5)
    rect('#ffcf7e',x+.75,y+.25,w*.7)
    for(let i=0;i<w/3;i++) {
      const a=x+rand(4,w*4-15)*.25
      rect(i%2?'#5c2924':'#ed994c',a,y+rand(3,6)*.25,Math.min(end-a,rand(6,23)*.25))
    }
    oval('#522326',end-2.25,y+1.25,1,.25)
    rect('#dc8241',end-2.5,y+1.25,1)
    rect('#49222a',end,y+.5,2.75,1.5)
    rect('#f1aa57',end+.25,y+.5,2.5,1.25)
    rect('#a04c2b',end+.75,y+1,1.25,.5)
    rect(light,end+2,y+.5,.5,.75)
  }
  for(const a of w>19?[3,w-7]:[3]) {
    rect(ink,a,-6.25,2.5,7)
    for(const x of [a+.25,a+1.25]) {
      rect('#b3743f',x,-6,1,6.25)
      for(let i=-6;i<=0;i++) line('#ffdb89',x,i+.25,x+.5,i-.25,.5)
    }
  }
}

function hammer({line,poly,rect}) {
  line(ink,6,-2,10.5,-9,2)
  line('#a5522c',6.5,-1.75,11,-8.75,1.25)
  line('#ffb54d',6.5,-1.75,11,-8.75,.5)
  poly(ink,8,-9.25,9.5,-10.25,11.25,-10,14.5,-8,13,-5.75,10,-8.25,8,-8)
  poly('#74919a',8.5,-9,10,-9.75,11,-9.5,14,-7.75,13,-6.5,10.25,-8.75)
  line('#deefe0',9.5,-9.75,11,-9.5,.5)
  line('#3a495c',11,-8.5,12.75,-7.25,.75)
  line('#b5ced0',13.5,-8,12.5,-6.75,.75)
  rect('#fff6cf',13.5,-8,.5,.5)
}

// The same sizes recur every frame, often in two separate views.
const stacks=new Map()
export function boardStack(p,x,y,w) {
  if(!stacks.has(w)) stacks.set(w,sprite(w+5,9,2,8,q=>bundle(q,w)))
  p.ctx.drawImage(stacks.get(w)(),x-2,y-8,w+5,9)
}

export function upright(p,x,y,h) {
  const top=y-h
  timber(p,x,y,x,top+.75,2)
  p.rect(ink,x-1.75,top+1.25,3.5,2)
  p.rect(teal,x-1.5,top+1.5,3,1.25)
  p.rect('#94b7a4',x-1.5,top+1.5,2,.25)
  rivet(p,x,top+2.25)
  p.rect('#ffd085',x-1,top+.25,2,.5)
}

export function cord(p,x,y,a,b) {
  p.line('#261d29',x-.5,y-.5,a-.5,b-.5,1.25)
  p.line('#bd7841',x-.25,y-.25,a-.25,b-.25,.75)
  p.line(light,x-.25,y-.25,a-.25,b-.25,.5)
  const steps=Math.ceil(Math.hypot(a-x,b-y)/1.5)
  for(let i=1;i<steps;i++) p.rect('#77412c',x+(a-x)*i/steps,y+(b-y)*i/steps,.25,.5)
}

export function survey(p,x,y,r) {
  const {ctx}=p
  ctx.save()
  ctx.translate(x,y)
  for(const a of [-r,r]) {
    upright(p,a,0,11)
    for(let i=0;i<2;i++) p.rect('#f3b35d',a-1.75,-7.75+i,3.5,.5)
    cord(p,a,-7.5,0,-5)
  }
  boardStack(p,-r+2,0,2*r-6)
  ctx.translate(-5,-1)
  hammer(p)
  ctx.restore()
}

// Each upgrade has a separate cache so two simultaneous jobs can coexist.
function upgrade(p,key,stage) {
  const {rect,oval,line,poly}=p
  const top=-6-2*stage
  if(stage>=2) upright(p,1,0,-top)
  if(stage>=3) upright(p,15,0,-top)
  if(stage===4) {
    timber(p,.25,top+1,15.75,top+1,1.75)
    for(const x of [1,15]) rivet(p,x,top+1)
  }
  bundle(p,14)
  if(key==='store') return hammer(p)
  if(key==='pier') {
    for(let i=0;i<3;i++) {
      const y=-3-i*2
      oval(ink,9.5,y,4.5,2.25)
      oval('#d89244',9.5,y,4,1.75)
      oval('#663324',9.5,y,2.75,1)
      line(light,6.5,y-1,10,y-1.5,.5)
      for(let a=7;a<=12;a+=1.5) line('#ffcf75',a,y+1,a+.5,y+.5,.5)
    }
    rect(ink,8,-7,2,6)
    rect(teal,8.5,-7,1,5.5)
    rivet(p,9,-3)
  } else if(key==='garden') {
    // A small steel trowel with a wooden grip.
    timber(p,8,-5,11,-10,1)
    poly(ink,4,-.5,5,-5,7,-7,10,-5,8,-2)
    poly('#88a4a8',4.75,-1.25,5.75,-4.75,7,-6.25,9.25,-5,7.5,-2.5)
    line('#d6ead6',5,-1.75,7.5,-5.5,.5)
    line('#42556a',5.75,-2,8.25,-5,.5)
    rivet(p,10.5,-9)
  } else if(key==='greenhouse') {
    for(const a of [5.75,7.5]) {
      rect(ink,a,-9,6.5,8)
      rect('#326277',a+.5,-8.5,5.5,7)
      rect('#69adae',a+.5,-8.5,5.5,1)
      line('#c5f6df',a+1,-4,a+4.75,-7.75,.5)
      line('#77c3c4',a+2,-3.5,a+5,-6.5,.5)
      rect('#efad55',a+.25,-2,6,.5)
    }
  } else {
    for(const [r,c] of [[4.5,ink],[4,'#eaa44c'],[3.5,'#204357'],[2.75,'#80bfba'],[2,'#386584'],[1,'#ffecac']])
      oval(c,9.5,-5.5,r)
    line('#e1ffff',7,-6,9,-8,.5)
    line('#dbfbef',10,-3,12,-5,.5)
  }
}

const upgrades=new Map()
export function upgradeSite(p,key,x,y,stage) {
  if(!upgrades.has(key)) upgrades.set(key,sprite(19,17,2,16,(q,n)=>upgrade(q,key,n)))
  p.ctx.drawImage(upgrades.get(key)(stage),x-2,y-16,19,17)
}

function frame(p,h,open,stage,snow) {
  const {rect,oval,line}=p,rand=random(639)
  oval('#15121b91',0,0,15,2)
  if(stage===1) return survey(p,0,0,11)
  const roof=-h
  if(stage===2) timber(p,-10,-1,10,roof+1,1.5)
  else {
    rect(ink,-11,roof,22,h)
    for(let b=roof+1;b<-1;b+=2) {
      rect(open?'#572d27':'#874126',-10,b,20,1.75)
      rect(open?'#945037':'#d48245',-10,b,20,.5)
      for(let j=0;j<7;j++) rect(j%2?'#34172399':'#f09a555e',rand(-9,6),b+rand(2,5)/4,rand(1,4))
    }
    if(!open) {
      rect(ink,-8,-12,9,12)
      rect('#392129',-7,-11,7,10)
      timber(p,-8,-12,1,-12,1)
      rect(ink,3,-11,5,6)
      line('#58697b',3.5,-6,7,-10,.5)
      rect('#dd8e4a',2.75,-5.5,5.5,.75)
    }
    if(stage===3) {
      for(const d of [-1,1]) timber(p,0,roof-7,13*d,roof,1.5)
      timber(p,0,roof-7,0,roof,1.25)
      rivet(p,0,roof-6.75)
    }
  }
  for(const d of [-1,1]) {
    const a=11*d
    upright(p,a,0,h)
    timber(p,a,roof+5,7*d,roof+1,1.25)
    rivet(p,a,roof+5)
  }
  timber(p,-12,roof,12,roof,1.75)
  if(stage===4) gable(p,roof,snow)
  if(stage===3) {
    upright(p,14,0,h+3)
    timber(p,5,roof+6,14,roof+6,1.25)
    timber(p,6,roof+6,14,-1,1)
  }
  boardStack(p,-7,0,12)
}

const frames=new Map()
export function shedSite(p,x,y,h,open,stage,snow) {
  const key=h+','+open
  if(!frames.has(key)) frames.set(key,sprite(36,36,18,33,(q,n,cover)=>frame(q,h,open,n,cover)))
  p.ctx.drawImage(frames.get(key)(stage,stage===4?snow:0),x-18,y-33,36,36)
}
