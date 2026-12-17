import { constellations } from '../game/collections.js'
import { yearOf } from '../game/calendar.js'
import { random } from './pixels.js'

const inks = ['#d29d39','#ae5146','#87639d','#57829b']
const petals = ['#ffda57','#ed8295','#b193e4','#faf0cb']
const shellColours = ['#f3a38b','#6284a6','#ec9764','#f2e8c5','#f9c954','#d2e6df','#ee8d35','#c2cce2']

function constellation(season,x,y,scale,holes=false) {
  const points=constellations[season].map(([a,b])=>[x+a*scale,y+b*scale])
  if (holes) return points.map(([a,b])=>'<circle cx="'+a+'" cy="'+b+'" r="4" fill="#513729"/>').join('')
  return '<polyline fill="none" points="'+points.join(' ')+'"/>'+points.map(([a,b])=>
    '<circle cx="'+a+'" cy="'+b+'" r="'+1.8*scale+'" fill="#ffdb6c"/>').join('')
}

export function specimen(f) {
  const s=f.season, dark='#352537', ink=inks[s]
  let picture=''
  if (f.id==='fish') {
    const flat=['Flunder','Scholle','Steinbutt'].includes(f.name)
    const color=['#6c939a','#a48249','#486e88','#5a927e','#96834e','#9a7341','#86957a','#796449'][Number(f.key.slice(5))]
    picture='<path fill="'+color+'" d="'+(flat?'M3 12l7 3 12-10 14 8 2 6-14 10-14-10-7 3z':
      'M2 10l9 5 10-6 10 2 7 6-4 4-14 2-9-5-9 5 2-6z')+'"/>'+
      '<path fill="none" d="M12 17l15 2m4-6-3 4 2 4M20 14l-4 3 6 1" stroke="#f8d993"/>'+
      '<circle fill="#fff2b7" cx="33" cy="16" r="2"/>'+
      (flat?'<path stroke="#db7337" stroke-width="3" d="M21 11h2m1 11h2m-11-8h2"/>':'<path d="M17 12l2 3m2-5 2 4m2-4 2 4"/>')
  } else if (f.id==='bloom') {
    picture='<path fill="#688052" d="M20 31l4-16-2 2-2 7-6-6-6-1 4 7 7 2-1 5zm1-6 9-7 4 1-4 5z"/>'
    for(let i=0;i<5+s;i++) picture+='<ellipse cx="22" cy="6" rx="'+(s===2?2:4)+'" ry="5" transform="rotate('+i*360/(5+s)+' 22 12)" fill="'+petals[s]+'"/>'
    picture+='<circle cx="22" cy="12" r="4" fill="#e49a30"/>'
  } else if (f.id==='post') {
    picture='<path fill="#f3d9a6" d="M4 7h32v21H4z"/><path d="M4 28l16-13 16 13M4 7l16 13L36 7" fill="#ffecc6"/>'+
      '<circle cx="20" cy="19" r="5" fill="'+ink+'"/><path d="M18 19h4m-2-2v4" stroke="#fff1bc"/>'
  } else if (f.id==='sky') {
    picture='<rect x="1" y="2" width="38" height="30" fill="#2c3b57"/><g stroke="#ffe0a2">'+constellation(s,5,8,1)+'</g>'
  } else if (f.id==='sleep') {
    picture='<path fill="#f9ce70" d="M26 3a13 13 0 1 0 8 21A16 16 0 0 1 26 3Z"/>'+
      '<path fill="'+petals[s]+'" d="M31 4l1 5 5 2-5 1-1 6-2-6-5-1 5-2zM3 28v-4h5a6 6 0 0 1 11-2 6 6 0 0 1 10 6z"/>'
  } else {
    const i=s+(f.id==='rare'?4:0)
    const shapes=['M4 17Q21-9 36 17Q27 40 4 17','M9 29Q3-1 33 5Q38 22 9 29','M3 18Q16-5 37 15Q29 36 3 18','M3 20Q11-4 35 13Q40 30 3 20',
      'M5 19Q1 3 19 5Q38 2 35 19L25 28H14Z','M7 26L4 13 11 4 29 6 36 14 30 26 16 30Z','M12 30L7 9 18 3 35 9 32 16Z','M4 18L13 7 26 5 36 14 28 24 11 27Z']
    picture='<path fill="'+shellColours[i]+'" d="'+shapes[i]+'"/><path fill="none" stroke="#704439" d="'+
      ['M8 16q12 14 24 0M11 13q10 10 18 0','M11 25q3-14 18-17M13 25l15-12','M8 18q10 11 24-2M11 15q10 10 18-2','M9 17q12-9 23 0M11 20q9-6 15-2',
        'M18 26L8 13m11 12L14 8m6 17V7m1 18 5-17m-4 18 10-14','M10 19l2-8 13-1 5 7-7 6-10-1z','M13 24l-2-13m3 13 6-17m-5 17 14-14','M8 18l7-7 13-2M9 21l18-6M13 24l14-5'][i]+
        '"/><path stroke="#fff3c9" d="M14 10l5-3"/>'
  }
  return '<svg class="specimen" viewBox="0 0 40 34" aria-hidden="true" stroke="'+dark+'" stroke-width="1.3" stroke-linejoin="round">'+picture+'</svg>'
}

export function starPlate(season,holes=false) {
  const shape=['zwei geknickte Flügel','zwei Arme und ein Schaft','eine Raute mit Spitze','eine ansteigende Zickzacklinie'][season]
  return '<svg class="sketch" role="img" aria-label="'+(holes?'Löcher im Brief':'Sterne')+' · '+shape+
    '" viewBox="0 0 280 98" stroke="#52362c" stroke-width="1.5">'+constellation(season,80,13,4,holes)+'</svg>'
}

const landmarks=[
  '<path d="M-39-15L-23 0H22L41-19 4-11Z"/><path stroke-width="3" d="M-19-4l-6-24M-7-5l-3-19M5-5v-17m14 18 4-22"/>',
  '<path stroke-width="5" d="M-32 0v-24M-15 0v-17M4 0v-20M24 0v-26M36 0v-19"/><path fill="none" d="M-32-18q10 14 17 4m39-9q6 16 12 7"/>',
  '<path d="M-46 0l17-26 20-10 19-1 18 10L45 0H22L11-20 1-24-11-19-20 0Z"/>',
  '<path stroke-width="3" d="M-14 0L0-33 14 0M-8-13H8"/><path d="M-10-28L0-45 10-28Z"/><path stroke="#ffe6aa" d="M-6-32H6"/>',
  '<path d="M-8 0L-4-32H5L9 0ZM-9-39L0-47 10-39Z"/><path fill="#ffde80" d="M-5-39H6V-32H-5Z"/><path stroke="#ffdb7c" d="M-6-36l-50 3"/>',
  [-24,0,24].map((x,i)=>'<g transform="translate('+x+' 0)"><path d="M-10 0v-16L0-'+(25+i*2)+' 10-16V0Z"/><path fill="#ffe199" d="M-4-13h6v8h-6Z"/></g>').join(''),
  '<path d="M-31-8H31L19 0H-19ZM0-7V-41"/><path fill="#ffebae" d="M-4-12H-25L-4-35ZM3-40L24-12H3Z"/>',
  '<path d="M-11 0l5-31h12L11 0ZM-8-31l8-10 8 10Z"/><path stroke-width="5" d="M-22-44L22-10M-17-5L17-49"/>',
]

// The same dated sheet always has the same headlands, sea and light.
export function panorama(sheet,subject) {
  const randomInt=random(yearOf(sheet.at)*271+subject.motif*13+sheet.side)
  const night=sheet.side===1, x=randomInt(100,185)
  let marks=''
  for(let i=0;i<38;i++) marks+='<path d="M'+randomInt(1,270)+' '+randomInt(69,97)+'h'+randomInt(4,22)+'"/>'
  let hills='M0 65'
  for(let i=0;i<=280;i+=10) hills+='L'+i+' '+Math.round(52-10*Math.sin(i/30)+randomInt(-5,5))
  return '<svg class="sketch" role="img" aria-label="'+subject.name+'" viewBox="0 0 280 98" stroke="#52362c">'+
    (night?'<rect width="280" height="98" fill="#394460"/><circle cx="51" cy="24" r="13" fill="#ffe4a0"/>':'')+
    '<path d="'+hills+'V65Z" fill="'+(night?'#67667a':'#b78755')+'"/><path d="M0 65H280"/>'+
    '<g transform="translate('+x+' 65)" fill="#3c2b2b" stroke="#342427">'+landmarks[subject.motif+4*sheet.side]+'</g>'+
    '<g stroke="'+(night?'#e4c990':'#684832')+'">'+marks+'</g></svg>'
}
