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

const route=['hearth','rug','chair','desk','sill','desk','chair','rug']

// Travel between named supports so changing the viewport never restarts a nap.
export function createCat() {
  let index=4, elapsed=0, previous=0, rest=10
  return ({time,rain,sky},layout)=>{
    elapsed+=time-previous
    previous=time
    const travel=()=>['rug','hearth'].includes(route[index]) && ['rug','hearth'].includes(route[(index+1)%route.length]) ? 2.4 : 0.72
    while(elapsed>=rest+travel()) {
      elapsed-=rest+travel()
      index=(index+1)%route.length
      const warmth=1-sky.daylight
      rest=[14+9*rain+6*warmth,0.8,5,1.3,9+8*sky.daylight,1.2,12+4*rain,0.6][index]
    }
    const place=route[index]
    const [x,y]=position(place,layout)
    const [a,b]=position(route[(index+1)%route.length],layout)
    const dir=a<x?-1:1
    const t=Math.max(0,(elapsed-rest)/travel())
    if(t>0) {
      const leap=y!==b
      return {x:Math.round(x+(a-x)*t),y:Math.round(y+(b-y)*t-(leap?16*Math.sin(t*Math.PI):0)),
        dir,action:leap?'jump':'walk'}
    }
    let action='sit'
    if(place==='sill') action='watch'
    if(index===2 && elapsed<3) action='wash'
    if(index===0 || index===6) {
      if(elapsed>rest-1.6) action='stretch'
      else if(elapsed>1.3 && !(rain>0.6 && elapsed<3.6)) action='sleep'
    }
    return {x,y,dir,action}
  }
}

export function drawCat(p,cat,time) {
  const {rect,oval,line,poly,ctx}=p
  const {action}=cat
  const asleep=action==='sleep', away=action==='watch'
  const stretch=action==='stretch', moving=action==='walk'||action==='jump'
  const long=moving||stretch
  const breath=Math.round(Math.sin(time*2.35)*0.63)
  const blink=time%4.7>4.51
  ctx.save()
  ctx.translate(cat.x,cat.y)
  ctx.scale(cat.dir,1)
  oval('#08091880',0,0,16,2)
  const swing=Math.sin(time*1.7)
  const tail=asleep?0:swing
  for(let i=0;i<17;i++) {
    const x=-8-i+Math.max(0,i-12)*0.75
    const y=asleep?-3:long?-9-i*0.6+tail*i*0.25:-4+i*0.5+tail*i*0.33
    oval(fur,Math.round(x),Math.round(y),2)
    if(i>11) rect(sheen,x-1,y-1,2)
  }
  if(asleep) {
    oval(rim,-1,-6,15,7+breath)
    oval(fur,-1,-5,15,7+breath)
    oval(sheen,-6,-9,6,2)
    // Firelight along the sleeping cat's back, ears and curled tail.
    line('#d97932',-13,-10-breath,-6,-13-breath)
    line('#ffbe60',-6,-13-breath,1,-13-breath)
    line('#9a5536',-14,-3,-5,-1)
    line('#ce7c47',-5,-1,4,-2)
    line(sheen,-10,-4,2,-4,2)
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
  } else {
    oval(rim,0,-9,10,10)
    oval(fur,0,-9,10,10)
    oval(fur,1,-13,8,10)
    oval(sheen,-4,-7,5,6)
    rect(fur,4,-9,4,9)
    rect('#ce9062',6,-1,3)
  }
  const grooming=action==='wash'
  const hx=long?12:away?0:4
  const hy=stretch?-7:moving?-14:grooming?-18+Math.round(swing*2):-23+breath
  ctx.translate(hx,hy)
  for(const s of [-1,1]) {
    const ear=-10+(s===1 && time%6<0.24?2:0)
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
      rect(blink||grooming?'#805a39':'#ffd35b',x,-1,3,blink||grooming?1:2)
      if(!blink) rect(fur,x+1,-1)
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
