import { random } from '../random.js'
import { brushes, brass, edge, iron } from './lanternProps.js'
import { plan } from './lanternCamera.js'

// Project every corner of the floor artwork onto the same receding plane.
// The planks keep their grain, joints and nail holes throughout a turn.
export function floorboards(c,{w,bottom,project},rug,fine) {
  const {path,oval,box}=brushes(c)
  const rand=random(1182)
  function line(col,width,...corners) {
    for(let i=0;i<corners.length;i+=2) {
      const {x,y}=project(corners[i],corners[i+1])
      corners[i]=x
      corners[i+1]=y
    }
    path(col,width,...corners)
  }
  c.save()
  c.beginPath()
  c.rect(0,44,w,bottom-44)
  c.clip()
  box('#372631',0,44,w,bottom)
  const colours=['#663832','#79432f','#613331','#844b35','#703e33']
  for(let i=-21;i<21;i++) {
    const x=i*.12
    line(colours[rand(0,4)],0,x,-2.5,x+.12,-2.5,x+.12,2.5,x,2.5)
    line('#301c29',1,x,-2.5,x,2.5)
    line('#e690526b',.7,x+.006,-2.5,x+.006,2.5)
    for(let j=0;j<20;j++) {
      const u=x+rand(1,11)/100,v=rand(-180,180)/100
      line(j%2?'#ffac5649':'#241b2655',.7,u,v,u+.003,v+.07,u,v+rand(10,25)/100)
      if(fine && j%2===0) line('#f5bb7455',.3,u+.003,v,u+.006,v+.07,u+.004,v+.17)
      if(j%8===0) {
        const q=project(u,v)
        oval('#371f28',q.x,q.y,2*q.zoom,1.1*q.zoom)
        oval('#bf7041',q.x,q.y,q.zoom,.5*q.zoom)
        if(fine) for(const d of [-1,1]) {
          line(d<0?'#311925aa':'#ffb97670',.35,u,v-.08,u+.012*d,v-.02,
            u+.012*d,v+.02,u,v+.1)
        }
      }
    }
    for(let j=-2;j<2;j++) {
      const z=j+rand(1,9)/10
      line('#321c29',.9,x,z,x+.12,z)
      if(fine) {
        line('#f3a75c88',.3,x,z+.005,x+.12,z+.005)
        line('#2b162399',.4,x+.04,z,x+.05,z+.03,x+.047,z+.08)
      }
      for(const u of [x+.015,x+.105]) {
        const q=project(u,z+.03)
        oval('#d18d53',q.x,q.y+.5,1,.75)
        oval('#2c2029',q.x,q.y,1,.75)
      }
    }
  }
  const wash=c.createLinearGradient(0,46,0,bottom)
  for(const [t,col] of [[0,'#1c1020cf'],[.18,'#37172a43'],[.47,'#ffa14d18'],[1,'#180f23ac']]) wash.addColorStop(t,col)
  box(wash,0,44,w,bottom-44)
  if(rug) wovenRunner(line)
  c.restore()
}

function wovenRunner(line) {
  // Leave bare boards beyond the pedestal shadow (y=100) and clear the stairs.
  const side=.278, back=.46, front=1.11, depth=front-back, mid=(back+front)/2
  const border=['#221829','#ba7542','#f4bd79','#17404e','#8fc2a1','#1c545b']
  for(let i=0;i<border.length;i++) {
    const a=side-i*.009,b=back+i*.023*depth,d=front-i*.023*depth
    line(border[i],0,-a,b,a,b,a,d,-a,d)
  }
  for(const d of [-1,1]) for(let i=0;i<36;i++) {
    const z=back+(i+.5)*depth/36
    line(i%2?'#efc485':'#b77845',1,side*d,z,(side+.014)*d,z)
  }
  function diamond(x,z,a,b,light,dark) {
    line(dark,0,x-a,z,x,z-b,x+a,z,x,z+b)
    line(light,0,x-a,z,x,z-b,x,z,x+a,z,x,z+b,x,z)
    line('#194751',0,x-a*.31,z,x,z-b*.31,x+a*.31,z,x,z+b*.31)
  }
  for(const d of [-1,1]) {
    for(let i=-2;i<=2;i++)
      diamond(i*.088,mid+d*.27*depth,.039,.09*depth,'#a8c9a2','#538d85')
    diamond(d*.161,mid,.061,.143*depth,'#fcd991','#da8b50')
  }
  diamond(0,mid,.099,.236*depth,'#fcd991','#da8b50')
  diamond(0,mid,.059,.141*depth,'#306e70','#194751')
  diamond(0,mid,.032,.078*depth,'#fcd991','#da8b50')
}

export function staircase(c,view,rail,fine) {
  const {oval,path,box,metal}=brushes(c)
  const {project,spots:{stairs:q}}=view
  const [x,z]=plan.stairs
  const point=(a,r)=>project(x+r*Math.cos(a),z+r*Math.sin(a))
  const ring=(col,r)=>{
    const v=[]
    for(let i=0;i<48;i++) {
      const p=point(i*Math.PI/24,r)
      v.push(p.x,p.y)
    }
    path(col,0,...v)
  }
  ring('#281921',.225)
  ring(metal(q.x-45,90),.216)
  ring('#26313c',.206)
  for(let i=0;i<24;i++) {
    const p=point(i*Math.PI/12,.19)
    oval('#f5bc63',p.x,p.y,1,.8)
  }
  ring('#080e1a',.177)
  c.save()
  c.clip()
  const hub=project(x+.035,z-.02)
  for(let i=11;i>=0;i--) {
    const a=-1.52-i*.52,p=point(a,.26),b=point(a-.52,.26)
    const drop=i*.84*q.zoom
    path('#41212a',0,hub.x,hub.y+drop,b.x,b.y+drop,b.x,b.y+drop+5,hub.x,hub.y+drop+5)
    path(i<3?'#ac6035':'#693231',0,hub.x,hub.y+drop,p.x,p.y+drop,b.x,b.y+drop)
    path(i<3?'#ffc273':'#985139',1.2,b.x,b.y+drop,hub.x,hub.y+drop)
    if(fine) for(let j=1;j<=3;j++) {
      const t=j*.19,u=point(a-t*.52,.14),v=point(a-t*.52,.22)
      path(j%2?'#270f2599':'#ffc48066',.35,u.x,u.y+drop,v.x,v.y+drop)
      if(j===2) oval('#e3ab6e',u.x,u.y+drop,.65,.4)
    }
  }
  box(metal(hub.x-4,8),hub.x-4,hub.y-3,8,35)
  oval(brass,hub.x,hub.y-3,4,1.5)
  c.restore()
  const points=[]
  for(let i=0;i<=18;i++) {
    const p=point(2.4+i*.16,.198),h=22*p.zoom
    points.push(p.x,p.y-h)
    if(i%3) continue
    box(iron,p.x-2,p.y-h,4,h)
    box(rail?metal(p.x-1.6,3.2):'#495354',p.x-1.6,p.y-h,3.2,h)
    for(const dy of [-h,-4,0]) {
      oval(iron,p.x,p.y+dy,3,1.5)
      oval(brass,p.x,p.y+dy-.6,3,1)
    }
    oval(rail?edge:brass,p.x,p.y-h-1,2.6)
  }
  path(iron,5,...points)
  path(rail?brass:'#865139',3,...points)
  c.save()
  c.translate(0,-1)
  path(rail?edge:'#e29553',1.2,...points)
  c.restore()
}
