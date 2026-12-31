import { random } from './pixels.js'

const ink='#100f1a', gold='#ffc963', ivory='#fff4c2'

// The keystone, reveal and sill are drawn on the quarter-pixel grid.
// Coordinates are relative to the spring line of the arch.
export function lanternWindow(p,x,y,lit=true) {
  const {ctx,rect,oval,line,poly,glow}=p
  const rand=random(413+x)
  ctx.save()
  ctx.translate(x,y)
  oval('#37262a',1,2,27,29)
  rect('#40272b',-26,0,55,43)
  oval(ink,0,0,20,21)
  rect(ink,-20,0,41,38)
  const shades=['#f5d6a0','#d3ad80','#e5c08d','#c1966f','#a88162','#846454']
  for(let i=-25;i<=25;i++) {
    for(let j=-26;j<38;j++) {
      const r=Math.hypot(i,Math.min(j,0))
      if(r<17 || r>25.8) continue
      const angle=Math.atan2(i,-j)
      const block=j<0?Math.round(angle*12/Math.PI):Math.floor(j/13)
      const shade=(i>0?2:0)+Math.abs(block)%3
      rect(shades[shade],i,j)
      if(r<19.5) rect(i<0?'#52332c':'#855033',i,j)
      if(r>24.4) rect(i<0?ivory:'#ca975e',i,j)
      if(j>=0 && j%13===0) rect('#52372e',i,j)
      if(j>=0 && j%13===1) rect('#ffe5a0',i,j)
      if(!rand(0,24)) rect(rand()?'#54302080':'#fff3c788',i,j)
    }
  }
  for(let k=-5.5;k<6;k++) {
    const a=k*Math.PI/12
    const sx=Math.sin(a), sy=-Math.cos(a)
    line('#664031',sx*18,sy*18,sx*26,sy*26)
    line('#ffdf9c',sx*20-1,sy*20,sx*24-1,sy*24)
  }
  poly('#684330',-6,-30,6,-30,3,-17,-3,-17)
  poly('#f4d197',-5,-29,5,-29,2,-19,-2,-19)
  rect(ivory,-5,-29,10)
  rect('#b47c4c',-1,-26,3,4)
  // Recessed leaded glass with a warm return along the stone reveal.
  for(const s of [-1,1]) {
    rect(s===1?'#b16b35':'#392327',s*15-1,-4,2,41)
    rect('#efb261',s*13,1,1,34)
  }
  oval('#98421c',0,0,11,12)
  rect('#a55121',-11,0,23,35)
  for(let i=-9;i<=9;i++) {
    const top=-Math.floor(Math.sqrt(81-i*i))
    rect(i<0?'#ffda74':'#ffb239',i,top,1,33-top)
    if(i< -2) rect(ivory,i,top+2,1,25-top)
  }
  for(const b of [0,11,22,33]) {
    rect('#502321',-11,b,23,3)
    rect('#e27727',-9,b+3,19)
    if(b<33) line('#fff9dc',4,b+5,7,b+8)
  }
  rect('#421b1a',-1,-12,3,47)
  rect('#ffeb92',-2,-7,1,40)
  for(const s of [-1,1]) {
    rect('#512e2c',s*13,1,1,34)
    for(const y of [2,13,24]) {
      const u=s<0?-9:2
      rect('#c36320',u,y,8)
      rect('#ffe998',u,y+1,8)
      rect('#f5952a',u+7,y+1,1,7)
      rect('#763c27',u-1,y+8,9)
      if(s<0 && y<20) line('#fff7d5',u+1,y+6,u+5,y+2)
      rect('#fff7d5',u+2,y+2,1,2)
    }
    for(const y of [5,18,31]) {
      rect('#472f2d8e',s*22-2,y,4)
      rect('#ffe8b7',s*22-1,y+1,3)
      rect('#604642',s*22,y+2)
    }
    line('#793c25',0,0,s*7,-7,2)
    line('#ffdb80',0,-2,s*6,-8)
  }
  rect('#6b391d',-1,1,2,33)
  rect(ink,-29,37,59,9)
  rect('#966448',-28,38,57,5)
  rect('#deb581',-27,38,48,3)
  rect('#ffe49c',-28,38,39)
  for(const i of [-20,15]) {
    poly('#523638',i,46,i+7,46,i+4,52,i+1,52)
    rect('#af7350',i,46,5,2)
  }
  rect('#502f2c',-24,42,49)
  for(let j=-24;j<24;j+=8) {
    rect('#654735',j,39,2,2)
    rect('#ffe6ae',j+1,41,3)
  }
  if(lit) glow(0,9,47,'#ffa53149')
  else {
    oval('#25354d',0,0,11,12)
    rect('#25354d',-11,0,23,35)
    for(const a of [-9,2]) for(const b of [3,14,25]) {
      rect('#405770',a,b,8,8)
      line('#7794a7',a+1,b+4,a+4,b+1)
    }
  }
  ctx.restore()
}

function oilLamp(p,x,metal) {
  const {rect,oval,line}=p
  // Leave the wick open for the original animated flame and its reflections.
  for(const s of [-1,1]) {
    const edge=s<0?'#fff6bc':'#ffcf71'
    let last=16
    for(let y=-207;y<=-105;y++) {
      const t=Math.max(0,Math.min(1,(y+174)/52))
      const r=Math.round(16+19*(t*t*(3-2*t))-Math.max(0,y+122)*.36)
      line(edge,x+last*s,y-1,x+r*s,y,2)
      rect('#f1ac5480',x+(r-3)*s,y)
      if(y%44< -16) rect('#ffefacb0',x+(r-6)*s,y)
      last=r
    }
    line('#ffeabc',x+11*s,-199,x+11*s,-187)
    line('#fff5cc',x+26*s,-129,x+26*s,-117,2)
  }
  oval('#e3a34c',x,-208,22,4)
  oval('#6d3926',x,-208,18,3)
  oval('#cd8e4a',x,-207,15,1)
  rect(ivory,x-16,-211,25)
  oval('#2d1724',x,-11,53,10)
  for(const [y,r,h] of [[-16,51,11],[-23,38,8],[-29,23,5],[-40,12,13],[-49,21,6],[-73,43,23],[-93,45,6]]) {
    metal(p,x,y,r,h)
    rect('#ffe889',x-r+4,y,Math.round(r*.68))
    rect('#653220',x+1,y+1,Math.round(r*.82))
    rect('#ffe49c',x+Math.round(r*.62),y-2,3,3)
    rect('#542514',x-Math.floor(r*.42),y+h-2,Math.floor(r*.84))
  }
  for(let i=-36;i<37;i+=4) {
    const y=-71+Math.round(6*(1-(i/38)**2))
    rect('#371c20',x+i,y,3,2)
    rect(gold,x+i,y,2)
    rect('#fff7a4',x+i,y+2)
  }
  rect(ink,x-31,-108,63,11)
  for(let i=-29;i<=29;i+=5) {
    rect('#b16a29',x+i,-106,3,7)
    rect(gold,x+i,-106,1,6)
  }
  rect(ivory,x-30,-108,60)
  rect('#4b2824',x+39,-80,13,6)
  rect(gold,x+40,-80,11)
  oval(ink,x+52,-77,6)
  oval('#c27a2d',x+52,-77,4)
  rect(ivory,x+50,-80,3,2)
}

function openBook({rect,line,poly}) {
  const rand=random(226)
  for(const s of [-1,1]) {
    poly(ink,0,-62,s*88,-69,s*111,6,0,8)
    poly('#822d23',0,-60,s*86,-67,s*108,4,0,6)
    const bend=i=>Math.round(12*Math.sin(i/33))
    for(let i=0;i<104;i++) {
      const bottom=-bend(i), first=Math.max(bottom-62,(i-104)*4)
      const color=i<4?'#a45730':i<9?'#d59552':i<16?'#efc67d':i<22?'#f4d499':'#ffe6b4'
      rect(color,s*i,first,1,bottom-first+1)
      rect(ivory,s*i,first,1,2)
      for(let j=0;j<6;j++) rect(j%2?'#ffdc93':'#95532f',s*i,bottom+j)
      if(i>10 && i<76) rect('#af5b3c',s*i,bottom-56)
    }
    for(let row=0;row<8;row++) {
      const end=row===7?rand(46,66):rand(72,79)+row*2
      for(let i=row<2?26:12;i<end;) {
        const word=rand(4,13)
        for(let j=0;j<word;j++,i++) {
          const y=-47+row*6-bend(i)
          const h=rand(1,4)
          rect('#573021',s*i,y-h,1,h)
          if(rand(0,5)===0) rect('#a04b27',s*i,y,1,2)
        }
        i+=rand(3,5)
      }
    }
    const a=s*17
    rect('#8a2922',a-5,-56,11,12)
    rect('#ffdc94',a-3,-54,7,8)
    line('#9a2c25',a,-54,a+2,-47,2)
    line('#9a2c25',a,-54,a-2,-47)
    line('#ffeba5',s*3,-58,s*3,-4)
  }
  rect('#5c3023',-1,-60,3,62)
  rect('#711c23',0,-5,9,57)
  rect('#bd302a',2,-5,5,55)
  rect('#ff955d',2,-5,1,39)
  poly('#9c261d',0,48,8,48,9,56,4,52,0,56)
}

export const clearsDesk=action=>['paint','record','rigging'].includes(action)

export function writingTable(p,span,metal,action) {
  const {rect,oval,line}=p
  const rand=random(651)
  for(let a=-88;a<span*4+32;a+=rand(32,57)) {
    const y=rand(8,19)
    line('#471f21',a,y,a+18,y-3)
    line('#e4924c',a,y+1,a+18,y-2)
    line('#572728',a+17,y-3,a+32,y-1)
  }
  oilLamp(p,span*4,metal)
  if(clearsDesk(action)) return
  openBook(p)
  if(action==='write') return
  rect(ink,110,-35,46,35)
  rect('#343341',114,-33,38,29)
  rect('#0f1524',124,-30,19,25)
  rect('#eec27f',117,-30,2,20)
  rect(ivory,117,-28,6,4)
  rect('#de9b49',146,-21,2,12)
  metal(p,132,-39,20,6)
  oval(ink,132,-43,14,2)
  // In the narrow room the existing quill already touches the lamp.
  if(span<57) return
  for(let i=0;i<42;i++) {
    const x=135+i*1.04,y=-50-i*1.93
    const w=2+Math.sin(i/13.6)*11
    line(i%7?'#eec279':'#b26833',x,y,x-w,y-w)
    line(i%5?'#fff3bd':'#d99a58',x+1,y,x+w,y-w*.5)
  }
  line('#6c3e22',130,-43,179,-134,3)
  line('#fff5b9',133,-43,181,-134)
}
