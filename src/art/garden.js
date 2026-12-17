const ink = '#131d2b'

// The same timber bed remains visible under the glass in the second stage.
export function garden(p, stage, building = false, season = 0) {
  const { rect, oval, line, glow } = p
  const glass = stage === 2
  if (glass || (building && stage === 1)) {
    if (glass) {
      oval(ink,26,19,25,17)
      oval('#47707b',26,19,23,15)
      oval('#94b2a1',26,20,22,14)
      oval('#e3ab61',26,21,21,12)
      rect(ink,1,18,51,15)
      rect('#537677',3,18,47,13)
      rect('#ac8050',5,18,43,12)
      rect('#ffd57c',9,18,35,12)
      glow(26,21,23,'#fff59caa')
      for (const x of [7,15,34,41]) line('#d6fff5bb',x,14,x+4,10,2)
      line('#fff0bc',17,6,25,4)
      rect('#baf6ff',5,20,1,5)
      rect('#ffe7ac',43,20,2,4)
    }
    for (const x of [2,13,26,39,50]) {
      const knee = 26 + Math.round((x-26)*0.82)
      const top = 26 + Math.round((x-26)*0.44)
      line(ink,x,16,knee,8,2)
      line(ink,knee,8,top,3,2)
      line('#bd8551',x,16,knee,8)
      rect(ink,x,17,2,16)
      rect('#a8653e',x,18,1,13)
    }
    rect(ink,14,2,26,2)
    rect('#eeb26a',15,2,24)
    rect(ink,23,0,8,2)
    rect(ink,0,16,54,3)
    rect('#da9651',1,16,52)
  }
  rect(ink,1,30,51,8)
  rect('#402736',3,30,47,5)
  for (const x of [4,49]) {
    rect(ink,x-1,21,3,16)
    rect('#c7814e',x,22,1,14)
  }
  if (stage) {
    for (const [x,y] of [[8,26],[15,21],[22,25],[30,22],[37,25],[44,23]]) {
      rect('#284436',x,y,2,7)
      for (const side of [-1,1]) {
        line('#213736',x,y+5,x+side*4,y+1,2)
        line('#56834b',x,y+3,x+side*3,y,2)
        rect('#bccc63',x+side*3,y,2)
        oval('#36563b',x+side*2,30,4,2)
        rect('#75924c',x+side*3,28,2,2)
      }
      oval('#922e30',x,y,2)
      rect(['#ffe166','#ff798c','#b296ec','#eff7ff'][season],x-1,y-1,3,2)
      rect('#ffdd77',x-1,y-1)
    }
  } else {
    for (let x=10;x<48;x+=8) rect('#84553c',x,31,4)
    line('#efd59c',5,24,49,24)
  }
  rect('#ad6038',2,33,49,3)
  rect('#efb667',2,33,49)
  for (const x of [4,24,47]) rect('#542f31',x,34,2,2)
}
