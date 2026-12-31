import { random, weatherSurface } from './pixels.js'
import { drift4 } from './winter.js'

const ink='#101523', dark='#42252a'
const gold='#e59b49', pale='#ffe6a1', teal='#44736d'

// Paint in world units on the same quarter-pixel grid as the coast.
// Each moving part keeps just its current frame, independent of its position.
export function sprite(width,height,x,y,paint) {
  let sheet,last
  return (stage=0,snow=0,lit=true)=>{
    const key=[stage,snow,lit].join()
    if(last!==key) {
      sheet??=weatherSurface(width,height)
      const {ctx}=sheet
      ctx.clearRect(0,0,width,height)
      ctx.save()
      ctx.translate(x,y)
      paint(sheet.fine,stage,snow,lit)
      ctx.restore()
      last=key
    }
    return sheet.canvas
  }
}

export function rivet({oval,rect},x,y) {
  oval(ink,x,y,.75)
  oval('#ba8048',x,y,.5)
  rect(pale,x-.25,y-.5,.5,.5)
}

export function timber(p,x,y,a,b,w) {
  const {ctx,rect,oval}=p
  const length=Math.hypot(a-x,b-y),rand=random(414+x*17+y*39)
  ctx.save()
  ctx.translate(x,y)
  ctx.rotate(Math.atan2(b-y,a-x))
  rect(ink,-.75,-w/2-.75,length+1.5,w+1.5)
  rect('#62312a',0,-w/2,length,w)
  rect('#985032',0,-w/2,length,w*.62)
  rect('#cf7b40',0,-w/2,length,w*.25)
  rect('#fcbe69',0,-w/2,length,.5)
  for(let i=0;i<length*.8;i++) {
    const u=rand(0,Math.floor(length-2)),v=rand(1,Math.floor(w*4-1))/4-w/2
    rect(rand()?'#401c26aa':'#eea7608c',u,v,Math.min(length-u,rand(1,7)),.25)
  }
  if(w>3) {
    oval('#60302a',length*.44,0,1.75,.65)
    oval('#c77a46',length*.44,-.25,1,.25)
  }
  ctx.restore()
}

export function snowOn(p,snow,paint) {
  if(!snow) return
  p.ctx.save()
  p.ctx.globalAlpha=snow
  paint()
  p.ctx.restore()
}

export function bellRoof(p,snow,copperRoof=false) {
  const {rect,poly,line,oval}=p,rand=random(971)
  const tiles=copperRoof?['#a14b30','#c16032','#a9532e','#b5582d']:['#384457','#3f4b60','#313c4f','#495569']
  poly(ink,-32,-43,-29,-48,0,-65,29,-48,32,-43)
  // Stagger the blue slate courses under the two copper verge boards.
  for(let j=0;j<5;j++) {
    const y=-61+j*3.4,w=5+j*5.7
    for(let i=-w;i<w;) {
      const span=Math.min(i===-w && j%2?2.75:5.5,w-i)
      rect(ink,i,y,span,4)
      rect(tiles[rand(0,3)],i+.25,y,span-.5,3)
      rect(copperRoof?'#ef984f':'#77808a',i+.5,y+2.75,span-.75,.5)
      rect('#9ba8a880',i+.5,y+2.5,rand(2,8)/4,.25)
      rect('#17233188',i+.25,y,span-.25,.75)
      for(let k=0;k<4;k++) rect('#a4babc55',i+rand(1,Math.floor(span*4))/4,y+rand(2,10)/4,.5,.25)
      i+=span
    }
  }
  for(const d of [-1,1]) {
    const a=d<0?-30:0,b=d<0?0:30
    timber(p,a,d<0?-46:-63,b,d<0?-63:-46,2.5)
    line(d<0?pale:gold,a,d<0?-47:-64,b,d<0?-64:-47,.5)
    for(let i=5;i<30;i+=7) rivet(p,d*i,-63+i*17/30)
  }
  timber(p,-31,-44,31,-44,3.25)
  rect(ink,-32,-44,64,1.5)
  rect(teal,-31.5,-45,63,1)
  rect('#99b59a',-31.5,-45,44,.25)
  for(let i=-29;i<=29;i+=5.75) rivet(p,i,-44)
  snowOn(p,snow,()=>{
    drift4(p,-30,-47,30,2,-17/30)
    drift4(p,0,-64,30,2,17/30)
    drift4(p,-31,-45,62,1)
  })
  oval(ink,0,-63,3.25,2.25)
  oval('#a65c31',0,-63.5,2.5,1.25)
  rect(gold,-1.75,-64,2.25,.5)
}

// A painted fascia and brass pins tie the smaller roofs to the bell tower.
export function fascia(p,x,y,r,spacing) {
  p.rect(ink,x-r,y-.75,2*r,2)
  p.rect(teal,x-r+.25,y-.5,2*r-.5,1)
  p.rect('#99b59a',x-r+.25,y-.5,r*1.6,.25)
  const count=Math.floor((r-1)/spacing)
  for(let i=-count;i<=count;i++) rivet(p,x+i*spacing,y)
}

export function gable(p,roof,snow,copper=false) {
  p.ctx.save()
  const sy=copper?.65:.47
  p.ctx.translate(0,roof+44*sy)
  p.ctx.scale(copper?.56:.48,sy)
  bellRoof(p,snow,copper)
  p.ctx.restore()
  fascia(p,0,roof,copper?17:14,copper?5:4)
}

export function arch(p,x,y,r,width,bottom) {
  const {rect,oval,poly,line}=p
  const outer=r+width
  oval(ink,x,y,outer+.5)
  rect(ink,x-outer-.5,y,2*outer+1,bottom-y)
  for(const d of [-1,1]) {
    const u=d<0?x-outer:x+r
    for(let v=y;v<bottom;v+=3.5) {
      rect(d<0?'#b08970':'#896b5c',u,v,width,Math.min(3,bottom-v))
      rect('#dfbd8c',u,v,width,.5)
      rect('#795b54',u+width-.5,v,.5,Math.min(3,bottom-v))
    }
  }
  for(let i=0;i<11;i++) {
    const a=Math.PI*i/11+.026,b=Math.PI*(i+1)/11-.026
    const u=outer+(i===5?.75:0)
    const point=(angle,R)=>[x-R*Math.cos(angle),y-R*Math.sin(angle)]
    poly(i===5?'#e1ba80':i<6?'#bc9778':'#937566',...point(a,r),...point(a,u),...point(b,u),...point(b,r))
    line('#f1d29a',...point(a,u),...point(b,u),.5)
  }
}

export function windowArch(p,x,snow,lit=true) {
  const {rect,oval,line}=p
  oval(lit?'#bf5822':'#273048',x,-23,4)
  rect(lit?'#df7020':'#29354c',x-4,-23,8,9)
  oval(lit?'#ffb537':'#475872',x,-23,3.5)
  rect(lit?'#ffbd4e':'#465f7b',x-3.5,-23,7,8)
  rect(lit?'#ffec9d':'#607e95',x-3,-23,5.5,6)
  for(const d of [-1,1]) line(dark,x,-23,x+d*2.75,-25.5,.5)
  rect(dark,x-.5,-27,1,13)
  for(const v of [-23.25,-19,-15]) {
    rect(dark,x-4,v,8,.75)
    rect(lit?'#ffd57b':'#7799aa',x-3,v+.75,6,.25)
  }
  rect(ink,x-7,-14,14,2.5)
  rect('#a16b4b',x-6.5,-13.75,13,1.5)
  rect('#e2bc84',x-6.5,-13.75,13,.5)
  snowOn(p,snow,()=>drift4(p,x-6.5,-14,13,1))
}

export function stoneCourses(p,left,top,width,rows,brick=false) {
  const {rect}=p,rand=random(238+width)
  const shades=brick?['#a85b42','#884334','#793930']:['#a48a74','#8d7267','#716068']
  rect(ink,left-.5,top-.5,width+1,rows*2+.75)
  for(let j=0;j<rows;j++) {
    const y=top+j*2
    for(let x=left;x<left+width;) {
      const span=Math.min(left+width-x,x===left && j%2?2:rand(12,21)*.25)
      rect(shades[rand(0,2)],x,y,span-.25,1.75)
      rect(brick?'#d58b61':'#d7b688',x,y,span-.25,.25)
      rect('#3f303c88',x,y+1.25,span-.25,.5)
      for(let i=0;i<span;i++) rect(rand()?'#2015265c':'#f8deb052',x+rand(0,span*4-1)/4,y+rand(1,5)/4,.5,.25)
      x+=span
    }
  }
}
