import { flowerHead } from './foliage.js'
import { random } from './pixels.js'
import { snowTint } from './winter.js'

// The scallops face different ways but the raised ribs always catch
// the light on the left. A darker lip shows beneath the fan.
export function scallop(p,x,y,tilt,rose=false) {
  const {oval,line,rect}=p
  const shade=rose?'#ad4851':'#bb6540',body=rose?'#f58776':'#ffb970'
  const rim=rose?'#ffd3ab':'#fff2c2'
  const a=x-tilt*1.5,b=y+1.5
  oval('#7b493d88',x+.75,y+1,3.5,1.5)
  oval('#723a38',x,y+.25,3,1.75)
  line('#6c3933',a-.75,b,a+1,b,.75)
  for(let i=-3;i<=3;i++) {
    const u=x+i*.85,v=y-2.25+i*i*.16+tilt*i*.35
    line('#793937',a,b,u,v,1)
    line(body,a,b-.25,u,v,.75)
    if(p.fine) {
      line(shade,a,b,u,v+.75,.25)
      line(rim,a-.25,b-.5,u-.25,v,.25)
      rect('#fff4d5',u,v,.5,.5)
    } else if(i%2) line(rim,a,b-1,u,v,1)
  }
  rect(rim,a-.5,b-.5,1.5,.5)
}

// A forked branch, worn smooth above the water and dark at the broken end.
export function driftwood(p,x,y,snow) {
  const {line,oval,poly,rect}=p
  const light=snowTint('#ffe0a2','#f8fcff',snow)
  const grain=snowTint('#cb915d','#c2d2d6',snow)
  line('#603c3a55',x,y,x+18,y-5,3.5)
  for(const [a,b,u,v] of [[4,-1,5,-5],[5,-5,3,-7],[12,-3,19,-2],[16,-4,21,-7]]) {
    line('#633c32',x+a,y+b,x+u,y+v,1.5)
    line(grain,x+a,y+b,x+u,y+v,1)
    line(light,x+a,y+b,x+u,y+v,.5)
  }
  poly('#573532',x-1,y,x+9,y-4,x+17,y-5,x+18,y-3,x+10,y-1,x+1,y+3,x-1,y+2)
  line('#91533b',x,y,x+9,y-3.5,2.25)
  line(grain,x,y,x+9,y-3.5,1.5)
  line(grain,x+9,y-3.5,x+16,y-4.5,1.5)
  line(light,x,y,x+9,y-3.75,.75)
  line(light,x+9,y-3.75,x+16,y-4.75,.5)
  oval('#583430',x,y+1,1.25,1.5)
  oval('#e3ab6c',x-.25,y+.75,.75,1)
  if(p.fine) {
    line('#8d563a',x+2,y+.5,x+7,y-1.5,.25)
    line('#784734',x+12,y-3,x+16,y-4,.25)
    rect('#764134',x-.5,y+.5,.5,.75)
    oval('#7b4734',x+9,y-2.75,1,.5)
    rect(light,x+8.5,y-3,1,.5)
  }
}

export function tracks(p,h,drop,snow,dryLine,waterline) {
  const {line}=p
  for(let i=0;i<11;i++) {
    const x=20+i*4.25,y=42-4*Math.sin(i*.48)+(i%2?1:-1)
    if(x+2.5>waterline(y-1,h,drop)) break
    const wet=x>dryLine(y,h)
    const dark=wet?'#513d3c':snowTint('#965536','#849bae',snow)
    const light=wet?'#dcab7b':snowTint('#ffdf9a','#ffffff',snow)
    const slope=-.5*Math.cos(i*.48)
    for(const d of [-1,0,1]) {
      const a=x+(d?1.25:2)-d*slope,b=y+d+slope*1.5
      line(light,x,y+.5,a,b+.5,.5)
      line(dark,x,y,a,b,.5)
    }
  }
}

// Little pin cushions of sea thrift tucked into the swaying marram.
export function thrift(p,x,y,sway,snow,season) {
  const {line,oval,rect}=p,r=random(743+x)
  const pink=season<2?'#f89291':'#ce9458'
  for(let i=0;i<5;i++) {
    const a=x+r(-16,16)/4+sway,b=y-r(12,36)/4
    line('#34402d',x+i-2,y,a,b,.75)
    line('#b6bd62',x+i-2,y,a,b,.25)
    if(p.fine) {
      p.fine.line('#8da358',x+i-2,y,x+i-4,y-2.5,.5)
      flowerHead(p.fine,a,b-.25,season,snowTint(pink,'#9b9d92',snow),1.375)
      continue
    }
    oval('#55373d',a,b,1.25,1)
    oval(snowTint(pink,'#9b9d92',snow),a,b-.5,1,.75)
    rect(snowTint('#ffe7b0','#ffffff',snow),a-.75,b-1,.75,.75)
  }
}
