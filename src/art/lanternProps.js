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

// A loose hem continues out of the roll and lies flat on the boards.
export function sailcloth(c) {
  const {path,oval}=brushes(c)
  c.save()
  c.translate(-1,-7)
  c.rotate(-.14)
  oval('#170e23a8',0,7,24,3.8)
  path('#1b1226ac',0,-20,7,-9,13,9,12,17,13,29,11,20,5)
  path(iron,0,-19,5,18,3,28,10,19,12,10,11,0,12,-10,11)
  path('#e6c997',0,-18,5,18,4,26,9.5,19,11,10,10,0,11,-10,10)
  path('#a68566',0,-18,5,18,4,21,6,9,7,3,9,-3,8,-11,9)
  path('#fff0be',0,-10,10,1,8,7,9,0,10.5)
  path('#fff3cb',.8,11,9.6,18,10.4,25,9)
  for(let i=-9;i<18;i+=3) path('#765344',.55,i,9,i+1.6,9)
  oval('#59362f',21,8.4,2.1,1.3)
  oval(edge,21,8.1,1.8,1)
  oval(iron,21,8.1,1,.6)

  // Creases break up the silhouette and the two woven blue stripes.
  path(iron,0,-17,-8,-10,-8.6,-4,-7.7,4,-8.2,12,-7.7,17,-8,
    21,-6,23,-2,22,3,19,6,11,7,5,6.6,-7,7.6,-17,8)
  path('#b39877',0,-17,-7,16,-7,20,-5,22,-1,21,3,18,5,9,6,4,5.4,-17,7)
  path('#ead3a5',0,-17,-7,-10,-7.5,-4,-6.7,4,-7.2,12,-6.7,17,-7,
    20,-5,21,-1,19,2,9,3,3,2,-3,4,-9,3,-17,4)
  path('#fff3cd',0,-17,-6,-10,-7,-5,-6,4,-7,16,-6,19,-4,9,-4.5,4,-3,-5,-4,-17,-3)
  path('#b5906a',0,-10,-6,0,-3,6,-3,-2,-2.5)
  path('#fff1c7',0,-6,2,4,0,12,1,4,1,-1,2.5)
  for(const x of [-10,14]) {
    path('#305165',1.8,x-2,-7,x,-5,x+1,-1,x,3,x-2,6)
    path('#83a4a4',.85,x-1,-6,x,-4,x+.5,-2)
    path('#405969',.7,x+1,-7,x+3,-5,x+4,-1,x+3,3,x+1,5.6)
  }
  // Show the overlapping layers of the cut end, lit from the lantern.
  oval(iron,-17,0,7.1,8.2)
  oval('#fff1c6',-17,0,6.1,7.2)
  oval('#d2ae80',-17,.7,5.7,6.1)
  const spiral=[]
  for(let i=0;i<=44;i++) {
    const a=Math.PI*(.5+i/10),r=7-i*.146
    spiral.push(-17+.82*r*Math.cos(a),r*Math.sin(a))
  }
  path('#775141',1.3,...spiral)
  c.translate(0,-.8)
  path('#fff3cd',.7,...spiral)
  c.restore()
}

export function towerPiece(c,key,x,y) {
  c.save()
  c.translate(x,y)
  const {box,oval,path,metal}=brushes(c)
  const fine=c.getTransform().a>1.25
  switch(key) {
    case 'paddedSeat': case 'seat':
      for(const i of [-1,0,1]) {
        const base=i?0:-6
        path(iron,5,i*11,-21,i*14,base)
        path(wood,3,i*11,-21,i*14,base)
        path(brass,1,i*11-1,-21,i*14-1,base-2)
        box(iron,i*14-3,base-3,6,3)
        box(brass,i*14-2,base-3,4,1)
        if(fine) {
          path('#d78b46',.45,i*11,-18,i*14,base-4)
          oval(iron,i*13,-9,1.4)
          oval(edge,i*13-.25,-9.25,.7)
        }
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
        if(fine) {
          for(let i=-16;i<=16;i+=2) {
            const b=-21.5-i*i*.009
            path('#ffd579',.4,i,b,i+.8,b-.25)
          }
          for(const a of [-8,0,8]) {
            oval('#8e3330',a,-27,1.5,.75)
            oval('#ffc982',a,-27.25,.7,.35)
          }
        }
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
      if(fine) {
        for(let i=0;i<60;i++) {
          const a=i*Math.PI/30,u=Math.cos(a),v=Math.sin(a)
          path(i%2?'#b8d5ad':'#26646b',.5,19*u,-8+4.75*v,22*u-v,-8+6*v)
        }
        for(let i=-12;i<=12;i+=2) path('#4c8586',.4,i-1,-9,i,-8,i+1,-9)
        for(let i=-4;i<=4;i++) {
          const x=i*5
          path('#fcd886',.55,x-1,-3-x*x/152,x,-2-x*x/152,x+1,-3-x*x/152)
        }
      }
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
      if(fine) {
        box(metal(-3,6),-3,-17,6,2)
        for(let i=-2;i<3;i++) box('#653631',i,-17,.45,2)
        path(edge,.5,8,-12,12,-12,13,-5,9,-4)
        for(const y of [-12,-2]) for(const a of [-6,6]) {
          oval(iron,a,y,.8)
          oval(edge,a-.25,y-.25,.45)
        }
        path('#ffe78f',.5,-19,-21,-16,-20,-17,-19)
        path('#713528',0,0,-10,1.5,-8,1,-7,-1,-7,-1.5,-8)
        box(edge,-.75,-8,.5,.75)
      }
      break
  }
  c.restore()
}
