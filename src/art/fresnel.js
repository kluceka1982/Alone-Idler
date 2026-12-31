import { brushes, iron, brass, edge } from './lanternProps.js'
import { lensFlare } from './lighting.js'
import { random } from '../random.js'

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
  if(level===5) optics(c,f)
  const right=-r+17-29*flap
  path(brass,1,-r,18,right,18+flap*3,right,32+flap*3,-r,32,-r,18)
  box(edge,right-1,23+flap*3,2,5)
}

function optics(c,f){
  const {path:L,oval:E,box:B,metal:M}=brushes(c)
  const ink='#201321',mah='#602c24',gold='#ffd274',milk='#fff8c7',T=Math.PI*2
  const {sin,cos}=Math
  function arc(x,y,r,b,colour,width,start=0,end=Math.PI){
    c.strokeStyle=colour;c.lineWidth=width
    c.beginPath();c.ellipse(x,y,r,b,0,start,end);c.stroke()
  }
  function rivet(x,y,r=1){
    E(ink,x,y,r+.38);E('#cc7731',x,y,r);E(milk,x-.32*r,y-.32*r,r*.5)
  }
  const rand=random(991)
  for(const d of [-1,1]){
    B('#ffdf877d',d*5,-103,.5,26)
    B('#4a192888',d*4,-103,.6,28)
    for(let i=0;i<5;i++)L(i%2?mah:gold,.5,d*(1+i*1.25),-72,d*(1+i*3.4),-65)
    for(const y of [-44,-25,0,26]){
      B(ink,d*44-3,y-2,6,6)
      B(M(d*44-3,6),d*44-3,y-1.6,6,5)
      B(gold,d*44-3,y-1.5,6,.45);rivet(d*44,y+1)
    }
    for(const y of [-48,36])for(let i=0;i<6;i++){
      const x=d*(3+7*i)
      L('#ffe99590',.42,x,y+3,x+d*2,y+7)
    }
    for(let j=0;j<4;j++){
      const x=d*(29+j*1.8)
      L(j%2?'#f7ffc045':'#8ae5ef52',.8,x,-35,x-5,28)
    }
    L('#feffedf0',.55,41*d,-32,41*d,21)
    for(let i=0;i<9;i++){
      const x=d*rand(14,39),y=rand(-31,20)
      B('#f0ffeb6d',x,y,rand(1,4)*.43,.35)
    }
  }
  for(const y of [-103,-96,-82,-76,-65]){
    const r=y===-65?16:9
    B(ink,-r,y,r*2,2.4);B(M(-r,r*2),-r,y,2*r,1.8)
    B(gold,-r,y,2*r,.45)
    for(let x=-r+2;x<r;x+=4)rivet(x,y+1,.49)
  }
  for(const y of [-49,36]){
    for(const [dy,col] of [[3,'#56202a'],[4,'#ffe792'],[7,'#6d2921'],[8,'#ffc156']])arc(0,y,47,dy,col,.58)
    for(let i=0;i<33;i++){
      const a=i/32*Math.PI,x=46*cos(a)
      if(i%3===0)rivet(x,y+5.5*sin(a),.83)
      else B('#ffe394',x,y+5.2*sin(a),.58,.85)
    }
  }
  for(let i=-6;i<=6;i++){
    const x=i*6.6
    L('#e5ae5d',.5,x,-48-3*(i/6)**2,x*.55,-54)
    rivet(x,-48-3*(i/6)**2,.66)
  }
  for(let j=-10;j<=10;j+=4){
    B(gold,j+.3,-60,.5,5)
    B(mah,j+1.5,-60,.55,5)
  }
  arc(0,-54,21,4.4,gold,.75)
  for(let y=-39;y<34;y+=4){
    if(Math.abs(y)<22)continue
    for(const [offset,col] of [[1,'#193d4cb8'],[1.6,'#a6fcf3af'],[2.2,'#ffffefa8']])arc(0,y+offset,41,3+y*.057,col,.43)
  }
  c.save();c.beginPath();c.rect(-41,-38,82,73);c.clip()
  const a=Math.atan2(f.light.dz,f.light.dx)
  for(let j=0;j<5;j++){
    const t=a+j*T/5,z=sin(t)
    if(z<.13)continue
    c.save();c.translate(42*cos(t),z*2);c.scale(z,1)
    for(let r=3;r<=21;r+=3){
      arc(0,0,r+.52,r+.52,'#233c3dad',.49,0,T)
      arc(0,0,r-.45,r-.45,'#ffffd8',.72,3.54,5.12)
      arc(0,0,r-.45,r-.45,'#fff8bc',.48,.41,1.47)
      arc(0,0,r+.78,r+.78,'#8de6edc4',.51,2.1,3.25)
      arc(0,0,r-1.4,r-1.4,'#ffb772ce',.48,4.98,6)
    }
    if(f.light.power) {
      halo(c,0,0,18,'#ffdb5c85')
      E('#ffffdb',0,0,1.5)
    }
    c.restore()
  }
  c.restore()
  for(const d of [-1,1]){
    for(const [j,col] of ['#ff887978','#ffcf748a','#ecff9684','#6ae4b09a','#65cdf575'].entries()){
      L(col,.59,d*(27+j*.6),-34,d*(20+j*.68),24)
    }
    const x=d*30
    B(M(x-2,4),x-2,56,4,18)
    for(const h of [56,59,71,74]){
      E(ink,x,h,3,1.1);E(M(x-3,6),x,h-.4,3,.75)
    }
    rivet(x,75,1.6)
  }
  for(const [x,y,r] of [[-9,65,10.6],[12,65,7.8]]){
    arc(x,y,r,r,'#ffd472',.6,0,T)
    arc(x,y,r-1,r-1,'#702e21',.65,0,T)
    for(let i=0;i<12;i++){
      const t=T*i/12+a*(x<0?3:-4)
      E('#fff2a1',x+(r-.5)*cos(t),y+(r-.5)*sin(t),.4)
    }
    rivet(x,y,1.85)
  }
  for(const h of [78,81,83])arc(0,h,42,6,h===81?mah:gold,.52)
  for(let i=0;i<30;i++){
    const t=i*T/60
    if(i%3===0)rivet(40*cos(t),78+6*sin(t),1)
    B('#8cc19d7f',44*cos(t),80+10*sin(t),1.3,.52)
  }
  B(ink,-14,79,28,8);B('#be6931',-13.5,79.7,27,6.6);B('#fad479',-12.5,80.4,25,5.1)
  for(const x of [-11,11])rivet(x,83,.65)
  const date=['010110010010111','111101111101111','111101111001111','111001010010010']
  for(let i=0;i<4;i++)for(let j=0;j<15;j++)if(date[i][j]==='1')B(mah,-6.8+i*3.6+j%3*.87,80.8+Math.floor(j/3)*.85,.91,.92)
  for(const [x,y] of [[-38,-45],[32,41],[18,-35],[-13,69],[7,-79]]){
    L(milk,.38,x-2.5,y,x+2.5,y);L(milk,.44,x,y-3,x,y+3);E(milk,x,y,.75)
  }
}
