import test from 'node:test'
import assert from 'node:assert/strict'
import { coastLayout, slingDrop } from '../src/art/anchors.js'
import { sling } from '../src/art/home.js'
import { netShed } from '../src/art/terrace.js'
import { serviceVessel } from '../src/art/shipping.js'
import { surface, weatherGrid } from '../src/art/pixels.js'

// Sample the real raster brushes at zero roll, with the origin on the waterline.
test('pennants stay visible beside the mast and reefed sails leave the timber clear',()=>{
  for(const n of [1,4]) for(const cutter of [false,true]) {
    for(const storm of [0,1]) for(const crosswind of [-1,0,1]) {
      const pixels=new Map()
      let sx=1,sy=1,tx=0,ty=0
      const stack=[]
      const ctx={
        save(){stack.push([sx,sy,tx,ty])},
        restore(){[sx,sy,tx,ty]=stack.pop()},
        scale(x,y){sx*=x;sy*=y},
        translate(x,y){tx+=x*sx;ty+=y*sy},
        rotate(a){assert.ok(Math.abs(a)<1e-10)},
        fillRect(x,y,w,h){
          for(let i=Math.round(tx+x*sx);i<Math.round(tx+(x+w)*sx);i++)
            for(let j=Math.round(ty+y*sy);j<Math.round(ty+(y+h)*sy);j++)
              pixels.set(i+128*j,this.fillStyle)
        },
      }
      const p=surface(50*n,40*n,{getContext:()=>ctx})
      const time=(2*Math.PI-(cutter?2:3))/1.6
      serviceVessel(n===4?weatherGrid(p):p,{time,storm,crosswind,wind:1},cutter,0,0,false,0)
      const flag=cutter?'#b85a31':'#d85a36'
      assert.ok([...pixels.values()].includes(flag))
      for(let y=(cutter?-21:-16)*n;y<-7*n;y++) {
        assert.equal(pixels.get(-1+128*y),'#141d32')
      }
    }
  }
})

test('the hammock clears the woodshed and its rings stay fixed as the net and canvas swing',()=>{
  for(let w=276;w<=480;w++) {
    const {hammock,clearing,sign}=coastLayout(w,320,170,1)
    const right=hammock.x+hammock.width/2
    assert.ok(right+2<clearing.x-22 || hammock.y+13<clearing.y-25)
    assert.ok(right+1<sign.x-11)
  }
  for(const crosswind of [-1,0,1]) {
    const lines=[]
    const p={ctx:{save(){},restore(){},translate(){}},rect(){},oval(){},poly(){},
      line:(...args)=>lines.push(args)}
    sling(p,false,1,50,0,crosswind)
    const [,x,y,end]=lines[0]
    assert.deepEqual([x,y],[-25,-slingDrop])
    assert.equal(Math.sign(end+17),crosswind)
    netShed(p,0,0,5,{wind:1,time:1,crosswind})
    const [,a,,b]=lines.find(([color])=>color==='#789999')
    assert.equal(a,-8)
    assert.equal(Math.sign(b-a),crosswind)
  }
})
