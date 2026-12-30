import { needles, snowCap } from './foliage.js'
import { door, pierWalkY } from './anchors.js'
import { lowerSteps } from './terrain4.js'
import { random } from './pixels.js'
import { roofMelt, snowRetreat } from './thaw.js'
import { sideWind } from './wind.js'
import { drawPuddles } from './squall.js'
import { moisture } from './moisture.js'

// Sample both sets of footprints at the moving figures. A change of task
// can leave a mark at the destination, never a trail ahead of the boots.
export function createTracks() {
  const marks=[]
  let last,previous,boot,paw,pawDown,oldLayout
  return ({elapsed,snowCover,snow,wind},layout,keeper,cat)=>{
    const dt=(elapsed-last)/1000
    last=elapsed
    const pier=keeper.jetty || keeper.task==='fish' || keeper.task==='feed'
    const here=Math.abs(keeper.x+(cat.makeRoom??0)-layout.benchX)<=3?'bench':pier?'pier':null
    // Keep impressions on their supports after rotating the phone.
    if(oldLayout && oldLayout!==layout) {
      boot=null
      for(const mark of marks) {
        if(mark.y<=23 && mark.x<door.x) mark.x=door.x+(mark.x-door.x)*(layout.benchX-door.x)/(oldLayout.benchX-door.x)
        if(mark.y>=82 && mark.x<-24) mark.x=-24+(mark.x+24)*(layout.end+24)/(oldLayout.end+24)
      }
    }
    oldLayout=layout
    if(!snowCover || !(dt>=0 && dt<8)) {
      marks.length=0
      previous=here
      boot=null
      paw=null
      pawDown=cat.track
      return marks
    }
    // A sheltered print lasts several minutes. Powder fills it much faster.
    for(let i=marks.length-1;i>=0;i--) {
      marks[i].depth-=dt*(1/480+snow*(.016+.025*wind))
      if(marks[i].depth<=0) marks.splice(i,1)
    }
    function stamp(x,y,small=false) {
      marks.push({x,y,small,depth:1})
      if(marks.length>96) marks.shift()
    }
    if(keeper.striding || keeper.action==='walk' || keeper.action==='inspect') {
      const {x,y}=keeper
      if(!boot || Math.hypot(x-boot.x,y-boot.y)>=6) {
        boot={x,y,side:!boot?.side}
        stamp(x,y+(boot.side?0:-1))
      }
    } else {
      if(!boot && previous!==here && here) {
        if(pier) stamp(layout.end+18,pierWalkY-1)
        else stamp(layout.benchX+5,21)
      }
      boot=null
    }
    previous=here
    if(cat.room==='coast' && cat.action==='walk') {
      if(!paw || Math.hypot(cat.x-paw.x,cat.y-paw.y)>=5) {
        stamp(cat.x,cat.y+(paw?.side?1:-1),true)
        paw={x:cat.x,y:cat.y,side:!paw?.side}
      }
    } else paw=null
    if(cat.track && !pawDown) stamp(door.x+15,22,true)
    pawDown=cat.track
    return marks
  }
}

function impressions(p,marks,cover) {
  const {ctx,rect,oval}=p
  for(const {x,y,small,depth} of marks) {
    ctx.globalAlpha=depth*cover
    const shade='#486485'
    if(small) {
      rect(shade,x-1,y,2,1)
      rect('#effaff',x-1,y+1,2,p.fine?.5:1)
      if(p.fine) for(const dx of [-1,0,1]) oval(shade,x+dx,y-.75,.25,.25)
    } else {
      oval('#91abc6',x,y,2,1)
      rect(shade,x-2,y,3,1)
      rect(shade,x+1.5,y,1,1)
      rect('#ecfaff',x-2,y+1,4,p.fine?.5:1)
    }
  }
}

function cornice(p,x,y,width,height,snowCover) {
  const rand=random(2541+x*37)
  const inset=width*.28*(1-snowCover)
  x+=inset
  width-=2*inset
  const step=p.fine?.5:1
  const peak=rand(17,45)/100
  for(let i=0;i<width;i+=step) {
    const u=i/width
    const d=(u-peak)/(u<peak?peak:1-peak)
    const h=height*(1-d*d)**(u<peak?.8:2.4)+rand(-1,1)*.25
    const top=y-h
    p.rect('#7799ba',x+i,top,step,h+rand(2,7)*.25)
    p.rect('#aac6de',x+i,top,step,h+.25)
    p.rect('#d7e8f3',x+i,top,step,h*.65+.5)
    p.rect('#f2faff',x+i,top,step,rand(2,5)*.25)
    if(p.fine && !rand(0,4)) p.rect('#f9fdff',x+i,top+h*.48,rand(2,9)/4,.25)
  }
}

// The wind reaches the walls just after the treetops. At rest the shape
// of the drift still shows which side of the stones is sheltered.
function powder(p,frame,cover) {
  const {time,drifting,particleStep,crosswind=0}=frame
  if(!drifting) return
  const rand=random(898)
  for(let i=0;i<42;i++) {
    const u=(time*rand(5,12)/10+rand(0,100)/100)%1
    const x=(i%2?-97:-66)+rand(0,47)+u*rand(13,38)*crosswind
    const y=(i%2?40:62)-Math.sin(u*Math.PI)*rand(1,9)
    if(i%particleStep) continue
    p.ctx.globalAlpha=cover*drifting*Math.sin(u*Math.PI)
    p.rect('#f2faff',x,y,i%3+1,p.fine?.5:1)
    if(p.fine) {
      p.fine.rect('#b9daef',x-.75*crosswind,y+.5,1.25,.25)
      p.fine.rect('#ffffff',x+2*crosswind,y-.5,.5,.25)
    }
  }
}

function bough(p,{time,motion,snow,wind,crosswind=0},cover) {
  const t=motion?time%83:0
  const release=t>61 ? Math.max(0,1-snow*3.5) : 0
  const lift=release*Math.min(1,(t-61)/1.4,(83-t)/8)
  const x=68,y=-52-lift*3
  p.ctx.globalAlpha=cover
  p.line('#172935',x,-57,x-17,y,2)
  for(let i=0;i<5;i++) {
    if(p.fine) {
      const a=x-i*3,b=y-3+i*.7
      needles(p.fine,a,b,-1,1.5,'#182d37','#375253','#72978f')
      needles(p.fine,a-2,b+1,-1,2.25,'#142733','#284649','#5d8181')
      p.ctx.globalAlpha=cover*(1-lift)
      snowCap(p.fine,a-2,b-1.5-i%2*.5,-1,'#7395af','#c9deed','#f5ffff')
      p.ctx.globalAlpha=cover
      continue
    }
    p.line('#375253',x-i*3,y-3+i*.7,x-i*3-5,y+1+i*.7,2)
    p.ctx.globalAlpha=cover*(1-lift)
    p.rect('#e4f6ff',x-i*3-6,y-4+i*.7,5,2)
    p.ctx.globalAlpha=cover
  }
  if(release) for(let i=0;i<18;i++) {
    const u=(t-61-i*.035)/2
    if(u<0 || u>1) continue
    p.ctx.globalAlpha=cover*release*(1-u*u)
    p.oval('#e1f3ff',x-2-i+u*wind*crosswind*9,-55+u*u*48+i*.22,1+i%3,1)
    if(p.fine) {
      const a=x-2-i+u*wind*crosswind*9,b=-55+u*u*48+i*.22
      p.fine.rect('#a4c6df',a-1,b+.5,1+i%3,.5)
      p.fine.rect('#ffffff',a-.75,b-.75,1,.25)
      p.fine.rect('#f2ffff',a+u*crosswind*6,b-1-3*u,.5,.5)
    }
  }
}

function snowBanks(p,layout,frame,marks) {
  const {snowCover,sky}=frame
  const cover=Math.sqrt(snowCover)*(.68+.32*sky.daylight)
  const {ctx,rect}=p
  ctx.globalAlpha=Math.sqrt(cover)
  p.oval('#ddedf6',layout.benchX,21,14,2)
  ctx.globalAlpha=cover
  const rand=random(318)
  for(let a=layout.benchX+7;a<-6;a+=2) {
    rect('#a4bfd8',a,20,2,rand(4,6))
    rect('#dceaf2',a,20,2,rand(2,4))
    rect('#f6fcff',a,20,2,p.fine?.5:1)
  }
  for(const {left,b,right} of lowerSteps) {
    rect('#b8d2e8cc',left+2,b,right-left-5,2)
    rect('#eefaff',left+2,b,rand(4,10))
    rect('#e0edf5',right-10,b,7,rand(1,2))
    if(p.fine) {
      rect('#f8fdff',left+2,b,right-left-5,.25)
      rect('#7c94b4',left+8,b+1.5,rand(6,14),.5)
      rect('#e5f7ff',left+rand(3,14),b+.75,rand(2,7),.5)
    }
  }
  for(const [a,b,w] of [[-94,42,34],[-65,42,16],[-59,42,26],[-64,64,23],[50,28,17],[layout.benchX+13,20,19]]) {
    cornice(p,a,b,w,1+snowCover*(1+w*.05)+frame.snowDrift*(1+w*.08),snowCover)
  }
  bough(p,frame,cover)
  powder(p,frame,cover)
  impressions(p,marks,cover)
}

const eaves=[-136,-120,-97,-89,-67,-38]

function roofIce(p,layout,frame,melt) {
  const {ctx,rect,line}=p
  const {snowCover,frost,sky,time,motion}=frame
  const ice=Math.sqrt(snowCover*frost)
  const drift=sideWind(frame)*6
  for(const [i,a] of eaves.entries()) {
    const left=a*(layout.compact?.78:1)
    const tip=-21+ice*(3+i%3*2)
    if(ice) {
      ctx.globalAlpha=Math.sqrt(ice)*(.68+.32*sky.daylight)
      line('#92b7cd',left,-21,left,tip,1.5)
      line('#e6faff',left,-21,left,Math.max(-21,tip-1),p.fine?.5:1)
      if(p.fine) {
        p.fine.line('#477696',left+1.25,-21,left+.75,tip,.25)
        p.fine.line('#ceefff',left+.75,-21,left+.5,tip,.5)
        for(let j=-20;j<tip;j+=1.75) p.fine.rect('#fbffff',left,j,.75,.25)
      }
    }
    if(!melt) continue
    // Skip releases at low flow. A change in the weather must not
    // speed up a falling drop or move it back up to the roof.
    const cycle=time*(.53+.03*i)+i*.37
    const slot=(Math.floor(cycle)*5+i*7)%12
    const flow=Math.min(1,12*melt-slot)
    if(flow<=0) continue
    const age=motion?cycle%1:.58
    const fall=Math.max(0,(age-.58)/.42)**2
    const x=left+drift*fall,y=tip+(21-tip)*fall
    ctx.globalAlpha=flow*Math.min(1,age*3)*(1-.6*fall)
    if(p.fine) {
      p.fine.oval('#91bdcf',x,y,.6,.65+fall)
      p.fine.rect('#e4faff',x-.25,y-.5,.5,.75+fall)
      p.fine.rect('#ffffff',x,y+.5+fall,.5,.25)
    } else rect('#e4faff',x,y,1,1+fall)
  }
}

function dampEdges(p,layout,frame,melt,retreat) {
  const {ctx,rect,oval}=p
  const wet=Math.max(melt,retreat)*(1-(frame.wet??0))
  if(!wet) return
  if(!frame.wet && frame.snowCover<1) {
    drawPuddles(p,layout,frame,wet*(1-frame.snowCover),moisture(frame).ice)
  }
  const sheen=.3+.45*frame.sky.daylight
  const h=p.fine?.5:1
  for(const a of eaves) {
    const x=a*(layout.compact?.78:1)
    ctx.globalAlpha=wet*.7
    oval('#243e52',x,22,5,1.5)
    ctx.globalAlpha=wet*sheen
    rect('#b4d7e3',x-3,22,4,h)
  }
  // Keep the sheen on the treads and deck, clear of the tidal posts.
  for(const {left,b,right} of lowerSteps) {
    ctx.globalAlpha=wet*.55
    rect('#21364b',left+3,b+1,right-left-7,1)
    ctx.globalAlpha=wet*sheen
    rect('#a6c9df',right-11,b+1,5,h)
  }
  for(let x=layout.end+6;x<-24;x+=10) {
    ctx.globalAlpha=wet*.6
    p.line('#21364b',x,86,x+2,83,2)
    ctx.globalAlpha=wet*sheen
    rect('#b4d7e3',x,85,3,h)
  }
}

export function winterShore(p,{x,y,layout},frame,marks) {
  const retreat=snowRetreat(frame)
  if(!frame.snowCover && !retreat) return
  const melt=roofMelt(frame)
  const {ctx}=p
  ctx.save()
  ctx.translate(x,y)
  if(frame.snowCover) {
    snowBanks(p,layout,frame,marks)
    roofIce(p,layout,frame,melt)
  }
  dampEdges(p,layout,frame,melt,retreat)
  ctx.restore()
}

export function winterCoat(p,x,y,frame,{sheltered,right,tilt}={}) {
  const {frost,snow,snowCover,motion,time}=frame
  if(!frost && !snow) return
  const {ctx,line,oval}=p
  ctx.save()
  if(!sheltered && snow && snowCover) {
    ctx.save()
    if(tilt) {
      ctx.translate(x,y)
      ctx.rotate(tilt)
      ctx.translate(-x,-y)
    }
    ctx.globalAlpha=Math.sqrt(snow*snowCover)
    line('#e1f3ff',x-5,y-6,x-1,y-7)
    line('#f8fdff',x-1,y-7,x+3,y-6)
    ctx.restore()
  }
  const u=time%6/1.8
  if(motion && u<1) {
    ctx.globalAlpha=Math.max(frost,snow)*.48*Math.sin(u*Math.PI)
    const drift=(right?-1:1)*sideWind(frame)*(sheltered?3:14)*u*u
    oval('#e0f3ff',x-8-u*6+drift,y+5-u*6,1+u*4,1+u*2)
    oval('#c9deed',x-9-u*8+drift,y+4-u*7,1+u*2,1+u*2)
  }
  ctx.restore()
}
