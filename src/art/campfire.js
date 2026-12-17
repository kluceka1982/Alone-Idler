const ink = '#11192a'

// A sheltered patch of bare stone on the sloping foreground cliff.
function ledge({poly,line,oval,rect},lit,snow) {
  poly(ink,-20,0,-12,-6,32,-7,39,0,31,9,21,14,7,13,-4,12,-15,8)
  poly('#353c49',-18,2,33,1,29,7,9,5,-4,10,-14,7)
  poly('#50515a',-16,3,-4,4,-7,9,-14,7)
  poly('#262e3e',1,5,18,3,14,7,5,6,-3,10)
  poly(snow?'#abbfcb':'#666259',-20,0,-12,-6,32,-7,37,0,25,4,0,6,-14,4)
  line(snow?'#e7eef4':'#999079',-15,4,1,6)
  line('#353a44',17,2,13,4)
  rect('#252f3b',10,6,3)
  poly('#44434b',0,6,33,3,26,10,19,13,6,11)
  poly(snow?'#abbfcb':'#746454',0,5,28,2,31,6,20,10,6,9)
  line(lit?'#d59657':'#948975',5,9,18,10)
  oval(lit?'#8f5431':'#3e4148',0,0,16,5)
  oval(ink,0,0,12,4)
  for(const [x,y] of [[-11,0],[-8,-3],[0,-4],[8,-3],[11,0],[-8,2],[-3,4],[4,4],[9,2]]) {
    oval(ink,x,y,3,2)
    oval('#53535b',x,y,2,1)
    line(lit?'#ffa247':'#929599',x-1,y-1,x+1,y-1)
  }
}

// A broad, flat seat just below the keeper's coat, with the lit face to the left.
function seat({poly,oval,line,rect},lit,snow) {
  oval('#13192ba6',28,2,12,2)
  poly(ink,17,1,18,-5,22,-8,32,-9,37,-5,39,1,34,4,22,4)
  poly('#404051',18,0,20,-5,35,-5,37,0,33,3,23,3)
  poly(lit?'#9c6244':'#646171',18,0,20,-5,29,-5,26,2,22,2)
  poly(lit?'#e39652':'#928c88',18,0,20,-5,23,-4,20,1)
  poly(snow?'#bbccda':'#88828a',19,-5,23,-7,32,-8,36,-5,30,-4,22,-4)
  line(lit?'#ffd88c':'#b0a399',20,-5,30,-5)
  line('#292e3d',31,-3,29,1)
  rect('#736474',33,-3,2)
  rect('#b9a489',32,-6,2)
}

function logs({line,oval},lit) {
  for(const side of [-1,1]) {
    const x=side*6
    line(ink,x-2,-2,-x/2-2,-9,4)
    line('#683c2b',x-1,-2,-x/2-1,-9,3)
    line(lit?'#ff8b28':'#956442',x,-2,-x/2,-9)
    oval(ink,x,0,2,2)
    oval(lit?'#e78a3e':'#ac784d',x,0,1,1)
  }
}

// Flame tips lean further with each gust. The base stays rooted in the coals.
export function fire(p,time,wind) {
  const {rect,oval,glow} = p
  const pulse = Math.sin(time*8)+Math.sin(time*13)
  glow(0,-7,28+2*pulse,'#ff66189c')
  oval('#ff4818',0,0,8,2)
  logs(p,true)
  for (const [x,height,phase] of [[-5,13,2],[5,11,4],[0,19,0]]) {
    const h = Math.round(height+2*Math.sin(time*9+phase)+1.5*Math.sin(time*17-phase))
    for(let i=0;i<h;i++) {
      const u=i/h
      const bend=u*(wind*6+Math.sin(time*7+phase-i*0.42)*2)
      const width=Math.round((1-u)*(x?3:5))
      rect(u>0.72?'#ff5b1d':'#ff9222',x+bend-width,-2-i,width*2+1)
      if(width>0) rect(u<0.35?'#fff5b0':'#ffda48',x+bend-width+1,-2-i,width*2-1)
    }
  }
  if(time) for(let i=0;i<8;i++) {
    const u=(time*(0.6+i*0.07)+i*0.37)%1
    const x=(i%3-1)*5+wind*19*u+Math.sin(i+u*7)*2
    rect(u<0.55?'#ffe57d':u<0.8?'#ff952e':'#ff77185e',x,-10-u*(18+i*2),1,u<0.35?2:1)
  }
}

export function drawCamp(p,world,frame) {
  const {fire:lit,wind,snowCover}=frame
  const time=frame.motion ? frame.time : 0
  const {x,y}=world.layout.camp
  p.ctx.save()
  p.ctx.translate(world.x+x,world.y+y)
  ledge(p,lit,snowCover>0.3)
  seat(p,lit,snowCover>0.3)
  if(lit) {
    p.glow(0,-4,43,'#ff8a253e')
    if(time) for(let i=0;i<6;i++) {
      const u=(time*0.45+i/6)%1
      const drift=wind*(6+u*34)+Math.sin(7*u+i)*2
      p.oval(u<0.5?'#c5bfbd33':'#d6dbed15',drift,-16-31*u,2+Math.floor(u*4),2)
    }
    fire(p,time,wind)
  } else logs(p,false)
  p.ctx.restore()
}
