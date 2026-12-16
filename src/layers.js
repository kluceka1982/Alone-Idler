import { Container, Sprite, Texture } from 'pixi.js'

// A beam changes planes without moving the island or its neighbours.
export function createLayers(stage) {
  const planes = {}
  for (const name of ['sky','weather','water','forest','island','woodcutter','house','farBeam','gallery','nearBeam','halo','landing','foreground','room']) {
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
  function showRoom(view,pane) {
    planes.room.visible=!!pane
    const scale=pane ? Math.max(Math.min(pane.width/(view.w*0.26),pane.height*0.71/49),pane.height*0.72/view.horizon) : 1
    const dx=pane ? pane.x : 0
    const dy=pane ? Math.round(pane.y+pane.height*0.72-view.horizon*scale) : 0
    for(const [name,plane] of Object.entries(planes)) {
      if(name==='room') continue
      plane.visible=!pane || ['sky','weather','water','nearBeam','farBeam'].includes(name)
      plane.scale.set(scale)
      plane.position.set(dx,dy)
    }
  }

  return { layer, placeBeam, clear, showRoom }
}
