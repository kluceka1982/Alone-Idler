import { random } from './pixels.js'

// Coordinates relative to the centre of the 68 × 68 sky sprite. The same
// terrain lies under both crescents, including the low, raking light at
// the terminator. Keep the relief within the illuminated silhouette.
const basins=[
  [-4,-4,4,3.3],[-1,-5.5,2.4,2.7],[-7.5,-1,2.5,4],
  [-5,1.5,2.7,1.6],[3.25,-3,2.2,2.4],[5,.25,3,2.25],
  [8.25,-2,1.35,1.6],[1.5,1.75,1.3,1.1],[-3,5,2.25,1.4],
]
const craters=[
  [-4.25,-2.5,1.15],[1.5,-7.75,1.1],[6.5,-5.75,.65],
  [-7.25,4,1.3],[-5,6.5,.5],[2,4.25,.625],[3.5,7.25,1.5],
  [7.75,3.5,.75],[-1.75,8.5,.55],[-9,-4,.75],[.5,-.5,.65],
]

function moonRock(x,y,r,grain,edge,side) {
  let tone=0
  for(const [a,b,w,h] of basins) {
    const d=((x-a)/w)**2+((y-b)/h)**2
    tone=Math.max(tone,1.4-d+grain*.38)
  }
  const ripple=Math.cos(x*1.6+y)*.12+Math.sin(y*2.7-x)*.13
  let colour=tone+ripple>1?'#abb0ac':tone+ripple>.66?'#c5c6b3':
    tone+ripple>.32?'#e1d9b8':grain+ripple>.7?'#fff9d8':'#fff1c8'
  if(edge<1.6 || r>108) colour=tone>.5?'#b9aa94':'#f4d39e'
  for(const [a,b,size] of craters) {
    const u=(x-a)/size,v=(y-b)/size
    const d=u*u+v*v+((u*a+v*b)/11)**2+grain*.14
    if(d>1.35) {
      if(size>=1.15 && d<6 && Math.cos(9*Math.atan2(u,v)+a)+grain*.22>1)
        colour='#fff8d9'
      continue
    }
    const lit=u*side+v*.78
    if(d>.77) colour=lit<0?'#ffffea':'#ddcea8'
    else colour=lit>.35?'#f8eaca':lit+.5-d>0?'#d7ccb0':'#adab9e'
  }
  if(edge<.4) return '#ceab80'
  return r>127?'#ffe4a3':colour
}

function photosphere(x,y,r,grain) {
  // Shallow arcs of hotter gas break up the darker, golden limb.
  const band=Math.sin(y*2+x*.53+Math.cos(x*.85))+.42*Math.cos(x*2.1-y*1.8)
  const heat=r+y*2.3+band*6+grain*5
  if(r>128) return '#ffb459'
  if(r>120) return '#ffd477'
  if(heat>111) return '#ffe083'
  if(heat>87) return '#ffe999'
  if(heat>61) return '#fff2ae'
  return heat>32?'#fff8c5':'#fffddb'
}

export function discDetail(p,moon,phase,offset) {
  const rand=random(992)
  p.glow(34,34,moon?21:28,moon?'#b4d7ff47':'#ffb42991')
  if(!moon) {
    // Narrow, uneven rays sit behind the disc and taper into the aureole.
    for(let i=0;i<64;i++) {
      const a=i*Math.PI/32+rand(-2,2)*.012
      const len=rand(13,17)+(i%8===0?6:0)
      const u=Math.cos(a),v=Math.sin(a)
      p.line('#ffdc7726',34+u*11,34+v*11,34+u*len,34+v*len)
      p.line('#fff5b33a',34+u*11,34+v*11,34+u*13,34+v*13,.5)
    }
    p.rect('#fff1aa48',7,34,54,.25)
    p.rect('#ffe89759',13,33.75,42,.75)
  }
  for(let j=-47;j<47;j++) for(let i=-47;i<47;i++) {
    const x=(i+.5)/4,y=(j+.5)/4,r=x*x+y*y
    if(r>135) continue
    const grain=rand(-100,100)/100
    const edge=moon && phase!==3?Math.hypot(x-offset,y+4)-Math.sqrt(115):Infinity
    if(edge<=0) continue
    const colour=moon?moonRock(x,y,r,grain,edge,phase===2?-1:1):photosphere(x,y,r,grain)
    p.rect(colour,34+i/4,34+j/4)
  }
}

// Also used for the telescope and for named constellations. Only rect is
// needed so the glass panes can project a point without flattening its rays.
export function starlight(p,x,y,colour,bright,pulse=1,scale=1) {
  const rect=scale===1?p.rect:(c,a,b,w,h)=>p.rect(c,x+(a-x)*scale,y+(b-y)*scale,w*scale,h*scale)
  const cool=colour==='#9ea4e2' || colour==='#d3f0ff' || colour==='#b0e2f9'
  const rim=cool?'#9eceff80':'#ffe6b57d'
  if(!bright) {
    rect(colour,x,y,.75,.5)
    rect(colour,x+.25,y-.25,.25,1)
    return
  }
  const arm=1.25+pulse
  rect(cool?'#68acfc27':'#ffbb6f24',x-1,y-1,2.75,2.75)
  rect(rim,x-arm,y+.25,2*arm+.75,.25)
  rect(rim,x+.25,y-arm-.5,.25,2*arm+1.75)
  rect(colour,x-.75,y,2.25,.75)
  rect(colour,x,y-1,.75,2.75)
  rect('#fffefa',x,y,.75,.75)
  rect('#ffffffb5',x+.25,y-.5,.25,1.75)
}
