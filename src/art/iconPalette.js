// The menu uses the same logical pixels in both graphics modes.
export const ink='#081323', oak='#a45931', brass='#dc8a36', gold='#ffcb59', cream='#fff2bf'
export const red='#e35339', blue='#467f9f', pale='#9ae1ea', steel='#54708b', silver='#cfecf4'
export const green='#438976', mint='#95d77c', wine='#903831', navy='#235078'

export function plank({rect},x,y,w,h=5) {
  rect(ink,x,y,w,h)
  rect(oak,x+1,y+1,w-2,h-2)
  rect(brass,x+1,y+1,w-2,2)
  rect(gold,x+2,y+1,w-5)
}

export function star({poly},x,y,r,c=cream) {
  poly(c,x,y-r,x+2,y-2,x+r,y,x+2,y+2,x,y+r,x-2,y+2,x-r,y,x-2,y-2)
}

export function dial({oval,rect},x,y,r,c=cream) {
  oval(ink,x,y,r)
  oval(brass,x,y,r-1)
  oval(gold,x,y-1,r-2)
  oval(oak,x,y,r-3)
  oval(c,x,y,r-4)
  rect(cream,x-4,y-r+2,6,2)
}

export function sea({rect}) {
  for(const [x,y,w] of [[1,24,10],[13,25,9],[23,24,8],[6,28,12],[20,28,7]]) {
    rect(blue,x,y,w,3)
    rect(pale,x,y,w-2)
  }
}
