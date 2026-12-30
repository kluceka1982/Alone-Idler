import { tasks } from '../game/rules.js'
import { calmAt, fishingCheckInterval } from '../game/bay.js'
import { seaState } from './sea.js'
import { sprayDrift } from './wind.js'
import { snowTint } from './winter.js'

// Keep the original route back. Finish any catch due by the mooring
// check, then put the rod away. The sound cues use the same pose.
export function fishingTrip({elapsed:now,progress},motion) {
  let low=now-now%fishingCheckInterval
  const end=low+fishingCheckInterval
  let back=0
  if(motion && !calmAt(now) && !calmAt(end) && calmAt(low)) {
    let high=now
    while(high-low>1) {
      const mid=Math.floor((high+low)/2)
      if(calmAt(mid)) low=mid
      else high=mid
    }
    const u=(now-high)/(end-high)
    back=u*u*(3-2*u)
  }
  const duration=tasks.fish.seconds*1000
  const due=progress+end-now>=duration
  // Rest the rod against the gunwale while rowing, then pause for the haul.
  const rowing=back>0 && (!due || progress<.8*duration)
  return {underway:true,returning:back>0,distance:1-back,rowing,trailing:rowing && due}
}

// In calendar order. Each pull is a dip of the cork, not an extra bite roll.
const catches=[
  {width:2,length:8,body:'#b3d5ce',back:'#38516b',beats:3,pulls:[.73]},
  {width:4,length:9,body:'#bd995e',back:'#745332',beats:1,pulls:[.69,.75]},
  {width:2.5,length:10,body:'#75c2de',back:'#325489',beats:4,pulls:[.64,.72,.77]},
  {width:1.5,length:10,body:'#91d4bf',back:'#317575',beats:5,pulls:[.7,.76]},
  {width:3,length:11,body:'#b3a36a',back:'#666540',beats:2,pulls:[.66,.77]},
  {width:4,length:10,body:'#a87c50',back:'#624631',beats:2,pulls:[.74]},
  {width:2,length:9,body:'#e5e3c9',back:'#879d97',beats:5,pulls:[.56,.62,.68,.74,.78]},
  {width:5,length:10,body:'#998862',back:'#58463a',beats:1,pulls:[.65,.73,.77]},
]

export function corkDip(id,phase) {
  if(!(phase>.5 && phase<.8)) return 0
  const span=id===6?.019:id===1?.085:.038
  const pull=Math.min(...catches[id].pulls.map(at=>Math.abs(phase-at)))
  return Math.round((id===1?4:3)*Math.max(0,1-pull/span))
}

export function landedFish(p,frame,id,reel,x,y,water) {
  const {width:w,length:h,body,back,beats}=catches[id]
  const sea=seaState(frame)
  const wet=Math.max(frame.rain??0,frame.snow??0)
  const light=sea.foam*(1-.4*wet)
  const turn=Math.sin(reel*beats*Math.PI*2)
  const flip=Math.round(turn*(id===3?4:2))
  const {oval,line,poly,rect}=p.fine??p
  const unit=p.fine?.5:1
  const ink='#182339'
  const tint=c=>snowTint(c,'#21324c',.8*(1-light))
  const top=y+(id===3?5:1),mid=top+h/2,tail=top+h+3
  const flat=id===1 || id===5 || id===7
  const fin=tint(back)
  if(id===3) line(fin,x,y,x,top+1,unit)
  poly(fin,x,tail-5,x+flip+3,tail,x+flip,tail-1,x+flip-3,tail)
  oval(ink,x,mid,w+unit,h/2+unit)
  oval(tint(body),x,mid,w,h/2)
  line(fin,x+w*.55,top+1,x+w*.55,mid+2,unit)
  if(p.fine) {
    const gleam=tint('#ffedc3')
    for(const d of [-1,1]) {
      line(gleam,x,tail-4,x+flip+2*d,tail-.75,.25)
      const edge=x+d*(w-.25),tip=edge+d*(flat?.75:1.25)
      poly(fin,edge,mid-1.5,tip,mid+1+turn,edge,mid+.75)
      line(gleam,edge,mid-.75,tip,mid+turn,.25)
    }
    for(let i=0;i<3;i++) for(let j=-1;j<=1;j++) {
      const a=x+w*(j*.38+(i%2)*.12),b=mid-.75+i
      line(fin,a,b,a+.25,b+.25,.25)
      rect(gleam,a+.25,b+.5,.25,.25)
    }
    line(fin,x-w*.65,top+2.25,x,top+3,.5)
    line(fin,x,top+3,x+w*.5,top+2.5,.25)
    line(gleam,x-w*.5,top+2,x,top+2.75,.25)
  }
  if(id===2) for(let i=0;i<4;i++) line(fin,x+2,top+2+i*1.5,x,top+3+i*1.5,unit)
  if(id===4) line(tint('#ffe3b7'),x-1,top+1,x-4,top+3,unit)
  if(flat || id===4) for(const [a,b] of [[-.5,.4],[.25,.32],[.4,.61],[-.2,.72]]) {
    oval(id===5?tint('#ff7342'):fin,x+a*w,top+b*h,p.fine?.65:.5)
  }
  oval(ink,x-1,top+1.5,p.fine?.65:.5)
  if(flat) oval(ink,x+1,top+1.5,p.fine?.65:.5)
  if(p.fine) {
    rect('#e2fff7',x-1.25,top+1.25,.5,.25)
    if(flat) rect('#e2fff7',x+.75,top+1.25,.5,.25)
  }
  p.ctx.save()
  p.ctx.globalAlpha*=light*(.6+.4*turn)
  line('#efffff',x-w*.6,top+3,x-w*.6,mid+1,unit)
  if(p.fine) for(let i=0;i<3;i++) rect('#f1fff8',x-1+i,mid+.75-i*.5,.5,.5)
  p.ctx.restore()
  // Drops fall back to the local waterline, including the moving boat.
  p.ctx.save()
  for(let i=0;i<5+wet*3;i++) {
    const age=(reel-.14-i*.075)*2.6
    if(age<=0 || age>=1) continue
    const drift=sprayDrift(frame,age*.6,sea.drift)
    const a=x+age*(drift*9+(i%2?1:-1)*(3+sea.surf*4)-9)
    const b=mid+(water-mid)*age*age
    if(b>=water) continue
    p.ctx.globalAlpha=light*(1-age)
    rect('#ceefff',a,b,unit,1+age)
  }
  p.ctx.restore()
}
