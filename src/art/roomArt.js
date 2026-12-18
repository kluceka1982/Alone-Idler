import { quarterGrid, surface } from './pixels.js'

// Existing silhouettes use logical one-pixel strokes. In the rooms a detail
// artist can also choose any multiple of a quarter, down to a single texel.
export function roomGrid(w,h) {
  const p=quarterGrid(surface(4*w,4*h))
  return {
    ...p,density:4,
    rect:(c,x,y,w=1,h=1)=>p.rect(c,x,y,w,h),
    line:(c,x,y,a,b,w=1)=>p.line(c,x,y,a,b,w),
  }
}

// The 4× wall replaces the entire opaque surface. It has to participate in
// the line-of-sight test, unlike the smaller 2× and 3× detail samples.
export function roomArt(name,layout,layer,detail,sample) {
  const {w,h}=layout
  const base=surface(w,h)
  const walls=layer(name,base)
  const preview=detail(walls,sample)
  const normal={pixels:base,sprite:walls}
  let fine,active=normal
  return {
    showDetail(scale,...args) {
      preview(scale===4?1:scale,...args)
      if(scale===4 && !fine) {
        const pixels=roomGrid(w,h)
        const sprite=layer(name,pixels)
        sprite.scale.set(.25)
        walls.parent.setChildIndex(sprite,walls.parent.getChildIndex(walls)+1)
        fine={pixels,sprite}
      }
      active=scale===4?fine:normal
      walls.visible=active===normal
      if(fine) fine.sprite.visible=active===fine
    },
    get fine() { return active===fine },
    paint(key,draw) {
      if(active.key===key) return
      draw(active.pixels)
      active.sprite.texture.source.update()
      active.key=key
    },
  }
}

export function inset(p,{canvas,x,y}) {
  p.ctx.drawImage(canvas,4*x,4*y)
}

// Only the small moving cutout needs a fresh 4× texture on each frame.
export function movingDetail(layer,name,w,h,before) {
  let sprite,pixels
  return (visible,x,y,draw)=>{
    if(!visible) {
      if(sprite) sprite.visible=false
      return
    }
    if(!sprite) {
      pixels=roomGrid(w,h)
      sprite=layer(name,pixels)
      sprite.scale.set(.25)
      if(before) sprite.parent.setChildIndex(sprite,sprite.parent.getChildIndex(before))
    }
    sprite.visible=true
    sprite.position.set(x,y)
    pixels.ctx.clearRect(0,0,4*w,4*h)
    draw(pixels)
    sprite.texture.source.update()
  }
}
