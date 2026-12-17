import { windowScale } from './art/anchors.js'
import { surface } from './art/pixels.js'
import { drawWonder } from './art/wonders.js'
import { Container, Sprite, Texture } from 'pixi.js'

// A beam changes planes without moving the island or its neighbours.
export function createLayers(stage) {
  const planes = {}
  for (const name of ['sky','weather','water','forest','island','woodcutter','house','farBeam','gallery','nearBeam','halo','landing','foreground','room','bedroom']) {
    planes[name] = stage.addChild(new Container({ label: name }))
  }

  function layer(plane, pixels, x=0, y=0) {
    const texture = Texture.from(pixels.canvas)
    texture.source.scaleMode = 'nearest'
    const sprite = new Sprite(texture)
    sprite.position.set(x,y)
    return planes[plane].addChild(sprite)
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
      if(!sprite.visible || !sprite.alpha) return
      ctx.globalAlpha=sprite.alpha
      ctx.drawImage(sprite.texture.source.resource,sprite.x,sprite.y)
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

  return { layer, placeBeam, clear, showRoom, inSight }
}
