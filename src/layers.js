import { windowScale } from './art/anchors.js'
import { detailSurface, quarterGrid, surface } from './art/pixels.js'
import { drawWonder } from './art/wonders.js'
import { Container, Sprite, Texture } from 'pixi.js'

// A beam changes planes without moving the island or its neighbours.
export function createLayers(stage) {
  const planes = {}
  for (const name of ['sky','weather','water','forest','island','woodcutter','house','farBeam','gallery','nearBeam','halo','landing','foreground','room','bedroom']) {
    planes[name] = stage.addChild(new Container({ label: name }))
  }

  function makeSprite(pixels) {
    const texture = Texture.from(pixels.canvas)
    texture.source.scaleMode = 'nearest'
    return new Sprite(texture)
  }

  function layer(plane, pixels, x=0, y=0) {
    const sprite = makeSprite(pixels)
    sprite.position.set(x,y)
    return planes[plane].addChild(sprite)
  }

  // Insert the sample directly over its material, below the existing
  // light, shadows and moving foreground. Toggling never resets the scene.
  const samples = new WeakSet()
  // Reflections change colour only. Like material samples, they must never
  // cover a discovery in the logical visibility mask.
  function lightLayer(plane,x,y,w,h,sx=1,sy=1) {
    let p,sprite
    return (enabled,draw,dx=0,dy=0)=>{
      if(!enabled) {
        if(sprite) sprite.visible=false
        return
      }
      if(!sprite) {
        p=quarterGrid(detailSurface(x,y,w,h,4))
        p.ctx.translate(-4*x,-4*y)
        sprite=layer(plane,p)
        sprite.label='reflections'
        sprite.scale.set(sx/4,sy/4)
        samples.add(sprite)
      }
      sprite.visible=true
      sprite.position.set(dx+x*sx,dy+y*sy)
      p.ctx.clearRect(4*x,4*y,4*w,4*h)
      p.ctx.save()
      draw(p)
      p.ctx.restore()
      sprite.texture.source.update()
    }
  }

  function detail(base,draw) {
    const cache=new Map()
    let active
    return (scale,x=0,y=0,sleeping=false)=>{
      // The raised and flat quilt have different outlines at the same scale.
      const key=sleeping?'sleep-'+scale:scale
      if(scale>1 && !cache.has(key)) {
        const pixels=draw(scale,sleeping)
        const sprite=makeSprite(pixels)
        sprite.scale.set(1/scale)
        samples.add(sprite)
        base.parent.addChildAt(sprite,base.parent.getChildIndex(base)+1)
        cache.set(key,{sprite,x:pixels.x,y:pixels.y})
      }
      const next=cache.get(key)
      if(active && active!==next) active.sprite.visible=false
      active=next
      if(active) {
        active.sprite.visible=true
        active.sprite.position.set(x+active.x,y+active.y)
      }
    }
  }

  function placeBeam(ray, light) {
    const plane = light.dz > 0 ? planes.nearBeam : planes.farBeam
    if (ray.parent !== plane) plane.addChild(ray)
  }

  function clear() {
    for (const plane of Object.values(planes)) {
      for (const child of plane.removeChildren()) child.destroy({ texture: true, textureSource: true })
    }
  }
  // Reframe the existing sea and sky through the transparent opening in the wall.
  function showRoom(view,pane,bedroom=false) {
    planes.room.visible=!!pane && !bedroom
    planes.bedroom.visible=bedroom
    const scale=pane ? windowScale(view,pane) : 1
    const dx=pane ? pane.x : 0
    const dy=pane ? Math.round(pane.y+pane.height*0.72-view.horizon*scale) : 0
    for(const [name,plane] of Object.entries(planes)) {
      if(name==='room' || name==='bedroom') continue
      plane.visible=!pane || ['sky','weather','water','nearBeam','farBeam'].includes(name)
      plane.scale.set(scale)
      plane.position.set(dx,dy)
    }
  }

  // Only probe a new, unfaded sighting. Work on a separate alpha mask at
  // island resolution, never read back the running game's canvas.
  let mask
  function inSight(world,frame,sky,controls) {
    const {w,h}=world
    if(mask?.canvas.width!==w || mask.canvas.height!==h) mask=surface(w,h)
    const {ctx}=mask
    ctx.clearRect(0,0,w,h)
    if(sky) ctx.drawImage(sky.texture.source.resource,0,0)
    else drawWonder(mask,world,frame)
    ctx.save()
    ctx.globalCompositeOperation='destination-out'
    function cover(sprite) {
      // Overlays have a base silhouette. Replacement buildings supply their
      // own alpha, sampled back onto the logical grid at the camera offset.
      if(!sprite.visible || !sprite.alpha || samples.has(sprite)) return
      ctx.globalAlpha=sprite.alpha
      const source=sprite.texture.source.resource
      if(sprite.scale.x===1) ctx.drawImage(source,sprite.x,sprite.y)
      else ctx.drawImage(source,sprite.x,sprite.y,sprite.width,sprite.height)
    }
    if(sky) {
      const layers=planes.weather.children
      for(let i=layers.indexOf(sky)+1;i<layers.length;i++) cover(layers[i])
    }
    let area
    if(planes.room.visible) {
      const {x,y,scale}=planes.water
      ctx.setTransform(1/scale.x,0,0,1/scale.y,-x/scale.x,-y/scale.y)
      for(const sprite of planes.room.children) cover(sprite)
      const {width,height}=world.roomLayout.pane
      area=[0,Math.round((world.roomLayout.pane.y-y)/scale.y),Math.round(width/scale.x),Math.round(height/scale.y)]
    } else {
      for(const name of ['forest','island','house','landing','foreground']) {
        for(const sprite of planes[name].children) cover(sprite)
      }
      area=controls.visibleArea(world)
    }
    ctx.restore()
    const pixels=ctx.getImageData(...area).data
    let marks=0
    for(let i=3;i<pixels.length;i+=4) {
      if(pixels[i]>=48 && ++marks>=6) return true
    }
    return false
  }

  return { layer, detail, lightLayer, placeBeam, clear, showRoom, inSight }
}
