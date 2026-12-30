import { brushes, iron, brass, edge } from './lanternProps.js'
import { lensFlare } from './lighting.js'

const tau=Math.PI*2
export function halo(c,x,y,r,colour) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,colour)
  g.addColorStop(1,colour.slice(0,7)+'00')
  c.fillStyle=g
  c.fillRect(x-r,y-r,2*r,2*r)
}

// All wheels have the same tooth pitch. The tips are narrower than the
// gaps at the root, with a little clearance even on the six-tooth pinions.
const pitchRadius=teeth=>teeth*.75
function cog(c,x,y,n,a) {
  const {oval,box,path}=brushes(c)
  const pitch=pitchRadius(n),r=pitch-1.25
  c.save()
  c.translate(x,y)
  c.rotate(a+Math.PI/2)
  for(let i=0;i<n;i++) {
    c.rotate(tau/n)
    path(brass,0,-1.3,-r+.6,-.6,-pitch-.9,.6,-pitch-.9,1.3,-r+.6)
    box(edge,-.6,-pitch-.9,1.2,.6)
  }
  oval('#572f2a',0,0,r)
  oval('#de9643',0,0,r-.7)
  oval(iron,0,0,r-2)
  for(let i=0;i<6;i++) {
    c.rotate(tau/6)
    box(brass,-1,-r+1,2,r)
  }
  oval(edge,0,0,3)
  oval('#633735',0,0,1.8)
  c.restore()
}

// Advance each pair by the same number of teeth in opposite directions.
// Along the line of centres a tooth always faces the other wheel's gap.
function clockwork(level,a,draw) {
  const left=3*a,right=Math.PI/12-4*a
  draw(-9,65,16,left)
  draw(12,65,12,right)
  if(level===5) {
    for(const [x,side,n,angle] of [[-9,-1,16,left],[12,1,12,right]]) {
      const distance=pitchRadius(n+6)
      const dx=side*Math.sqrt(distance**2-7**2)
      const bearing=Math.atan2(-7,dx)
      draw(x+dx,58,6,bearing+(n*(bearing-angle)-Math.PI)/6)
    }
  }
}

function mount(c,r,level,a) {
  const {oval,box,metal,path}=brushes(c)
  // The foot is bolted to a graduated ring let into the floor.
  oval('#130e2099',0,83,55,17)
  oval(iron,0,81,53,16)
  oval(metal(-52,104),0,81,52,15)
  oval('#222735',0,81,51,14)
  for(let i=0;i<60;i++) {
    const t=i*tau/60, x=Math.cos(t),y=Math.sin(t)
    const major=i%5===0
    path(major?edge:'#cc8954',major?1.2:.7,51*x,81+14*y,(major?46:49)*x,81+(major?11:13)*y)
    if(major) oval(brass,45*x,81+10*y,1.3,.7)
  }
  for(const [w,y,h] of [[43,73,9],[39,69,6],[24,42,26],[r+4,40,7]]) {
    box(iron,-w,y,w*2,h)
    oval(iron,0,y+h,w,8)
    oval('#43525a',0,y,w,8)
    oval('#162333',0,y+1,w-1,7)
    for(let i=-w+3;i<w;i+=7) box('#476065',i,y+4,2,h)
    oval(metal(-w,w*2),0,y+h-1,w,6)
    oval('#26313b',0,y+h-2,w,6)
  }
  for(const i of [-1,1]) {
    const x=i*27
    path(iron,7,x,48,x+i*4,74)
    path(brass,2,x,49,x+i*4,73)
    oval(edge,x+i*4,75,1.6)
  }
  if(level>=3) clockwork(level,a,(x,y,n,angle)=>cog(c,x,y,n,angle))
  if(level>=4) {
    for(let i=0;i<56;i++) {
      const t=a+tau*i/56
      if(Math.sin(t)>0) box('#df9849',(r+2)*Math.cos(t)-1,45+4*Math.sin(t),2.6,3)
    }
    if(level===5) {
      for(let x=-32;x<36;x+=8) oval('#f3b45e',x,80-5*(x/33)**2,1.1)
    }
  } else {
    box(metal(-6,12),-6,52,12,20)
    box(iron,-9,60,18,3)
  }
}

export function radius(level) {return [23,29,33,40,42,44][level]}

export function fresnel(c,f,level,service,fine) {
  const {oval,box,metal,path}=brushes(c)
  const {light,time,sky}=f
  const a=Math.atan2(light.dz,light.dx), r=radius(level)
  const intensity=light.power*(1-.59*sky.daylight)
  const h=level>=3?49:37
  mount(c,r,level,a)
  // The cut glass sits between two rolled brass rims. Keep the rear half translucent.
  const glass=c.createLinearGradient(-r,0,r,0)
  for(const [t,col] of [[0,'#1f393e'],[.09,'#93d2bbaa'],[.22,'#1e515290'],[.5,'#466f7080'],[.8,'#2c5359ad'],[.94,'#e1f4ca98'],[1,'#213742']]) glass.addColorStop(t,col)
  box(glass,-r,-h,2*r,h+38)
  oval('#35434b',0,-h,r,7)
  oval('#182332',0,36,r,7)
  if(level===0) {
    oval(metal(-19,38),0,0,19,29)
    oval('#623839',0,0,16,24)
  }
  for(let i=-1;i<2;i+=2) {
    box(metal(i*r-2,4),i*r-2,-h,4,h+42)
    for(const y of [34,-h]) box(brass,i*r-3,y,6,6)
  }
  box(metal(-13,26),-13,12,26,22)
  oval('#ffc467',0,12,13,3)
  oval(iron,0,12,9,2)
  box('#261827',-3,6,6,6)
  if(light.power) {
    const bend=Math.sin(time*5)*1.6
    c.save()
    c.globalAlpha=.48+.52*intensity
    halo(c,0,0,r*1.6,'#ffb02ef5')
    path('#ff851d',0,-6,9,-9,0,bend-2,-12,bend,-23+2*Math.cos(time*7),8,-1,5,9)
    oval('#ffdd58',0,0,6,11)
    oval('#fffde3',0,3,4,8)
    // The bright core is inside the rotating cage. Only its glow reaches the viewer.
    c.globalAlpha=intensity
    oval('#fff8c6',.4*Math.sin(time*5),1,3.2,8+Math.sin(time*6))
    c.restore()
  }
  if(level) {
    // Keep the entire rotating assembly inside the fixed brass uprights.
    c.save()
    c.beginPath()
    c.rect(2-r,-h,2*r-4,h+38)
    c.clip()
    // Concentric steps above and below the bull's eye.
    for(let y=-h+3;y<37;y+=level===5?4:6) {
      if(Math.abs(y)<(level>=3?23:14)) continue
      const depth=3+y*.057
      for(const [dy,col] of [[0,'#162f3dbe'],[1.4,'#d7ffe0b0'],[2.4,'#8dc6ac85']]) {
        c.beginPath()
        c.ellipse(0,y+dy,r-2,depth,0,0,Math.PI)
        c.lineWidth=dy===0?1.8:1
        c.strokeStyle=col
        c.stroke()
      }
    }
    const panels=level===5?5:level>=2?4:3
    for(let i=0;i<panels;i++) {
      const t=a+i*tau/panels, z=Math.sin(t)
      if(z<=0) continue
      c.save()
      c.translate((r-2)*Math.cos(t),2*z)
      c.scale(z,1)
      const size=level>=3?21:13
      for(let j=size;j>=3;j-=3) {
        c.beginPath()
        c.arc(0,0,j,0,tau)
        c.strokeStyle='#18455291'
        c.lineWidth=1.6
        c.stroke()
        c.strokeStyle=light.power?'#fffbd1ab':'#b8e4d3a6'
        c.lineWidth=.85
        c.beginPath()
        c.arc(0,0,j-1,t,t+4.4)
        c.stroke()
      }
      c.restore()
    }
    if(level>=2) for(let i=0;i<panels;i++) {
      const t=a+(i+.5)*tau/panels, z=Math.sin(t)
      if(z<0) continue
      const x=r*Math.cos(t)
      box(metal(x-1.6,3.2),x-1.6,-h+6,3.2,h+33)
      for(const y of [-24,24]) oval(edge,x,y,1.3)
      if(level===5) for(const dx of [-3.5,3.5]) box('#b6eacf91',x+dx,-44,.85,77)
    }
    c.restore()
  }
  for(const y of [-h,36]) {
    const w=r+4
    oval(iron,0,y+3,w,8)
    oval(metal(-w,2*w),0,y,w,9)
    oval('#e8a153',0,y-1,w-1,6)
    oval(y<0?'#34414a':'#3e342e',0,y-2,w-1,6)
    if(y<0) {
      for(let j=-3;j<=3;j++) {
        const x=j*w/4
        path('#daa363',.6,x,y+3-3*(j/4)**2,x*.55,y-5)
        oval('#ffcc77',x,y+3-3*(j/4)**2,.9,.55)
      }
      oval(metal(-22,44),0,y-5,22,5)
      box(iron,-12,y-12,24,7)
      for(let j=-10;j<=10;j+=4) box(brass,j,y-12,2,7)
      oval('#d59954',0,y-12,15,3)
      oval(iron,0,y-13,11,2)
    }
    for(let j=-3;j<=3;j++) oval('#ffda86',w*j/4,y+6-3*(j/3)**2,.9)
  }
  // Brief reflections on the glass and on the lip of the rotating ring.
  const silver=Math.min(1,.68*sky.moonlight*sky.direct+f.flash)
  if(silver) {
    c.save()
    c.globalAlpha=silver
    path('#bedaef',1.5,-r+3,-h+4,-r+3,30)
    path('#d4edff',1,-r+5,-h,-r*.34,-h-5,0,-h-5)
    for(const y of [-h,36]) {
      halo(c,-r*.74,y,14,'#aedcff8c')
      oval('#effaff',-r*.74,y,5,1)
    }
    c.restore()
  }
  if(level>=2) {
    c.save()
    c.globalAlpha=.13+.33*sky.daylight*sky.direct
    path('#d2ffff',0,-r+4,-h+8,-r+13,-h+9,-r+6,30,-r+4,30)
    path('#e6fff6',1.2,r-9,-h+7,r-5,25)
    for(let i=0;i<level;i++) path('#e6ffff',.8,r-14,-h+10+4*i,r-7,-h+8+4*i)
    c.restore()
  }
  if(light.power) {
    c.save()
    c.globalAlpha=intensity
    const gleam=r*.85*light.dx
    for(const y of [-h+6,42]) {
      halo(c,gleam,y,9,'#ffb52eaa')
      oval('#fff6b8',gleam,y,4,.9)
      if(fine) lensFlare(fine,gleam,y,7+2*light.facing)
    }
    halo(c,0,0,r*2.7,'#ff982480')
    halo(c,light.dx*r*.45,1,29+level*3,'#ffde6fc0')
    if(fine && level) {
      c.globalAlpha=intensity*(.28+.72*light.facing)
      lensFlare(fine,light.dx*r*.45,1,14+level*3)
      for(const side of [-1,1]) for(let i=0;i<5;i++) {
        const x=gleam*.65+side*(4+i*.75),y=side*(15+i*4)
        fine.rect('#fffaccbd',x,y,4-i*.5,.5)
        fine.rect('#afffed91',x-1.25,y+.75,2.25,.25)
      }
    }
    c.restore()
  }
  const flap=service==null?0:Math.min(1,service,6-service)
  const right=-r+17-29*flap
  path(brass,1,-r,18,right,18+flap*3,right,32+flap*3,-r,32,-r,18)
  box(edge,right-1,23+flap*3,2,5)
}
