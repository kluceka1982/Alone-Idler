import { arch, gable, rivet, sprite, stoneCourses, timber, windowArch } from './architecture.js'
import { random } from './pixels.js'

const ink='#101523', oak='#8f482e', brass='#e69e50', flax='#ffdd98'

function logPile({oval,line},count) {
  for(let i=0;i<count;i++) {
    const row=Math.floor(i/4)
    const x=-7.25+4.5*(i%4)+row%2,y=-3.75-row*4
    oval(ink,x,y,2.4,2.25)
    oval('#693725',x,y,2,1.9)
    oval(i%3?'#d68842':'#efab5c',x-.25,y-.25,1.65,1.5)
    oval('#8e4626',x-.25,y-.25,1,.85)
    oval('#e8a95b',x-.25,y-.25,.5)
    line(flax,x-1.25,y-1,x-.5,y-1.5,.5)
    line('#683128',x+.5,y+.5,x+1.5,y+(i%2?1:-.5),.5)
  }
}

function boatDoors(p,snow,lit) {
  const {rect,ctx,line}=p
  rect(ink,-10,-12,12,12)
  for(let x=-9.5;x<1;x+=1.75) {
    rect(x<-5?'#35666b':'#284951',x,-11.5,1.5,11)
    rect('#79a18b',x,-11.5,.25,11)
  }
  rect(ink,-4.75,-12,.75,12)
  for(const d of [-1,1]) {
    const x=-4.5+5*d
    line('#82a193',x,-9,x-4*d,-3,.75)
    for(const y of [-10,-2.5]) {
      rect(ink,Math.min(x,x-4*d),y,4,1.25)
      rivet(p,x-d,y+.5)
    }
    rivet(p,-4.5+d,-6)
  }
  ctx.save()
  ctx.translate(6,5)
  ctx.scale(.62,.56)
  arch(p,0,-23,4.75,1.75,-13)
  windowArch(p,0,snow,lit)
  ctx.restore()
}

function shed(p,key,roof,snow,logs,lit) {
  const {rect,line,oval}=p,rand=random(199)
  const landing=key==='boathouse'
  oval('#13152888',0,.5,14,1.5)
  rect(ink,-12,roof,24,-roof)
  for(let y=roof+1;y<-1;y+=2) {
    rect(landing?'#82412d':'#42232a',-11,y,22,1.75)
    rect(landing?'#d88b51':'#784331',-11,y,22,.5)
    for(let i=0;i<8;i++) rect('#140f2090',rand(-10,8),y+rand(2,5)*.25,rand(1,3),.25)
  }
  for(const d of [-1,1]) {
    const x=d*11.5
    timber(p,x,roof,x,-1,2.5)
    timber(p,x,roof+5,x-4*d,roof+1,1.5)
    rivet(p,x,roof+5)
    if(key==='shelter') stoneCourses(p,x-2,-2,4,1)
    else {
      rect(ink,x-1.75,-3,3.5,3)
      rect('#666471',x-1.25,-2.75,2.5,.5)
      rivet(p,x,-1.5)
    }
  }
  rect('#15142488',-11,roof,22,4)
  timber(p,-11,-.5,11,-.5,1.25)
  if(landing) boatDoors(p,snow,lit)
  if(logs) logPile(p,logs)
  gable(p,roof,snow)
  if(landing) {
    // A round loft light above the double doors.
    oval(ink,0,roof-4,2.75)
    oval(brass,0,roof-4,2.25)
    oval('#344955',0,roof-4,1.75)
    oval(lit?flax:'#486479',0,roof-4,1.25)
    rect(oak,-.25,roof-5.5,.5,3)
    rect(oak,-1.5,roof-4.25,3,.5)
  } else if(key==='nets') {
    // A brass fish on a painted board, above the net's cork line.
    for(const [color,r] of [[ink,4.75],['#45716c',4]]) {
      rect(color,-r,roof-6,2*r,4.5)
      oval(color,0,roof-5,r*.5,2)
    }
    oval(flax,-.75,roof-4,2.25,1.25)
    p.poly(brass,1,roof-4,3.25,roof-5.5,3.25,roof-2.5)
    rect(ink,-2,roof-4.5,.5,.5)
    for(const d of [-1,1]) {
      rect(ink,8*d-.5,roof+1,1,2.5)
      rivet(p,8*d,roof+2)
    }
  } else {
    for(let i=0;i<3;i++) {
      const r=1.5+i
      rect(ink,-r,roof-6+i*1.5,2*r,1.5)
      line(oak,-r+.25,roof-6+i*1.5,r-.5,roof-6+i*1.5,.5)
    }
  }
}

// Keep the moving net and boat off the cached timberwork.
const sheds=Object.fromEntries([['shelter',-17],['nets',-15],['boathouse',-14]].map(([key,roof])=>
  [key,sprite(34,34,17,31,(p,logs,snow,lit)=>shed(p,key,roof,snow,logs,lit))]))

export function coastShed(p,key,x,y,snow,logs=0,lit=true) {
  p.ctx.drawImage(sheds[key](logs,snow,lit),x-17,y-31,34,34)
}
