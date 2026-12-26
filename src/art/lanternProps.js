// Use the same brass, worn timber and upholstery in the workshop icons.
export const iron='#131c2c', brass='#be773b', edge='#ffda83', wood='#80452f'
export function brushes(c) {
  function box(col,x,y,w,h) {
    c.fillStyle=col
    c.fillRect(x,y,w,h)
  }
  function oval(col,x,y,a,b=a) {
    c.fillStyle=col
    c.beginPath()
    c.ellipse(x,y,a,b,0,0,Math.PI*2)
    c.fill()
  }
  function path(col,width,...v) {
    c.beginPath()
    c.moveTo(v[0],v[1])
    for(let i=2;i<v.length;i+=2) c.lineTo(v[i],v[i+1])
    if(width) {
      c.strokeStyle=col
      c.lineWidth=width
      c.stroke()
    } else {
      c.fillStyle=col
      c.fill()
    }
  }
  function metal(x,w) {
    const g=c.createLinearGradient(x,0,x+w,0)
    for(const [t,col] of [[0,'#442734'],[.11,brass],[.18,edge],[.28,'#d58c40'],[.57,'#914727'],[.8,'#5d3130'],[.98,'#dc8944']]) g.addColorStop(t,col)
    return g
  }
  return {box,oval,path,metal}
}

export function towerPiece(c,key,x,y) {
  c.save()
  c.translate(x,y)
  const {box,oval,path,metal}=brushes(c)
  switch(key) {
    case 'paddedSeat': case 'seat':
      for(const i of [-1,0,1]) {
        const base=i?0:-6
        path(iron,5,i*11,-21,i*14,base)
        path(wood,3,i*11,-21,i*14,base)
        path(brass,1,i*11-1,-21,i*14-1,base-2)
        box(iron,i*14-3,base-3,6,3)
        box(brass,i*14-2,base-3,4,1)
      }
      path(iron,3,-13,-9,13,-9)
      path('#b96737',1,-13,-10,13,-10)
      oval(iron,0,-20,19,6)
      oval('#ae6134',0,-22,18,5)
      oval('#d99956',0,-23,18,4)
      if(key==='paddedSeat') {
        oval('#5b2334',0,-25,19,6)
        oval('#b2433b',0,-27,18,5)
        oval('#de6d49',0,-28,15,3)
        for(let i=0;i<5;i++) box(edge,i*5-11,-24,.9,1)
        path('#f8dfaf',.45,7,-28,9,-29,11,-29)
        path('#382736',.45,8,-27,11,-28)
      }
      break
    case 'wovenMat':
      for(let i=0;i<6;i++) box([iron,'#bd7945','#e7ba77','#236067','#88b7a0','#1b505b'][i],-30+i,-18+i,60-2*i,18-2*i)
      for(let i=-20;i<=20;i+=10) path('#e8b467',1,i-4,-9,i,-12,i+4,-9,i,-6,i-4,-9)
      break
    case 'catPad':
      oval(iron,0,-3,26,8)
      oval('#235764',0,-6,25,8)
      oval('#d7aa69',0,-7,25,7)
      oval('#5c9b95',0,-8,24,7)
      oval('#34616a',0,-8,17,4)
      for(let i=-4;i<=4;i++) {
        const x=i*5
        path('#88b5a2',1,x,-2-x*x/160,x+1,-1-x*x/160)
      }
      break
    case 'brassRail':
      for(const i of [-16,0,16]) {
        box(metal(i-2,4),i-2,-22,4,22)
        oval(edge,i,-22,3)
      }
      for(const i of [-22,-10]) {
        box(brass,-18,i,36,3)
        box(edge,-18,i,36,1)
      }
      break
    case 'book':
      for(const i of [-1,1]) {
        path('#722f2b',0,0,0,14*i,-2,12*i,-14,0,-11)
        path('#ffdfa0',0,0,-2,13*i,-4,11*i,-15,0,-12)
        for(let j=0;j<3;j++) path('#ad7747',.65,2*i,-5-2*j,9*i,-7-2*j)
        path('#f7bf62',.65,0,-1,12*i,-3)
      }
      path('#673629',2.2,7,-4,15,-18)
      path('#d67532',1.3,7,-4,15,-18)
      path('#fbd984',1.3,14,-16,15,-18)
      path('#444251',1,7,-4,6,-2)
      break
    case 'oil':
      path(iron,2,6,-13,13,-13,14,-4,7,-3)
      box(metal(-8,16),-8,-14,16,14)
      oval('#d28c48',0,-14,8,2)
      box(iron,-3,-18,6,4)
      for(const row of [-13,-3]) {
        box('#673832',-8,row,16,2)
        box(edge,-8,row,16,.6)
      }
      oval('#5c3229',0,-8,3,2.6)
      oval('#d99549',0,-8,2,1.6)
      path(brass,0,-7,-4,-20,-22,-17,-21,-6,-10)
      path(edge,1,-17,-21,-7,-10)
      break
  }
  c.restore()
}
