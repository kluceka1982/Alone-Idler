import { random } from './pixels.js'

const fur='#0a101d', sheen='#212639', rim='#f2ad5c'

function position(place,l) {
  switch(place) {
    case 'hearth': return [l.stove+43,l.floor+11]
    case 'rug': return [l.chair+22,l.floor+11]
    case 'chair': return [l.chair+6,l.desk+43]
    case 'desk': return [l.chair+12,l.desk-1]
    case 'sill': return [l.pane.x+Math.round(l.pane.width*0.56),l.pane.bottom]
  }
}

// Neighbouring supports are within one jump. The desk is a stepping stone.
const supports=['hearth','rug','chair','desk','sill']

function chooseBed(current,{rain,sky,date,wind=0,snow=0,frost=0,storm=0,thunderstorm=0},woven,rand) {
  const sun=sky.daylight*(sky.direct??1)*(1-rain)*(1-snow)
  const cold=(1-sky.daylight)+rain+wind*0.5+(date?.season===3?1:0)+snow+frost+storm+thunderstorm
  const weights={hearth:2+6*cold,rug:woven?7:3,chair:4+rain,desk:0,sill:1+9*sun}
  weights[supports[current]]=0
  const total=Object.values(weights).reduce((sum,w)=>sum+w)
  let draw=rand(0,9999)/10000*total
  return supports.findIndex(place=>(draw-=weights[place])<0)
}

// Decide only at the end of a stop, never on a redraw or a resize.
export function createCat(day=1) {
  const rand=random(143+(day-1)*977)
  let index=supports.indexOf('sill'), goal=index, next=index, since=0, rest=10, travel=0
  let sleep=false, wash=false, gaze=false, dir=-1
  let lastThunder, startled=-Infinity
  return (frame,layout,woven=false)=>{
    const {time,rain,sky}=frame
    while(time>=since+rest+travel) {
      since+=rest+travel
      if(!travel) {
        if(index===goal) goal=chooseBed(index,frame,woven,rand)
        next=index+Math.sign(goal-index)
        travel=supports[Math.min(index,next)]==='hearth'?2.4:0.72
        rest=0
      } else {
        index=next
        travel=0
        const place=supports[index]
        const settled=index===goal
        sleep=settled && (place!=='sill' || (sky.daylight*(sky.direct??1)>0.4 && rain<0.5 && !frame.snow && rand()))
        wash=place!=='sill' && (settled?rand():place==='chair' && goal<index)
        gaze=settled && !rand(0,4)
        dir=place==='hearth'?1:place==='sill'?-1:goal<index?-1:1
        rest=settled?rand(11,18):0.7
        if(wash) rest+=3
        if(gaze) rest+=4
        if(place==='hearth') rest+=9*rain+6*(1-sky.daylight)
        if(place==='sill') rest+=6*sky.daylight
      }
    }
    // Use the same delayed event as the sound, even with muted audio or
    // disabled flashes. One roll spans several frames. Finish a leap first.
    if(frame.thunder!=null && frame.thunder!==lastThunder) {
      lastThunder=frame.thunder
      if(frame.motion!==false) startled=travel ? since+travel : time
    }
    const elapsed=time-since
    const place=supports[index]
    const [x,y]=position(place,layout)
    if(travel) {
      const [a,b]=position(supports[next],layout)
      const t=elapsed/travel
      const leap=y!==b
      return {x:Math.round(x+(a-x)*t),y:Math.round(y+(b-y)*t-(leap?16*Math.sin(t*Math.PI):0)),
        dir:a<x?-1:1,action:leap?'jump':'walk'}
    }
    const pose={x,y,dir,place,action:place==='sill'?'watch':'sit'}
    const reaction=time-startled
    if(reaction>=0 && reaction<5) {
      rest=Math.max(rest,startled-since+7)
      sleep=true
      wash=gaze=false
      return reaction<2.4 ? {...pose,reacting:true,action:'startle',focus:reaction/2.4} :
        {...pose,reacting:true,action:'sleep'}
    }
    const afterWash=elapsed-(wash?3:0)
    if(afterWash<0) pose.action='wash'
    else if(gaze && afterWash<4) {
      pose.action='gaze'
      pose.focus=afterWash/4
    } else if(sleep && afterWash>(gaze?4:0)+1.3) {
      pose.action=elapsed>rest-1.6?'stretch':'sleep'
    }
    return pose
  }
}

export function drawCat(p,cat,time) {
  const {rect,oval,line,poly,ctx}=p
  const {action}=cat
  const startled=action==='startle', asleep=action==='sleep', away=action==='watch'
  const stretch=action==='stretch', moving=action==='walk'||action==='jump'
  const long=moving||stretch
  const breath=Math.round(Math.sin(time*2.35)*0.63)
  const blink=startled ? cat.focus>0.83 : time%4.7>4.51
  ctx.save()
  ctx.translate(cat.x,cat.y)
  ctx.scale(cat.dir,1)
  oval('#08091880',0,0,16,2)
  const swing=Math.sin(time*1.7)
  const looking=action==='gaze'
  const tail=asleep||looking||startled?0:swing
  for(let i=0;i<17;i++) {
    const x=-8-i+Math.max(0,i-12)*0.75
    const y=asleep||startled?-3:long?-9-i*0.6+tail*i*0.25:-4+i*0.5+tail*i*0.33
    oval(fur,Math.round(x),Math.round(y),2)
    if(i>11) rect(sheen,x-1,y-1,2)
  }
  if(asleep || startled) {
    oval(rim,-1,-6,15,7+breath)
    oval(fur,-1,-5,15,7+breath)
    oval(sheen,-6,-9,6,2)
    // Firelight along the sleeping cat's back, ears and curled tail.
    line('#d97932',-13,-10-breath,-6,-13-breath)
    line('#ffbe60',-6,-13-breath,1,-13-breath)
    line('#9a5536',-14,-3,-5,-1)
    line('#ce7c47',-5,-1,4,-2)
    line(sheen,-10,-4,2,-4,2)
  }
  if(asleep) {
    oval(fur,7,-6,7,5)
    poly(fur,1,-7,2,-14,8,-9,12,-13,13,-6)
    line(rim,2,-14,6,-10)
    line(rim,9,-10,12,-13)
    line('#b69268',7,-6,9,-6)
    line('#bb997a',10,-4,16,-5)
    line('#927658',10,-4,15,-2)
    oval('#c88e62',12,-3,2,1)
    ctx.restore()
    return
  }
  if(long) {
    for(const sign of [-1,1]) for(const side of [-1,1]) {
      const stride=stretch?sign*5:action==='jump'?sign*6:Math.round(4*Math.sin(time*11)*side*sign)
      line(side<0?sheen:fur,sign*7,-9,sign*8+stride,-2,3)
    }
    oval(rim,0,-12,13,6)
    oval(fur,0,-11,13,6)
    if(stretch) oval(fur,-7,-13,7,7)
  } else if(!startled) {
    oval(rim,0,-9,10,10)
    oval(fur,0,-9,10,10)
    oval(fur,1,-13,8,10)
    oval(sheen,-4,-7,5,6)
    rect(fur,4,-9,4,9)
    rect('#ce9062',6,-1,3)
  }
  const grooming=action==='wash'
  // Follow an unseen point overhead, pausing with ears pricked.
  const alert=looking || startled
  const lift=startled?Math.round(12*Math.min(1,0.28+cat.focus*9,(1-cat.focus)*2.5)):
    looking?Math.round(4*Math.sin(cat.focus*Math.PI)):0
  const turn=alert?Math.round(3*Math.sin(cat.focus*2*Math.PI)):0
  const hx=startled?7:long?12:away?0:4+turn
  const hy=startled?-6-lift:stretch?-7:moving?-14:grooming?-18+Math.round(swing*2):-23+breath-lift
  if(looking) oval(fur,2,-18,6,9)
  if(startled) oval(fur,5,-8-Math.round(lift/2),6,4+Math.round(lift/2))
  ctx.translate(hx,hy)
  for(const s of [-1,1]) {
    const ear=alert?-12:-10+(s===1 && time%6<0.24?2:0)
    poly(fur,s*8,0,s*8,ear,s,-4)
    line(rim,s*8,ear,s*3,-5)
    if(!away) poly('#855348',s*6,-3,s*7,ear+3,s*3,-4)
  }
  oval(fur,0,0,8,6)
  rect(rim,-3,-6,7)
  line('#c18041',-8,-2,-7,2)
  if(away) {
    line(sheen,-5,2,-1,4)
    rect(sheen,2,2,4)
  }
  if(!away) {
    for(const x of [-3,4]) {
      const eyeY=lift>1?-2:-1
      rect(blink||grooming?'#805a39':'#ffd35b',x,eyeY,3,blink||grooming?1:alert?3:2)
      if(!blink) rect(fur,x+1+Math.sign(turn),eyeY,1,alert?2:1)
    }
    rect('#c0836a',2,2,2)
    for(const s of [-1,1]) line('#b99b80',5*s,2,10*s,3)
    if(grooming) {
      line(fur,1,13,5,6,3)
      oval('#d7a47a',6,5,2)
    }
  }
  ctx.restore()
}
