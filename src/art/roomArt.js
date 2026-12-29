import { logicalBrush, quarterGrid, surface } from './pixels.js'

// Existing silhouettes use logical one-pixel strokes. In the rooms a detail
// artist can also choose any multiple of a quarter, down to a single texel.
export function roomGrid(w,h) {
  return {...logicalBrush(quarterGrid(surface(4*w,4*h))),density:4}
}

// Crop a fixed foreground silhouette using the same brush as the room.
export function roomMask(n,x,y,w,h,paint) {
  const p=n===4?roomGrid(w,h):surface(w,h)
  p.ctx.translate(-x*n,-y*n)
  paint(p)
  return {canvas:p.canvas,x,y}
}

// Keep a small, transparent actor texture in the same grid as the furniture.
export function roomActor(layer,name,w,h,cx,cy,before) {
  const buffers=new Map()
  return (visible,fine,x,y,scale,draw,zIndex)=>{
    for (const {sprite} of buffers.values()) sprite.visible=false
    if (!visible) return
    if (!buffers.has(fine)) {
      const pixels=fine?roomGrid(w,h):surface(w,h)
      const sprite=layer(name,pixels)
      if(before) sprite.parent.setChildIndex(sprite,sprite.parent.getChildIndex(before))
      buffers.set(fine,{pixels,sprite})
    }
    const {pixels,sprite}=buffers.get(fine)
    if(zIndex!==undefined) sprite.zIndex=zIndex
    const n=pixels.density??1
    sprite.visible=true
    sprite.scale.set(scale/n)
    sprite.position.set(x-cx*scale,y-cy*scale)
    pixels.ctx.clearRect(0,0,w*n,h*n)
    pixels.ctx.save()
    pixels.ctx.translate(cx*n,cy*n)
    draw(pixels)
    pixels.ctx.restore()
    sprite.texture.source.update()
    return pixels.canvas
  }
}

// Only blend the fixed artwork. The sea behind the glass, the fire and
// the moving occupants keep their own clocks throughout the fade.
export function roomArt(name,layout,layer) {
  const {w,h}=layout
  function sheet(fine,after) {
    const pixels=fine?roomGrid(w,h):surface(w,h)
    const sprite=layer(name,pixels)
    if(fine) sprite.scale.set(.25)
    if(after) sprite.parent.setChildIndex(sprite,sprite.parent.getChildIndex(after)+1)
    return {pixels,sprite}
  }
  const normal={dark:sheet(false)},fine={}
  let active=normal
  return {
    showDetail(scale) {
      if(active.dark) active.dark.sprite.visible=false
      if(active.lit) active.lit.sprite.visible=false
      active=scale===4?fine:normal
    },
    get fine() { return active===fine },
    paint(key,brightness,draw) {
      // The flame crosses transparent glass, so the lit sheet must be on top.
      function show(which,alpha) {
        if(!alpha) return
        const after=which==='lit' && active.dark || normal.dark
        const target=active[which]??=sheet(active===fine,after.sprite)
        if(target.key!==key) {
          draw(target.pixels,which==='lit')
          target.sprite.texture.source.update()
          target.key=key
        }
        target.sprite.visible=true
        target.sprite.alpha=alpha
        return target.pixels
      }
      const base=show('dark',brightness<1?1:0)
      return show('lit',brightness)??base
    },
  }
}

export function inset(p,{canvas,x,y}) {
  p.ctx.drawImage(canvas,4*x,4*y)
}

// Only the small moving cutout needs a fresh 4× texture on each frame.
export function movingDetail(layer,name,w,h,before) {
  const show=roomActor(layer,name,w,h,0,0,before)
  return (visible,x,y,draw)=>show(visible,true,x,y,1,draw)
}
