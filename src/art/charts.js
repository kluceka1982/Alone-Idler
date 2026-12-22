// Small ink drawings on the same sheet let the player compare both bearings.
export function sketch(key) {
  if(key==='mistShip') return '<svg class="sketch" role="img" aria-label="Ein Segel mit einem roten Schwalbenflicken" viewBox="0 0 280 98" fill="none" stroke="#573f31" stroke-width="1.5">'+
    '<path d="M11 80h65m14 7h66m20-5h80M30 70h56m114 0h38M84 65h114l-17 13h-81zm53-1V6m-2 7L97 59h38zm6 1q26 2 44 43l-44 2zM104 66l-9-24 34-21m14-10 55 54"/>'+
    '<path fill="#a54327" stroke="none" d="M149 32l10 5 9-4-8 9-2 6-3-7z"/><path fill="#ffc868" d="M178 58h6v7h-6z"/><path opacity=".5" d="M10 44h93m63 7h101M75 26h43m-72 7h38m100 3h47"/></svg>'
  if(key==='ruins') return '<svg class="sketch" role="img" aria-label="Die beiden Pfeiler des Westtors im Watt" viewBox="0 0 280 98" fill="none" stroke="#573f31" stroke-width="1.5">'+
    '<path d="M1 56h278M4 49l16-6 14 2 16-8 12 3 8-2 17 10m109 3 26-9 10 2 21-7 14 6 13-1M16 63h48m-48 12h17m4-4h52m-13 9h43m-20 8h64m-8-20h35m8 10h43m-16-9h29"/>'+
    '<path fill="#94704a" d="M53 70l6-14 16-3 10-37 12-4 9 5-7 55zm124 1 1-55 13-4 8 5 5 36 18 2 6 17z"/><path d="M85 17l10 4-6 50m95-55 4 54M81 33h22m-29 21h26m79-23h22m-24 19h25m-92 10 9 2 19-9 16 6m-40 15h28m-3 5h31"/></svg>'
  if(key==='homecoming') return '<svg class="sketch" role="img" aria-label="Die Insel zwischen den Pfeilern des Westtors" viewBox="0 0 280 98" fill="none" stroke="#573f31" stroke-width="1.5">'+
    '<path d="M0 75H280M37 74l18-12 22-4 16-14 28-2 14-7 43 4 14 15 34 8 19 13M104 44V33l8-7 10 7v9m-17-9h17m9 4 3-24h12l3 25m-17-24h16m-13-2V7l5-4 5 4v5m-10-5h10M91 68h32m-28 0v7m24-7v7"/>'+
    '<path fill="#927359" d="M15 81l6-48 12-4 7 52zm216 0 5-45 14-3 9 48z"/><path d="M5 84h56m8 6h37m15-9h31m-24 5h20m33 5h28m17-6h49M158 38l9-15 9 16m-10-11v20M60 26l5-2 5 2 4-2 6 2"/></svg>'
  const map=key==='map'||key==='coast', gap=key==='glass'
  const drawing=map?
    '<path fill="#94704a" d="M167 0h113v98h-60l-6-14-19-4 9-15-30-8 9-14-22-9 12-10-19-10z"/><path d="M182 50h-42v4h43M188 43l3-22h7l4 22zm1-23 5-6 7 6z"/><circle cx="75" cy="51" r="20" stroke-dasharray="3 4"/><path d="M242 51V9m-17 22h34m-17-19-4 16h8z"/><circle cx="242" cy="31" r="13"/>':
    '<path fill="#534638" d="M51 79l25-14 17-28 15-17 19-9 26 1 11 8 14 18 11 29 22 12h-42l-7-28-9-16-12-5-13 3-10 14-9 32z"/>'+
    [42,56,70].filter(y=>!gap||y!==56).map(y=>'<circle fill="#135940" stroke="#194637" cx="140" cy="'+y+'" r="3.5"/>').join('')
  const coast=key==='coast'?'<path fill="#886745" d="M0 0h46l-5 15 28 11-8 9 25 14-22 8 4 15-35 2 6 10-19 14H0z"/><path stroke-dasharray="3 4" d="M86 49l100-6M64 57l123-14"/>':''
  const alt=coast?'Eine zweite Küste im Westen.':map?'Alte Seekarte mit dem Turm im Osten und offener See im Westen.':gap?'Zwei grüne Punkte, oben und unten.':'Drei grüne Punkte übereinander.'
  return '<svg class="sketch" role="img" aria-label="'+alt+'" viewBox="0 0 280 98" fill="none" stroke="#553e2d" stroke-width="1.5">'+
    '<path opacity=".5" d="M0 79h280M17 86h55m6-2h49m20 1h100M54 91h101m7 1h34M9 35h29m-21 4h13M225 63h30m-25 4h15"/>'+drawing+coast+'</svg>'
}
