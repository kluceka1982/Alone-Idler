// Small landmarks on the same 32-pixel grid as the activity icons.
const ink='#0b1426', wood='#934e32', oak='#e59a52', ivory='#fff1bc', gold='#ffc452'
const coral='#ed6441', brick='#a53629', sea='#2d779d', foam='#8ee1df'

function water({rect}) {
  rect(sea,1,21,30,4)
  rect('#23527c',4,25,24,3)
  rect(foam,1,21,10)
  rect(foam,22,22,9)
  rect(foam,6,26,6)
  rect(foam,16,28,8)
  rect(ivory,24,24,4)
}

export const destinationIcons = {
  'place-coast'(p) {
    const {rect,poly,oval}=p
    oval(gold,21,10,6)
    oval('#ff9750',21,12,5,4)
    rect(ivory,20,10,10)
    water(p)
    poly(ink,10,13,22,13,28,30,4,30)
    for (const [x,y,h] of [[11,14,2],[10,17,2],[9,20,3],[8,24,4]]) {
      rect(wood,x,y,32-2*x,h+1)
      rect(oak,x,y,32-2*x,h)
      rect(ivory,x,y,32-2*x,1)
    }
    for (const [x,y] of [[7,10],[21,10],[3,17],[25,17]]) {
      rect(ink,x,y,5,11)
      rect(wood,x+1,y+1,3,9)
      rect(oak,x+1,y+1,1,9)
      rect(ivory,x+1,y+1,3,2)
    }
  },
  'place-study'({rect,oval,poly}) {
    // Reading chair and floor lamp.
    rect(wood,23,8,3,20)
    rect(gold,24,8,1,18)
    rect(oak,21,27,8,2)
    poly(ink,20,2,28,2,32,12,16,12)
    poly(gold,21,3,27,3,30,11,18,11)
    rect(ivory,19,9,10,2)
    rect(ink,4,9,16,21)
    oval(ink,12,10,8,5)
    oval(coral,12,11,7,5)
    rect(brick,5,11,14,11)
    rect('#ce4936',7,9,10,8)
    for(const x of [8,14]) rect('#8c302c',x,12,2,2)
    rect(ink,1,17,22,10)
    rect(coral,3,18,18,6)
    rect(wood,3,24,18,2)
    rect('#ffb15e',6,18,12,2)
    for(const x of [4,19]) {
      oval(ink,x,17,3)
      oval(coral,x,17,2)
      rect('#ffb15e',x-1,16,3)
      rect(oak,x,26,2,3)
    }
    rect(ink,7,27,10,3)
  },
  'place-bedroom'({rect,poly}) {
    poly(gold,20,2,19,6,22,9,26,9,23,12,18,11,16,8,16,5)
    rect(ivory,26,3,1,5)
    rect(ivory,25,5,3)
    rect(ink,2,14,28,12)
    rect(ivory,5,12,9,5)
    rect('#9dbbd2',6,16,9,2)
    rect('#3274ab',12,14,16,9)
    rect('#8fe0ea',12,14,16,2)
    rect('#68b5d3',14,16,2,6)
    rect(wood,3,22,26,3)
    rect(oak,4,22,24,1)
    for(const [x,y] of [[1,8],[26,15]]) {
      rect(ink,x,y,5,29-y)
      rect(wood,x+1,y+1,3,27-y)
      rect(oak,x+1,y+1,1,27-y)
      rect(gold,x+1,y+1,3,2)
    }
  },
  'place-lantern'({rect,poly,oval}) {
    rect('#ffc25785',1,9,30,12)
    poly('#ffec93',1,13,30,14,30,16,1,17)
    rect(ink,7,8,18,16)
    rect('#d05c24',9,10,14,11)
    oval(gold,16,15,6,5)
    oval('#fffad0',16,15,3,4)
    for(const x of [11,20]) rect(wood,x,10,1,11)
    poly(ink,4,10,16,2,28,10)
    poly(coral,7,9,16,3,25,9)
    rect(gold,15,1,2,3)
    rect(ink,4,21,24,4)
    rect(oak,5,22,22,1)
    rect(ivory,8,25,16,5)
    rect(brick,8,26,16,3)
  },
  'place-bay'(p) {
    const {rect,poly}=p
    water(p)
    rect(ink,14,3,3,20)
    rect(oak,15,3,1,19)
    poly(coral,16,3,24,5,16,7)
    poly(ivory,13,6,13,19,3,19)
    poly('#ffd17b',18,8,28,19,18,19)
    poly(ink,2,20,31,20,25,26,8,26)
    poly(coral,5,21,28,21,24,25,9,25)
    rect(ivory,6,21,21)
    rect(foam,13,25,12)
  },
  'place-cliffs'(p) {
    const {rect,poly,line}=p
    water(p)
    poly(ink,2,13,22,12,19,21,21,28,2,28)
    poly('#937269',3,14,20,13,17,21,19,27,3,27)
    poly('#e2aa73',12,14,20,14,16,21,18,26,14,24)
    poly('#584956',5,17,10,16,8,23,11,27,4,27)
    rect('#388161',2,13,20,3)
    rect('#b7d76b',3,12,18,2)
    for(const [x,y] of [[7,2],[14,5]]) {
      rect(wood,x,9,2,4)
      poly('#27836b',x-4,11,x,y,x+5,11)
      line('#80c979',x-3,10,x,y)
    }
    line(ivory,21,8,25,10)
    line(ivory,25,10,29,6)
  },
  'place-chartroom'({rect,poly,oval,line}) {
    poly(ink,1,6,11,3,21,6,31,3,31,26,21,29,11,26,1,29)
    poly(ivory,2,7,11,4,21,7,30,4,30,25,21,28,11,25,2,28)
    poly('#e6ab61',11,4,21,7,21,28,11,25)
    poly('#449f99',2,7,9,5,8,10,5,12,8,17,2,21)
    poly('#449f99',20,27,23,21,27,20,30,16,30,25)
    for(const [x,y] of [[6,23],[9,21],[13,20],[13,16],[11,13],[14,10]]) rect(brick,x,y,2,2)
    oval(ink,23,11,6)
    oval(gold,23,11,5)
    oval('#fef1cf',23,11,4)
    line(ink,22,11,20,14,2)
    line(brick,23,10,25,7,2)
  },
}
