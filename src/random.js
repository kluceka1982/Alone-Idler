export function random(seed) {
  return (min = 0, max = 1) => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    return min + Math.floor((max - min + 1) * seed / 4294967296)
  }
}
