import { Container, Sprite, Texture } from 'pixi.js'

// A beam changes planes without moving the island or its neighbours.
export function createLayers(stage) {
  const planes = {}
  for (const name of ['sky','weather','water','island','house','farBeam','gallery','nearBeam','halo','landing','foreground']) {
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
  return { layer, placeBeam, clear }
}
