import { random } from './pixels.js'
import { door } from './anchors.js'
import { gull } from './gulls.js'
import { snowTint } from './winter.js'

const fur='#0a101d', sheen='#212639', rim='#f2ad5c'

// Draw at the scale of the study cat so the single-pixel whiskers stay crisp.
export function dozingCat({oval,line,poly,rect,density},time) {
  const breath=Math.round(Math.sin(time*1.6)*0.7)
  oval('#662132ac',0,1,18,2)
  oval(rim,4,-7,14,9+breath)
  oval(fur,4,-6,14,9+breath)
  oval(sheen,5,-8,11,6+breath)
  oval('#343043',7,-11-breath,6,2)
  line('#87523f',2,-15-breath,9,-14-breath)
  oval(fur,3,-5,10,4)
  // Pointed ears, closed eyes and the warm edge of a cheek.
  poly(rim,-17,-7,-17,-18,-10,-13,-6,-13,-1,-18,0,-7)
  poly(fur,-16,-7,-16,-16,-10,-12,-6,-12,-1,-17,0,-7)
  poly('#ae604c',-15,-10,-15,-14,-11,-11)
  poly('#8a4743',-6,-11,-2,-15,-2,-9)
  oval(fur,-9,-6,8,7)
  oval('#1d1c2b',-10,-7,7,5)
  line(rim,-17,-8,-17,-5)
  for(const a of [-14,-8]) {
    rect('#eeb173',a,-8)
    rect('#ffd69a',a+1,-7,3)
    rect('#eeb173',a+4,-8)
  }
  rect('#ed9579',-10,-5,3)
  rect('#c66c57',-9,-4)
  for(const d of [-1,1]) {
    line('#e59b69',-9+d*5,-4,-9+d*11,-5)
    line('#946753',-9+d*5,-3,-9+d*10,-2)
  }
  for(const x of [-13,-7]) {
    oval(fur,x,0,4,2)
    line('#b97a58',x-2,0,x-1,-1)
  }
  for(let i=0;i<19;i++) {
    const b=-5+Math.round(5*Math.sin(i*Math.PI/26))
    oval(fur,17-i,b,2)
  }
  line('#6c4450',2,-2,10,-2)
  line('#453545',10,-2,16,-4)
  line('#c97541',-2,-2,2,-2)
  if(density===4) {
    for(let i=0;i<9;i++) {
      const a=i*.24
      const x=4+13*Math.cos(a),y=-7-(8+breath)*Math.sin(a)
      line(i%2?'#a9674d':'#ffc078',x,y,x-1,y-.75,.5)
      line('#49394f',x-.75,y+.75,x-1.75,y,.5)
    }
    for(const x of [-14,-8]) {
      line('#ffcf95',x,-8,x+1,-7,.5)
      line('#ffcf95',x+3.5,-7,x+4.5,-8,.5)
      for(let j=0;j<3;j++) line('#755054',x+j,0,x+j+.5,1.25,.25)
    }
    for(let i=0;i<10;i++) {
      const x=2+i,y=-14-breath+i*.15
      line(i%2?'#635369':'#a56b51',x,y,x+2,y+.75,.5)
      line('#655062',x,-2,x+1,-1,.25)
    }
    for(const d of [-1,1]) {
      line('#ffe1ac',-9+d*5,-5,-9+d*12,-6.5,.25)
      line('#ffbe89',-9+d*5,-4,-9+d*11,-2.5,.25)
      line(rim,-9+d*8,-18,-9+d*7,-13,.5)
      for(let j=0;j<3;j++) line('#975c59',-9+d*(5+j),-12,-9+d*(6+j),-14,.5)
    }
  }
}

function position(place,l,occupied) {
  if(occupied) {
    if(place==='chair') return [l.book+20,l.floor+9]
    if(place==='desk') return [l.book+22,l.desk-1]
    if(place==='sill') return [Math.max(l.book+25,l.pane.x+Math.round(l.pane.width*.72)),l.pane.bottom]
  }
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

// Keep the apex above the higher support, even for the full leap to the desk.
export function leapHeight(height,u,outside=false) {
  return 4*u*(1-u)*(outside?7:12+height*.35)
}

function chooseBed(current,{rain,sky,date,wind=0,snow=0,frost=0,storm=0,thunderstorm=0},woven,rand) {
  const sun=sky.daylight*(sky.direct??1)*(1-rain)*(1-snow)
  const cold=(1-sky.daylight)+rain+wind*0.5+(date?.season===3?1:0)+snow+frost+storm+thunderstorm
  const weights={hearth:2+6*cold,rug:woven?7:3,chair:4+rain,desk:0,sill:1+9*sun}
  weights[supports[current]]=0
  const total=Object.values(weights).reduce((sum,w)=>sum+w)
  let draw=rand(0,9999)/10000*total
  return supports.findIndex(place=>(draw-=weights[place])<0)
}

// Follow the path from the tower, then pass in front of the fire ring.
// The same route can be reversed mid-stride when a shower starts.
function campPose({x,y},progress,outbound) {
  const place='camp'
  if(progress>=0.9) return {place,x:x+15,y:y+9,dir:-1,action:progress===1?'sleep':'sit'}
  const bend=Math.min(x-16,38)
  const path=[[door.x,door.y+14],[14,38],[bend,53],[x-16,y+5],[x+15,y+9]]
  // The grassy stretch is much longer on wide screens. Keep a steady pace.
  const lengths=path.slice(1).map(([a,b],i)=>Math.hypot(a-path[i][0],b-path[i][1]))
  let distance=progress/0.9*lengths.reduce((sum,n)=>sum+n,0)
  let i=0
  while(i<lengths.length-1 && distance>lengths[i]) distance-=lengths[i++]
  const u=distance/lengths[i]
  const [a,b]=path[i], [c,d]=path[i+1]
  return {place,dir:outbound?1:-1,action:'walk',
    x:Math.round(a+(c-a)*u),y:Math.round(b+(d-b)*u)}
}

// Decide only at the end of a stop, never on a redraw or a resize.
export function createCat(day=1) {
  const rand=random(143+(day-1)*977)
  let index=supports.indexOf('sill'), goal=index, next=index, since=0, rest=10, travel=0
  let sleep=false, wash=false, gaze=false, dir=-1
  let lastThunder, startled=-Infinity
  let trip=0, lastTime=0,occupied,shiftSince=-Infinity
  return (frame,layout,woven=false,coast)=>{
    const {time,rain,sky}=frame
    const dt=time-lastTime
    if(coast?.quiet && lastTime===0) rest=180
    lastTime=time
    if(frame.sleeping) {
      trip=0
      return null
    }
    if(coast && (trip || coast.join)) {
      const {camp,join}=coast
      if(!frame.motion) trip=join?1:0
      else trip=Math.min(1,Math.max(0,trip+dt*(join?1/2.8:-1/1.6)))
      if(trip>0) return campPose(camp,trip,join)
      // Back indoors, dry off by the stove before picking the next bed.
      index=goal=next=supports.indexOf('hearth')
      since=time
      rest=18
      travel=0
      dir=1
      sleep=true
      wash=gaze=false
      startled=-Infinity
    }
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
        rest=settled?(coast?.quiet?rand(180,420):rand(11,18)):0.7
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
    const busy=!!coast?.occupied
    // The keeper may take the chair during a long nap. Step aside instead
    // of snapping to the other side of the desk on that frame.
    if(occupied!==busy) {
      shiftSince=occupied!==undefined && !travel && frame.motion ? time : -Infinity
      occupied=busy
    }
    const [x,y]=position(place,layout,busy)
    if(frame.motion===false) {
      shiftSince=-Infinity
      return {x,y,dir,place,action:place==='sill'?'watch':sleep?'sleep':'sit'}
    }
    if(!travel && time-shiftSince<.85) {
      const [a,b]=position(place,layout,!busy)
      const u=(time-shiftSince)/.85
      if(a!==x || b!==y) return {
        x:Math.round(a+(x-a)*u),y:Math.round(b+(y-b)*u-(b===y?0:leapHeight(Math.abs(b-y),u))),
        dir:a<x?1:-1,action:b===y?'walk':'jump',flight:u,behindDesk:true,
      }
    }
    if(travel) {
      const [a,b]=position(supports[next],layout,busy)
      const t=elapsed/travel
      const leap=Math.abs(y-b)>18
      return {x:Math.round(x+(a-x)*t),y:Math.round(y+(b-y)*t-(leap?leapHeight(Math.abs(y-b),t):0)),
        dir:a<x?-1:1,action:leap?'jump':'walk',flight:leap?t:undefined,behindDesk:y<=layout.desk || b<=layout.desk}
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

// Roll along the spine. The back stays on the stone while the belly and
// paws turn towards us, then upwards. Keep the outlines on the pixel grid.
function rollingCat({oval,line,poly,rect,fine},roll,time) {
  const sway=roll*Math.sin(time*4)
  const sideways=Math.sin(Math.PI*roll)
  const breath=Math.sin(time*2.35)>.6?1:0
  const belly=-1-5*roll
  function legs(far) {
    for(const side of [-1,1]) {
      const x=-2+side*(far?3.5:2.5)
      const knee=x+side*(far?1:.5)*roll+sway
      const y=belly-roll*(far?4.5:2)+side*(sway*.65-.5*roll)
      const paw=knee-side*1.25*roll
      const colour=far?sheen:fur
      line(colour,x,belly,knee,y,2)
      line(colour,knee,y,paw,y-roll,2)
      line(far?'#bd7950':'#ffbb7d',paw,y-roll,paw+1,y-roll)
      if(fine) fine.line('#965758',paw+.5,y-roll+.5,paw+1,y-roll+.5,.5)
    }
  }
  legs(true)
  oval(rim,-2,-4,6,3+breath)
  oval(fur,-2,-3,6,3+breath)
  oval('#3b3543',-3,-5-breath+3*roll,3,1)
  oval('#593e39',-2,belly,4,2*roll)
  line('#bd7950',-4,belly-roll,-1,belly-1.5*roll)
  // The tail uncurls to the left as the head tips back.
  const tip=2-14*roll, lift=roll*(Math.sin(time*3)-2)-2*sideways
  line(fur,-8,-3,-6-roll,-roll,2)
  line(fur,-6-roll,-roll,tip,lift,2)
  line('#d6823d',-5-3*roll,-1,tip-1+2*roll,lift-1+roll)
  legs(false)
  const x=4+2*roll,y=-5+2*roll
  for(const side of [-1,1]) {
    const ear=x+side*(3.5+2*roll+1.5*sideways)
    const end=y-6+10*roll
    poly(fur,ear,end,x+side*4,y-1,x,y+2)
    line(fur,ear,end,x+side*3,y,1)
    line(rim,ear,end,x+side*2,y-3+5*roll)
    if(fine) fine.poly('#764141',ear,end,x+side*3.5,y+roll,x+side*3,y-2+4*roll)
  }
  oval(fur,x,y,4,3)
  const brush=fine??{line,oval,rect}
  const nose=x+4-4*roll+sideways, chin=y+1-3*roll-sideways
  brush.oval('#30293b',x-.75,y,2,1.75)
  if(fine) {
    for(let i=0;i<5;i++) {
      const v=-7-breath+5.5*roll+(i-3)**2*.1
      fine.line('#4c4051',i-6,v+1-2*roll,i-5,v+2-4*roll,.5)
      fine.line(i%2?'#ffe5a0':'#c0774c',i-6,v,i-5,v-.25,.5)
    }
  }
  brush.line('#ffca79',x+1,y,x+2,y+.5,.75)
  if(roll>.5) brush.line('#ffca79',x-2,y+.5,x-1,y,.75)
  rect('#ffe5a0',nose,chin)
  for(const side of [-1,1]) for(const d of [-1,1]) {
    if(side<0 && roll<.6) continue
    brush.line('#ffe5a0',nose+side*(1+roll),chin,nose+side*(3+2*roll),chin+d,.25)
  }
}

// Tint the opaque strokes together. Fog softens the silhouette but leaves
// the coat opaque, including where she crosses a bright window or lamp.
function coatBrush(p,shade,mist) {
  if(!shade && !mist) return p
  const colours=new Map()
  function tint(c) {
    if(c.length!==7) return c
    if(!colours.has(c)) {
      const night=c===fur?'#070e1c':c===sheen?'#192139':'#344360'
      const colour=snowTint(c,night,shade)
      colours.set(c,snowTint(colour,'#98a9ba',.29*mist))
    }
    return colours.get(c)
  }
  const stroke=paint=>(c,...points)=>paint(tint(c),...points)
  const brush=q=>({rect:stroke(q.rect),line:stroke(q.line),poly:stroke(q.poly),oval:stroke(q.oval)})
  return {...brush(p),fine:p.fine && brush(p.fine)}
}

function playmates(p,world,cat) {
  const {ctx,rect,oval,line,poly,fine}=p
  if(cat.gull) {
    const {x,y,flight,flap}=cat.gull
    ctx.save()
    ctx.globalAlpha=Math.min(1,4*(1-flight))
    ctx.translate(world.x+x,world.y+y)
    if(flight>0) {
      ctx.scale(cat.gull.landing?-.65:.65,.65)
      gull(p,-10,-10,flap)
    } else {
      for(const s of [-2,2]) line('#ffaf45',s,-4,s,0)
      poly('#626681',-6,-6,9,-7,4,-3,-4,-3)
      oval('#fff1cd',0,-5,6,3)
      oval('#a2b1c1',2,-6,4,2)
      oval('#fff5dc',-4,-9,3)
      rect('#252538',-5,-10)
      rect('#ffb344',-10,-9,4,1)
    }
    ctx.restore()
  }
  if(cat.butterfly) {
    const {x,y,wing,rest,alpha=1}=cat.butterfly
    const brush=fine??{oval,line,rect}
    ctx.save()
    if(rest>0) {
      ctx.globalAlpha=alpha*rest
      ctx.save()
      ctx.translate(world.x+x,world.y+56-.17*x)
      brush.line('#344327',-2,8,0,2,1.5)
      brush.line('#96ab55',-1,7,0,2)
      brush.line('#77923e',-1,6,3,4)
      ctx.restore()
    }
    ctx.translate(world.x+x,world.y+y)
    ctx.globalAlpha=alpha
    const spread=1.5+wing
    for(const d of [-1,1]) {
      brush.oval('#301c30',d*spread,-1,spread,3)
      brush.oval('#fa942b',d*spread,-1,Math.max(1,spread-.6),2)
      brush.oval('#ffdb52',d*1.5,2,1)
      brush.rect('#fff7ab',d*spread,-2,1,1)
      brush.line('#241e30',0,-2,d,-4,fine ? .5 : 1)
    }
    brush.line('#3d2430',0,-2,0,2,1)
    ctx.restore()
  }
}

// At island scale keep the ears, whiskers and the stripe of light on the
// curled tail on whole pixels, even when the cat is only eight pixels tall.
export function drawCoastCat(p,world,cat,time) {
  const {ctx}=p
  const coat=coatBrush(p,cat.shade??0,cat.mist??0)
  const {rect,oval,line,poly,fine}=coat
  const asleep=cat.action==='sleep', walking=cat.action==='walk' || cat.action==='jump'
  const stalk=cat.action==='stalk'
  ctx.save()
  if(cat.gull || cat.butterfly) playmates(p,world,cat)
  if(cat.stone) {
    ctx.save()
    ctx.translate(world.x+cat.stone.x,world.y+cat.stone.y)
    poly('#292939',-14,2,-9,-3,6,-3,12,1,7,3,-12,4)
    poly('#70605a',-12,1,-9,-3,6,-3,10,0)
    line('#d49859',-9,-3,5,-3)
    ctx.restore()
  }
  ctx.translate(world.x+cat.x,world.y+cat.y)
  ctx.scale(cat.dir,1)
  if(cat.action!=='jump') oval('#08091890',0,0,9,1)
  else if(cat.shadowY!=null) oval('#08091860',0,cat.shadowY,7,1)
  if(cat.roll>0) {
    rollingCat(coat,cat.roll,time)
    ctx.restore()
    return
  }
  if(cat.leaf) {
    const season=cat.leafSeason??2,wet=cat.leafWet??0
    const a=(cat.paw?8:12-wet*2)+(cat.leafDrift??0),tip=-2+wet-(cat.leafLift??0)
    const blade=['#96ba56','#579251','#b85b29'][season]
    const vein=['#e4f48e','#b7d36b','#ffb337'][season]
    line(snowTint(blade,'#374439',wet*.75),a-2,0,a+3,tip,2)
    line(vein,a,-1,a+2,tip)
    if(wet) {
      ctx.globalAlpha=wet
      rect('#d7eeee',a+1,tip,1,fine?.5:1)
      ctx.globalAlpha=1
    }
  }
  if(asleep) {
    const breath=Math.sin(time*2.35)>0.6?1:0
    oval(rim,-2,-4,6,3+breath)
    oval(fur,-2,-3,6,3+breath)
    oval('#3b3543',-3,-5-breath,3,1)
    line(fur,-8,-3,-6,0,2)
    line(fur,-6,0,2,0,2)
    line('#85492e',-7,-2,-5,-1)
    line('#d6823d',-5,-1,0,-1)
    if(!cat.tucked) rect('#ffc57a',4,0,3)
  } else if(stalk) {
    const stride=Math.round(Math.sin(time*6))
    for(const side of [-1,1]) line(fur,side*4,-3,side*(5+stride),0,2)
    oval(fur,0,-4,7,3)
    line(rim,-5,-6,2,-7)
    line(fur,-6,-5,-12,-4+stride,2)
  } else if(walking) {
    const jumping=cat.action==='jump'
    const stride=jumping?0:Math.round(2*Math.sin(time*18))
    const reach=jumping?Math.round(3*Math.sin(Math.PI*(cat.flight??.5))):0
    for(const side of [-1,1]) {
      line(sheen,side*4,-5,side*(4-stride+reach),-reach,2)
      line(fur,side*4,-5,side*(4+stride+reach),-reach,2)
    }
    line(fur,-6,-6,-10,-10+stride,2)
    oval(fur,0,-5,7,3)
    line(rim,-5,-7,2,-8)
  } else {
    const rise=cat.rise??0
    oval(fur,-1,-4-rise,5,5+rise)
    line(fur,-2,-1,-8,0,2)
    line(rim,-4,-7,-1,-9)
    rect('#efad60',3,0,2)
  }
  if(cat.paw) {
    const paw=-4+Math.round(4*(cat.press??0))+(cat.shake??0)
    line(fur,2,-7,7,paw,2)
    line(rim,7,paw,9,paw)
    if(cat.snow) rect('#eaf4ff',8,paw+1,2)
  }
  const x=walking||stalk?6:cat.tucked?2:asleep?4:2
  const y=(stalk?-6:walking?-8:cat.tucked?(asleep?-3:-8):asleep?-5:-11-(cat.rise??0))
    -Math.round(3*(cat.lookBack??0))+(cat.gaze??0)
  const turn=cat.lookBack>.2 && cat.dir>0
  if(turn) {
    ctx.save()
    ctx.translate(2*x,0)
    ctx.scale(-1,1)
  }
  oval(fur,x,y,4,3)
  poly(fur,x-4,y,x-4,y-5,x,y-2,x+3,y-5,x+4,y)
  line(rim,x-4,y-6,x-2,y-3)
  line('#ffe19b',x+3,y-6,x+3,y-2)
  rect('#b86e48',x+2,y-4)
  rect(asleep?'#ffca79':'#ffd35b',x+1,y,2)
  rect('#ffe5a0',x+4,y+1)
  rect('#bd7d55',x+4,y+2,3)
  if(turn) ctx.restore()
  if(fine) {
    const {line,oval,poly,rect}=fine
    const back=stalk?-7:walking?-8:asleep?-7-(Math.sin(time*2.35)>.6?1:0):-9
    for(let i=0;i<6;i++) {
      const v=back+(i-4)**2*.08
      line('#4c4051',i-6,v+1,i-5,v+2,.5)
      line(i%2?'#ffe5a0':'#c0774c',i-6,v,i-5,v-.25,.5)
    }
    if(!walking && !stalk && !cat.tucked) {
      line('#9e5036',-7,-.5,-2,0,.5)
      line('#ffbc65',-4,-.5,1,-1,.5)
      oval('#eb9057',4,0,1.5,.5)
    }
    if(turn) {
      ctx.translate(2*x,0)
      ctx.scale(-1,1)
    }
    poly('#764141',x-3.5,y-4,x-2,y-2,x-3.5,y-1.5)
    line('#ffcf86',x-4,y-5.5,x-2,y-3.5,.5)
    line('#c97650',x+3,y-5,x+1,y-2,.5)
    oval('#30293b',x-.75,y,2,1.75)
    if(!asleep) {
      oval('#ffb438',x+1.75,y,1,1.25)
      rect(fur,x+2,y-.75,.5,1.75)
      rect('#fff5cc',x+1.5,y-.75,.5,.5)
    } else line('#ffbb7a',x+1,y,x+2,y+.5,.5)
    for(const s of [-1,1]) line('#ffe5a0',x+3,y+1.75,x+7,y+1.5+s,.25)
  }
  if(cat.tucked) {
    line(fur,-6,-1,4,-1,3)
    line(rim,2,-1,6,-2,2)
    line('#ffcc81',5,-2,6,-3)
  }
  ctx.restore()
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
  const scale=p.density??1
  ctx.translate(cat.x*scale,cat.y*scale)
  ctx.scale(cat.dir,1)
  if(action==='tail') {
    for(let i=0;i<21;i++) {
      const y=-6+Math.sin(i*.18+time*1.6)*i*.25+i*.65
      oval(fur,i,y,2)
      rect(i>17?'#ad7653':sheen,i,y-2,1,1)
    }
    ctx.restore()
    return
  }
  if(cat.fringe!=null) {
    line('#ffc685',27,-1,18,-2-cat.fringe,2)
    line('#e4924f',18,-2-cat.fringe,11,0)
  }
  if(action!=='jump') oval('#08091880',0,0,16,2)
  const swing=Math.sin(time*1.7)
  const looking=action==='gaze'
  const tail=asleep||looking||startled?0:swing
  for(let i=0;i<17;i++) {
    const x=-8-i+Math.max(0,i-12)*0.75
    const y=asleep||startled?-3:long?-9-i*0.6+tail*i*0.25:-4+i*0.5+tail*i*0.33
    if(scale===4) {
      oval(fur,x,y,2.25)
      line(i%3?'#3a3547':'#795051',x,y-1.75,x-1.5,y-2.25,.5)
      if(i>11) line('#5c4650',x,y,x-1,y+.75,.5)
    } else {
      oval(fur,Math.round(x),Math.round(y),2)
      if(i>11) rect(sheen,x-1,y-1,2)
    }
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
    if(scale===4) {
      line('#f5c090',10,-4,17,-4,.25)
      line('#8d5350',3,-12,6,-10,.5)
      for(let i=0;i<8;i++) {
        const x=-13+i*1.5,y=-13-breath+x*x*.018
        line(i%2?'#ae6340':'#fac780',x,y,x+1,y-.5,.5)
        line('#584153',x,y+1,x+1.75,y+2,.5)
      }
      line('#f3c691',6,-7,7,-6,.5)
      line('#ffdeae',9,-6,9.75,-6.75,.5)
    }
    ctx.restore()
    return
  }
  if(long) {
    const reach=action==='jump'?Math.sin(Math.PI*(cat.flight??.5)):0
    for(const sign of [-1,1]) for(const side of [-1,1]) {
      const stride=stretch?sign*5:action==='jump'?sign*6*reach:Math.round(4*Math.sin(time*11)*side*sign)
      line(side<0?sheen:fur,sign*7,-9,sign*8+stride,-2-4*reach,3)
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
  if(cat.knead!=null) {
    for(const d of [-1,1]) {
      const y=-3+3*d*cat.knead
      line(fur,4+4*d,-9,6+4*d,y,3)
      oval('#ad7054',7+4*d,y,2,1)
    }
  }
  if(cat.paw) {
    line(fur,6,-8,14,-3,3)
    oval(fur,15,-2,3,2)
    line(rim,14,-3,17,-2)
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
  if(scale===4) {
    const y=long?-14:startled?-9-breath:-13
    for(let j=0;j<7;j++) {
      const u=-8+j*.5,v=y+j*1.25
      line(j%2?'#383044':'#544253',u,v,u+2,v+1,.5)
      line('#262639',u+2,v-1,u+4,v,.75)
    }
    if(!long && !startled) {
      line('#5c4450',4,-9,4.5,-1,.5)
      oval('#d38755',7,-.5,1.75,.5)
      for(let j=0;j<3;j++) rect('#74464a',6+j,-.5,.25,.75)
    }
  }
  ctx.translate(hx*scale,hy*scale)
  for(const s of [-1,1]) {
    const ear=cat.ears!=null?-10-Math.round(4*cat.ears):alert?-12:-10+(s===1 && time%6<0.24?2:0)
    poly(fur,s*8,0,s*8,ear,s,-4)
    const cool=cat.sill && s===1
    line(cool?'#add5e9':rim,s*8,ear,s*3,-5)
    if(!away) poly('#855348',s*6,-3,s*7,ear+3,s*3,-4)
    if(scale===4) {
      line(cool?'#d5ecfa':'#ffe4a3',s*8,ear,s*5,ear+3,.5)
      for(let j=0;j<4;j++) line(away?sheen:'#db9564',s*(7-j*.5),ear+2+j,s*(6-j*.5),ear+4+j,.5)
      for(let j=0;j<3;j++) line('#494056',s*7,j-1,s*8.75,j+.5,.5)
    }
  }
  oval(fur,0,0,8,6)
  rect(cat.sill?'#90b8cd':rim,-3,-6,7)
  line('#c18041',-8,-2,-7,2)
  if(away) {
    line(sheen,-5,2,-1,4)
    rect(sheen,2,2,4)
    if(scale===4) for(const side of [-1,1]) {
      for(let j=0;j<4;j++) line('#41374b',side*(1+j),-5,side*(3+j),-3+j*.5,.5)
      line('#ac7661',side*6,2,side*10,1,.25)
      line('#d0a489',side*5,2,side*10,3.5,.25)
    }
  }
  if(!away) {
    for(const x of [-3,4]) {
      const eyeY=lift>1?-2:-1
      rect(blink||grooming?'#805a39':'#ffd35b',x,eyeY,3,blink||grooming?1:alert?3:2)
      if(!blink) rect(fur,x+1+Math.sign(turn),eyeY,1,alert?2:1)
    }
    rect('#c0836a',2,2,2)
    for(const s of [-1,1]) line('#b99b80',5*s,2,10*s,3)
    if(scale===4) for(const s of [-1,1]) {
      const y=lift>1?-2:-1,x=s<0?-3:4
      line('#bd7957',x-.5,y+.5,x+.5,y-.5,.5)
      line('#95624c',x+2,y-.5,x+3,y+.5,.5)
      line('#604151',2.75,3,2.75+s*1.5,4,.5)
      if(!blink && !grooming) rect('#ffe173',x,y+1,.5,alert?2:1)
      line('#efc7a2',s*5,2,s*11,1,.25)
      line('#c29d85',s*5,3,s*10,5,.25)
      if(!blink && !grooming) rect('#fff9ce',s<0?-3:4,lift>1?-2:-1,.75,.5)
    }
    if(grooming) {
      line(fur,1,13,5,6,3)
      oval('#d7a47a',6,5,2)
    }
  }
  ctx.restore()
}
