import { tasks } from '../game/rules.js'
import { LAMP_Y } from './anchors.js'

const ink='#101626'
const oilskin='#cf7225'
const edge='#ffcb59'

export function keeperPose(state,layout,time) {
  const task=state.task
  const phase=task && state.motion ? state.progress/(1000*tasks[task].seconds) : 0.45
  const breath=Math.round(Math.sin(time*2.35)*0.65)
  if(task==='fish') {
    const cast=Math.min(1,phase/0.16)
    const reel=Math.max(0,(phase-0.8)/0.2)
    const reach=cast*(1-reel)
    return { task,phase,breath,x:layout.end+18,y:85,cast,reel,reach }
  }
  if(task==='light') return { task,phase,breath,x:18,y:LAMP_Y+15 }
  if(task==='wood') return { task,phase,breath,x:42,y:19 }
  return { task,phase,breath,x:Math.round(-71*(layout.compact?0.78:1)),y:19 }
}

function fishing(p,pose,{time,wind,swell}) {
  const {cast,reel,reach}=pose
  const {rect,line,oval}=p
  const hand=-9, grip=-12+pose.breath
  const tipX=Math.round(-12-27*reach+12*(1-cast))
  const tipY=Math.round(-44+19*reach+pose.breath)
  const floatX=Math.round(-12-39*reach+2*wind)
  const floatY=Math.round(-24+45*reach-24*Math.sin(Math.PI*cast)-swell*2)
  const midX=Math.round((tipX+hand)/2), midY=Math.round((tipY+grip)/2)-3
  line(ink,hand+3,grip+3,midX,midY,2)
  line('#c39458',hand+3,grip+3,midX,midY)
  line('#edbc74',midX,midY,tipX,tipY)
  const sag=Math.round((tipY+floatY)/2)
  const bow=Math.round((tipX+floatX)/2+wind*3)
  line('#fff0bcaa',tipX,tipY,bow,sag)
  line('#fff0bcaa',bow,sag,floatX,floatY)
  if(cast===1 && reel===0) {
    const r=3+Math.floor((time*4)%6)
    rect('#acd9ef97',floatX-r,floatY+1,3)
    rect('#acd9ef97',floatX+r-2,floatY+1,3)
    rect('#ff984b88',floatX-1,floatY+3,3)
  }
  rect(ink,floatX-2,floatY-4,5,5)
  rect('#fff4bb',floatX-1,floatY-4,3,2)
  rect('#ff4925',floatX-1,floatY-2,3,2)
  if(reel>0.12) {
    const flip=Math.round(Math.sin(time*15)*2)
    oval('#273149',floatX,floatY+6,3,5)
    oval('#b3d5ce',floatX,floatY+6,2,4)
    rect(ink,floatX-1,floatY+4)
    p.poly('#88a9aa',floatX,floatY+8,floatX-3+flip,floatY+13,floatX+4+flip,floatY+13)
  }
}

export function drawKeeper(p,world,frame,pose) {
  const {rect,line,oval,poly,ctx}=p
  const {task,phase,breath}=pose
  const seated=!task || task==='fish'
  const head=(seated?-19:-24)+breath
  ctx.save()
  ctx.translate(world.x+pose.x,world.y+pose.y)
  oval('#080d1a96',0,0,10,2)
  if(task==='fish') {
    rect(ink,-3,-8,12,9)
    rect('#965435',-2,-7,10,6)
    rect('#e29952',-2,-7,10)
    rect('#4e3130',2,-6,2,6)
    fishing(p,pose,frame)
  }
  if(seated) {
    rect(ink,-9,-10,14,5)
    rect(ink,-9,-8,5,8)
    rect(ink,-12,-2,7,3)
    rect('#445168',-8,-9,10,2)
  } else {
    for(const x of [-5,2]) {
      rect(ink,x,-11,5,11)
      rect('#43475a',x+1,-10,2,7)
      rect(ink,x-2,-2,6,2)
    }
  }
  // Waxed coat, scarf, beard and sou'wester.
  poly(ink,-5,head+3,4,head+2,8,-6,-6,-6)
  poly(oilskin,-4,head+4,3,head+3,6,-8,-4,-8)
  rect('#90402a',3,head+6,2,6)
  rect(edge,0,head+4,4,2)
  oval(ink,-1,head,5,5)
  rect('#da9052',-6,head-1,5,4)
  rect('#f6c580',-7,head+1,3,2)
  rect(ink,-5,head,2)
  rect('#dac4a4',-6,head+3,5,2)
  rect('#8c7567',-3,head+2,3,2)
  oval(ink,-1,head-4,5,3)
  oval(oilskin,-1,head-4,4,2)
  rect(edge,-4,head-6,5)
  rect(ink,-9,head-3,16,3)
  rect(edge,-8,head-3,14)
  let handX=-9, handY=-12+breath
  if(task==='wood') {
    const swing=(1-Math.cos(phase*Math.PI*4))/2
    rect(ink,-19,-7,11,8)
    rect('#825039',-18,-6,9,6)
    oval('#d1965a',-14,-7,5,2)
    handY=Math.round(-24+swing*13)
    const endY=Math.round(-33+swing*25)
    line('#d59856',handX+3,handY,-15,endY,2)
    rect(ink,-18,endY-2,7,5)
    rect('#b1bdbe',-17,endY,5,2)
  } else if(task==='light') {
    handY=-15+Math.round(Math.sin(phase*Math.PI*8)*5)
    rect('#fff1bd',handX-3,handY-3,5,6)
    p.glow(handX,handY,12,'#ffb73a80')
  } else if(!task) handY=-9
  line(ink,0,head+6,handX,handY,5)
  line('#ee9635',0,head+6,handX+1,handY,3)
  rect('#ffc382',handX,handY,2,3)
  ctx.restore()
}
