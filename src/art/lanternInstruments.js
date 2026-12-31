import { brushes, brass, edge, iron } from './lanternProps.js'

// The small workshop drawings have no room camera.
const iconPoint=(x,h,z)=>[x-.22*z,.2*z-h]

export function lectern(c,point=iconPoint,open=true) {
  const {path,oval}=brushes(c)
  // Turn the writing surface towards the centre of the room.
  const p=(x,h,z)=>point(.8*x+.6*z,h,.8*z-.6*x)
  const face=(colour,...corners)=>path(colour,0,...corners.flat())
  const line=(colour,width,...corners)=>path(colour,width,...corners.flat())
  function block(x,z,base,top,front,side,cap) {
    const a=p(-x,base,-z),b=p(-x,base,z),d=p(x,base,z)
    const e=p(-x,top,-z),f=p(-x,top,z),g=p(x,top,z),j=p(x,top,-z)
    face(side,a,b,f,e)
    face(front,b,d,g,f)
    face(cap,e,f,g,j)
    line(iron,1.1,a,b,d,g,j,e,a)
    line('#eeaa5a',.8,e,f,g)
    line('#572831',.8,b,f)
  }
  oval('#180e226e',-3,1,25,5)
  face('#160e24c9',p(-19,0,-12),p(16,0,-12),p(16,0,12),p(-19,0,12))
  block(16,10,0,3,'#894430','#502932','#bf6b39')
  block(14,9,3,5,'#b06033','#6c3531','#f7a94e')
  block(12,7,5,28,'#9b4e2d','#612e2b','#643130')
  for(const x of [-10,10]) {
    line('#592932',2.5,p(x,5,7),p(x,27,7))
    line('#e3974f',1,p(x-.5,5,7),p(x-.5,27,7))
    for(const h of [6,25]) oval(edge,...p(x,h,7),.8)
  }
  for(const z of [-5,0,4]) line('#c0773e',.7,p(-12,6,z),p(-12,25,z))
  face('#542435',p(-8,8,7),p(8,8,7),p(8,24,7),p(-8,24,7))
  face('#843f2e',p(-7,9,7),p(7,9,7),p(7,22,7),p(-7,22,7))
  for(const d of [-1,1]) {
    face(d===1?'#e7a54f':'#a56038',p(0,22,7),p(2*d,17,7),p(6*d,16,7),p(2*d,15,7),p(0,10,7))
  }
  oval(iron,...p(0,16,7),2)
  oval(edge,...p(0,16.5,7),1)
  block(15,9,26,29,'#9b4c29','#67302a','#e29546')

  // The binding, paper and pencil share the slope of the hinged oak top.
  const top=(x,z,h=0)=>p(x,36-z*.46+h,z)
  face('#48212b',p(-19,28,-11),top(-19,-11),top(-19,11),p(-19,28,11))
  line('#ae633a',1,p(-17,29,-9),top(-17,-9,-2),top(-17,8,-2))
  const rim=[top(-20,-12),top(20,-12),top(20,12),top(-20,12)]
  face('#ad5832',...rim)
  line(iron,2,...rim,rim[0])
  line('#f4ae59',.75,top(-19,11),top(-19,-11),top(19,-11))
  for(let i=-16;i<=16;i+=4) line('#83422f',.55,top(i,-10),top(i,10))
  if(open) {
    const fine=c.getTransform().a>1.25
    for(const d of [-1,1]) {
      const leaf=(x,z,h=0)=>top(x*d-1,z,h)
      face('#3f1c29',leaf(0,-10),leaf(15,-10),leaf(16,11),leaf(0,12))
      face('#ba7040',leaf(0,-9,1),leaf(14,-9,1),leaf(14,10,1),leaf(0,10,1))
      face(d<0?'#ffe5a4':'#eec483',leaf(0,-9,1),leaf(5,-9,3),leaf(14,-9,2),
        leaf(14,9,2),leaf(5,9,3),leaf(0,9,1))
      line('#fff0bc',.8,leaf(0,9,1),leaf(5,9,3),leaf(14,9,2))
      for(let j=0;j<4;j++) {
        const z=j*4-6
        const colour=j?'#925337':'#b0492f'
        if(fine) {
          for(let i=2;i<(j===3?8:12);i+=2) {
            const h=i<5?2+(i-2)/3:3-(i-5)*.08
            line(colour,.45,leaf(i,z,h),leaf(i+1.5,z-.15,h+(i<5?.45:-.12)))
            line('#995532',.4,leaf(i+.25,z+1.5,h),leaf(i+1,z+1.5,h))
          }
        } else line(colour,.65,leaf(2,z,2),leaf(5,z,3),leaf(j===3?8:12,z,2.4))
      }
    }
    line('#482532',2.6,top(14,10,1),top(18,-8,1))
    line('#ffd766',1.45,top(14.5,7,1),top(18,-8,1))
    line('#ffe5a4',1,top(14.5,7,1),top(14,9,1))
    line('#953627',1.5,top(17.5,-6,1),top(18,-8,1))
  }
  face('#9c4a2e',top(-20,12),top(20,12),p(20,27,12),p(-20,27,12))
  line(iron,1.1,top(-20,12),p(-20,27,12),p(20,27,12),top(20,12))
  line('#ffe590',.8,top(-20,12),top(20,12))
  for(const x of [-18,18]) oval(edge,...p(x,28.8,12),.8)
  if(open) {
    line('#672331',2.3,top(-1,4,1),top(-1,12,1),p(0,24,12))
    line('#ea5332',1.2,top(-1,4,1),top(-1,12,1),p(0,25,12))
  }
}

export function telescope(c,point=iconPoint,tilt=0,stowed=false) {
  const {path,oval,box,metal}=brushes(c)
  const hub=point(0,51,0)
  const feet=[point(-20,0,-12),point(17,0,-10),point(5,0,22)]
  const joints=feet.map(([x,y])=>[.65*x+.35*hub[0],.65*y+.35*hub[1]])
  oval('#140f206b',-2,0,24,5)
  for(const foot of feet) oval('#170e23bd',...foot,5,1.45)
  function leg(i) {
    const [x,y]=feet[i]
    const a=hub[0]-x,b=hub[1]-y,len=Math.hypot(a,b)
    c.save()
    c.translate(x,y)
    c.rotate(Math.atan2(a,-b))
    path(iron,0,-1.7,0,-3.3,-len,3.3,-len,1.7,0)
    path(i===2?'#b86832':'#864227',0,-.8,-1,-2,-len,2,-len,.8,-1)
    path('#f4b65d',.7,.6,-5,1.4,-len+4)
    path('#5c2926',.7,-.8,-21,-.7,-len+7)
    for(const h of [3,20,len-5]) {
      box(iron,-2.8,-h-2,5.6,4)
      box(metal(-2.5,5),-2.5,-h-1,5,2)
    }
    box(iron,-2,-2,4,2.4)
    c.restore()
  }
  leg(0)
  leg(1)
  for(const i of [0,1,2]) {
    const a=joints[i],b=joints[(i+1)%3]
    path(iron,2.4,...a,...b)
    path(brass,1,...a,...b)
  }
  leg(2)
  const [x,y]=hub
  box(iron,x-4,y-15,8,15)
  box(metal(x-3,6),x-3,y-14,6,14)
  for(const h of [0,4]) {
    oval(iron,x,y-h,8,2.8)
    oval(metal(x-7,14),x,y-h-1,7,1.8)
  }
  path(iron,2,x+2,y-8,x+11,y-6)
  oval(brass,x+11,y-6,2.3)
  oval(edge,x+11,y-7,1)

  // The lens points out to sea. Project the tube axis first, then draw
  // concentric rims perpendicular to it, from objective to eyepiece.
  // Swing the tube up and away from the west lookout, keeping its pivot fixed.
  const axis=d=>stowed?point(.48*d,68-.52*d,.71*d):point(.8*d,68-d*(.1+tilt),.6*d)
  const start=axis(-38),end=axis(32)
  const angle=Math.atan2(end[1]-start[1],end[0]-start[0])
  const along=d=>{
    const [u,v]=axis(d)
    return (u-start[0])*Math.cos(angle)+(v-start[1])*Math.sin(angle)
  }
  c.save()
  c.translate(...start)
  c.rotate(angle)
  const gold=c.createLinearGradient(0,-7,0,7)
  for(const [at,col] of [[0,'#774031'],[.2,'#eda441'],[.32,'#fff1a7'],[.47,'#d58b39'],
    [.72,'#a1592c'],[.9,'#60302a'],[1,'#e1a34f']]) gold.addColorStop(at,col)
  function barrel(a,b,r,colour=gold) {
    const left=along(a),right=along(b)
    oval(iron,left,0,r*.58+1,r+1)
    oval(colour,left,0,r*.58,r)
    box(iron,left,-r-1,right-left,2*r+2)
    box(colour,left,-r,right-left,2*r)
    oval(iron,right,0,r*.58,r+1)
    oval('#91482d',right,0,r*.53,r)
    oval('#38212b',right+.4,0,r*.43,r-.8)
  }
  barrel(-38,-30,8.2)
  barrel(-31,-7,6.8)
  barrel(-7,1,7.3,'#673132')
  barrel(1,13,5.7)
  barrel(13,25,4)
  barrel(25,32,3.4,'#393442')
  oval('#3f8991',along(32)+.3,0,1.35,2.4)
  oval('#c9fff0',along(32),-1,.55,.95)
  for(const d of [-38,-30,-10,3,11,23,28]) {
    const h=d<1?6:d<13?5:3
    path(edge,.8,along(d),-h,along(d)-1,0,along(d),h)
  }
  for(let i=0;i<6;i++) box('#642f28',along(14+i*1.6),-1,.55,i%2?1.4:2.6)

  for(const [d,h] of [[-36,7.8],[-32,7.7],[-27,6.8],[-12,6.8],[-5,7.3],[-1,7.3],[6,5.6],[10,5.6],[15,4],[22,4]]){
    const u=along(d)
    for(const [dx,col] of [[0,'#512729'],[.7,'#ffd978']])path(col,.6,u+dx,-h,u+dx-1.6,-2,u+dx-1.6,2,u+dx,h)
  }
  path('#fff6b8',.6,along(-31),-4,along(-13),-4)
  for(let i=0;i<13;i++)box('#713321',along(-27+i),1,.47,i%3?1.2:2.6)
  for(let i=0;i<8;i++)oval('#e7c669',along(-4),i*1.6-5,.38)
  const pivot=along(0)
  box(iron,pivot-3,0,6,10)
  oval(iron,pivot,6,5.4)
  oval(metal(pivot-4,8),pivot,6,4.2)
  oval(iron,pivot,6,2.5)
  oval(edge,pivot,6,1.25)
  c.restore()
}
