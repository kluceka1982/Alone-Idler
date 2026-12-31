import { actionLabel, english, locale } from './language.js'
import { DAYS_PER_YEAR, yearOf } from './game/calendar.js'
import { HOUR, MAX_STORE } from './game/supplies.js'
import { lanternPieces } from './game/recipes.js'
import { lanternOpen } from './game/lantern.js'
import { recipes, furniture, outdoor, bedroomPieces, canCraft, craft, furnish, volumeYears, goals, planTitle, startPlan, selectPlan, target } from './game/workshop.js'
import { buildQuote, buildings, crafting, reserveBuild } from './game/construction.js'
import { stamp } from './almanac.js'
import { glyph, icon } from './art/icons.js'
import { furnishingIcon } from './art/furnishings.js'

const number = n => n.toLocaleString(locale)
const $ = id => document.getElementById(id)
const tabs = ['room','bedroom','lantern','years','plans']

function yearDays(year) {
  return (english ? 'Tage ' : 'Tag ') + ((year-1)*DAYS_PER_YEAR+1) + '–' + year*DAYS_PER_YEAR
}

export function yearLabel(year) {
  return 'Jahr ' + year + ' · ' + yearDays(year)
}

const headings=['Holz gesammelt','Fisch geangelt','Leuchtfeuer','Ankünfte']
function yearFigures(w,year) {
  if(year<yearOf(w.built)) return
  const {wood,fish,lit,ships}=w.years[year] ?? { lit:0, fish:0, wood:0, ships:0 }
  const hours=Math.floor(lit/HOUR)+' h '+Math.floor(lit/60000)%60+' min'
  return [number(wood),number(fish),hours,number(ships)]
}

export function yearSummary(w,year) {
  const values=yearFigures(w,year)
  if(!values) return '<p>Damals habe ich noch keine Bilanz geführt. Meine Aufzeichnungen aus diesem Jahr sind hier gesammelt.</p>'
  const since=year===yearOf(w.built)?' ab '+stamp(w.built):''
  return '<h3>Meine Bilanz'+since+'</h3><dl class="forecast">'+
    headings.map((name,i)=>'<dt>'+name+'</dt><dd>'+values[i]+'</dd>').join('')+'</dl>'
}

export function yearTable(w,years) {
  const values=years.map(n=>yearFigures(w,n))
  const rows=headings.map((label,i)=>'<tr><th scope="row">'+label+'</th>'+
    values.map(v=>'<td>'+(v?.[i]??'–')+'</td>').join('')+'</tr>')
  const note=values.some(v=>!v)?'<p>Für die Jahre vor der Werkbank habe ich noch keine Bilanz geführt.</p>':''
  const since=years.includes(yearOf(w.built))?'<p>Die erste Bilanz beginnt am '+stamp(w.built)+'.</p>':''
  return '<table class="year-table"><thead><tr><th>Bilanz</th>'+
    years.map(n=>'<th scope="col">Jahr '+n+'</th>').join('')+'</tr></thead><tbody>'+
    rows.join('')+'</tbody></table>'+note+since
}

function planName(plan) {
  const name = document.createElement('span')
  name.textContent = planTitle(plan)
  return name.innerHTML
}

export function completedPlans(w,year) {
  return [...w.plans.entries()].filter(([,p]) => p.finished !== null && (!year || yearOf(p.finished) === year))
    .sort(([,a],[,b]) => b.finished-a.finished)
    .map(([index,p]) => planEntry(p,index)).join('')
}

export function planEntry(p,index) {
  return '<article data-entry="plan-' + index + '"><small>Vorhaben erfüllt · ' + stamp(p.finished) + '</small><h3>' + planName(p) +
    '</h3><p>' + number(p.amount) + ' ' + goals[p.kind].unit + '</p></article>'
}

export function createWorkshop(state,actions,prices,readVolume,timerText,closeMenu) {
  const dialog = $('workshop'), content = $('shop-content'), body = $('crafts')
  const tabsBar = content.querySelector('.book-tabs')
  // Keep focused controls below the tabs as they wrap or move between views.
  new ResizeObserver(() => {
    content.style.setProperty('--shop-tabs-height', tabsBar.offsetHeight + 'px')
  }).observe(tabsBar)
  let page, year, last
  $('workshop-title').insertAdjacentHTML('afterbegin',glyph('hammer'))
  dialog.querySelector('.close').onclick = content.querySelector('.done').onclick = close
  $('bench').onclick = () => open()

  function purchase(key,label) {
    const name = key==='bench' || key==='binding' ? label : actionLabel(recipes[key].name, 'herstellen')
    const time=recipes[key].duration
    return (time?'<small>'+timerText(time,true)+'</small>':'')+
      '<div class="offer"><span class="details"></span><button data-label="'+label+'" data-name="'+name+'" data-buy="'+key+'">'+label+'</button></div>'
  }

  function room(w, tower=false) {
    if (!w) return '<div class="blueprint">' + furnishingIcon('bench') +
      '<h3>Ein Platz zum Arbeiten</h3><p>An der Werkbank kann ich Stücke für die Stube und das Schlafzimmer anfertigen und nach jedem Winter meine Aufzeichnungen binden. Sobald der erste Band im Regal steht, will ich mir eigene Ziele setzen.</p></div>' +
      (state.plot < 2 ? '<p>Stelle zuerst unter „Insel &amp; Vorräte“ das Gewächshaus fertig.</p>' : '') +
      purchase('bench','Werkbank bauen')
    return (tower?'<p>Die schlichte Einrichtung bleibt im Turm. Die neuen Stücke kannst du jederzeit kostenlos aufstellen und wegräumen.</p>':'<p>Sobald der Weg zu den oberen Klippen offen ist, hängt die Hängematte dort zwischen zwei Kiefern. Im Frühling und Sommer kannst du in der Hängematte von 10 bis 18 Uhr dösen, wenn der Boden trocken ist und weder Regen noch Nebel aufziehen. Das Vogelhäuschen kommt vors Stubenfenster. Im Winter kommen die Vögel bei Tageslicht und ruhigem Wetter von selbst. Du kannst der Katze das Häuschen im Winter auch zeigen, wenn es leer ist. Alle Stücke kannst du kostenlos wegräumen und wieder aufstellen.</p>') +
      (tower?'<p>Wenn du ein Möbelstück wegräumst, lege ich auch das Zubehör beiseite. Stellst du das Zubehör wieder auf, hole ich das passende Möbelstück dazu.</p>':'') +
      (tower?lanternPieces:[...furniture,...outdoor]).map(key => {
        const shown = w.pieces[key]?.shown
        const support=recipes[key].support
        const needs=support && !w.pieces[support] ? '<small>'+buildQuote(state,key).blocked+'</small>' : ''
        return '<article>' + furnishingIcon(key) + '<h3>' + recipes[key].name + '</h3>' + needs +
          (shown === undefined ? purchase(key,'Herstellen') :
            '<button data-piece="' + key + '" aria-label="' + actionLabel(recipes[key].name, shown ? 'wegräumen' : 'aufstellen') +
            '">' + (shown ? 'Wegräumen' : 'Aufstellen') + '</button>') + '</article>'
      }).join('') + (tower?'<button class="visit">Zur Laternenkammer</button>':'<button class="visit">Zur Wärterstube</button>')
  }

  function bedroom(w) {
    if (!w) return room(w)
    return '<p>Im Schlafzimmer kannst du die fertigen Stücke unter „Einrichten“ kostenlos aufstellen oder wegräumen. Im Schein der Messinglampe kannst du von 17 bis 24 Uhr lesen.</p>' +
      bedroomPieces.map(key => '<article>' + furnishingIcon(key) + '<h3>' + recipes[key].name + '</h3>' +
        (w.pieces[key] ? '<button data-place="' + key + '">' + (w.pieces[key].shown ? 'Im Zimmer ansehen' : 'Zum Einrichten') + '</button>' :
          purchase(key,'Herstellen')) + '</article>').join('') + '<button class="visit">Zum Schlafzimmer</button>'
  }

  function years(w) {
    const choices = volumeYears(state)
    const bound = n => w.bound.includes(n)
    if (!choices.includes(year)) year = choices.find(n => !bound(n)) ?? choices[0]
    const current = yearOf(state.elapsed)
    return '<p>Aktueller Jahrgang · ' + yearLabel(current) + '</p><p>Nach dem Winter binde ich die Blätter zu einem Band. Auch ältere Jahrgänge kann ich später noch binden.</p>' +
      (choices.length ? '<label for="year">Abgeschlossene Jahrgänge</label><select id="year" aria-describedby="year-days">' +
        choices.map(n => '<option value="' + n + '"' + (n===year?' selected':'') + '>' +
          'Jahr ' + n + (bound(n)?' · gebunden':'') + '</option>').join('') + '</select>' +
        '<small id="year-days">' + yearDays(year) + '</small>' +
        yearSummary(w,year) + (bound(year) ? '<button data-read>Im Logbuch lesen</button>' :
          purchase('binding','Jahrgang binden')) : yearSummary(w,current)) +
      '<p>' + w.bound.length + (w.bound.length === 1 ? ' Band' : ' Bände') + ' im Regal</p>'
  }

  function plans(w) {
    if (!w.bound.length) return '<p>Sobald du deinen ersten Jahrgang gebunden hast, kannst du dir hier eigene Ziele setzen.</p>' +
      '<button data-shop="years">Zu den Jahrgängen</button>'
    const available = new Set(Object.keys(goals))
    const pending = w.plans.map((p,i) => {
      if (p.finished !== null) return ''
      available.delete(p.kind)
      return '<article><h3>' + planName(p) + '</h3><span data-count="' + i + '"></span>' +
        '<progress aria-label="Fortschritt" max="' + target(p) + '"></progress>' +
        '<button data-plan="' + i + '">' + (w.active === i ? 'Pausieren':'Fortsetzen') + '</button></article>'
    }).join('')
    const locked = state.store < MAX_STORE
    if (locked) available.delete('ships')
    const options = [...available].map(k => '<option value="' + k + '">' + goals[k].label + '</option>').join('')
    return '<p>Für jede Tätigkeit kannst du ein Vorhaben offen haben. Nur das aktive Vorhaben zählt weiter. Wenn du pausierst oder wechselst, bleibt dein Fortschritt erhalten. Die Wimpel am Fenster erinnern an deine jüngsten Erfolge.</p>' +
      (locked ? '<p>Ab Lagerstufe 5 kannst du dir auch die Ankunft von Schiffen zum Ziel setzen.</p>' : '') +
      pending + (options ?
        '<form id="plan"><h3>Eigenes Vorhaben</h3><label for="kind">Tätigkeit</label><select id="kind">' + options +
        '</select><label for="amount" id="unit"></label><input id="amount" type="number" inputmode="numeric" required>' +
        '<label for="title">Name (optional)</label><input id="title" maxlength="48">' +
        '<button>Vorhaben beginnen</button></form>' : '') + completedPlans(w)
  }

  function setGoal() {
    const goal = goals[$('kind').value]
    $('unit').textContent = goal.unit + ' · mindestens ' + number(goal.min)
    $('amount').min = $('amount').value = goal.min
    $('amount').max = goal.min * 1000
    $('title').placeholder = goal.label
  }

  function render(next, message = '') {
    page = next
    const w = state.workshop
    tabsBar.hidden = !w
    for (const tab of tabsBar.querySelectorAll('button')) tab.setAttribute('aria-pressed',tab.dataset.shop === page)
    tabsBar.querySelector('[data-shop=lantern]').hidden=!lanternOpen(state)
    body.innerHTML = page==='lantern'?room(w,true):{room,bedroom,years,plans}[page](w)
    $('shop-result').textContent = message
    if ($('year')) $('year').onchange = e => {
      year = Number(e.target.value)
      render('years')
      $('year').focus()
    }
    if ($('plan')) {
      setGoal()
      $('kind').onchange = setGoal
      $('plan').onsubmit = e => {
        e.preventDefault()
        const kind = $('kind').value
        if (actions.workshop(startPlan,kind,$('amount').valueAsNumber,$('title').value.trim() || undefined)) {
          render('plans','Vorhaben begonnen.')
          body.querySelector('[data-plan="' + w.active + '"]').focus()
        }
      }
    }
    last = null
    refresh()
  }

  function open(next='room') {
    closeMenu()
    dialog.showModal()
    render(next)
    dialog.scrollTop = 0
  }

  // The upgrades menu and the room shortcuts share one set of workshop controls.
  function embed(cards) {
    cards.append(content)
    render('room')
    content.scrollTop = 0
  }

  function detach() {
    if (content.parentElement !== dialog) dialog.append(content)
  }

  function close() {
    if (dialog.open) dialog.close()
    else closeMenu()
  }

  content.onclick = e => {
    const button = e.target.closest('button')
    if (!button) return
    const {shop,buy,piece,plan,read} = button.dataset
    if (tabs.includes(shop)) {
      render(shop)
      const scroller = dialog.open ? dialog : content
      scroller.scrollTop = 0
      tabsBar.querySelector('[aria-pressed=true]').focus({preventScroll:true})
    } else if (button.matches('.visit,[data-place]')) {
      close()
      if (page==='lantern') return actions.view.showLantern()
      if (!actions.view.inside) $('enter').click()
      if (page === 'bedroom') {
        $('to-bedroom').click()
        if (button.dataset.place) {
          $('decorate').click()
          document.querySelector('[data-decor="' + button.dataset.place + '"]').focus()
        }
        return
      }
      if (actions.view.bedroom) $('to-study').click()
      if (actions.view.chartroom) $('from-chartroom').click()
      $('bench').focus()
    } else if (read !== undefined) {
      close()
      readVolume(year)
    } else if (buy) {
      const reserve=button.dataset.reserve==='yes'
      if(!actions.workshop(reserve?reserveBuild:craft,buy,year)) return
      if(buy==='binding') {
        render(page,'Jahr '+year+' ist gebunden.')
        body.querySelector('[data-read]').focus()
      } else {
        $('shop-result').textContent=''
        refresh()
        if(button.disabled) $('craft-status').focus()
      }
    } else if (piece && actions.workshop(furnish,piece)) {
      render(page)
      body.querySelector('[data-piece="' + piece + '"]').focus()
    } else if (plan !== undefined && actions.workshop(selectPlan,Number(plan))) {
      render(page)
      body.querySelector('[data-plan="' + plan + '"]').focus()
    }
  }

  function refresh() {
    const w = state.workshop
    if ($('bench').hidden !== !w) $('bench').hidden = !w
    if (!dialog.open && content.parentElement === dialog) return
    const current = yearOf(state.elapsed)
    const order=crafting(state) ?? (state.jobs.bench!==undefined?'bench':undefined)
    const status=$('craft-status')
    const lines=[]
    if(order) lines.push(recipes[order].name+' · noch '+timerText(state.jobs[order]-state.elapsed))
    else if(w) lines.push('Fertigungsplatz frei')
    if(state.queued) lines.push('Vorgemerkt · '+buildings[state.queued].name)
    const text=lines.join(' · ')
    status.hidden=!text
    if(status.textContent!==text) status.textContent=text
    if(last?.order && !state.jobs[last.order] && (page==='room' || page==='bedroom' || page==='lantern')) {
      const focused=document.activeElement===status
      const done=last.order
      render(page,recipes[done].name+' · fertig')
      if(focused) (body.querySelector('[data-place="'+done+'"],[data-piece="'+done+'"]') ??
        tabsBar.querySelector('[data-shop="'+page+'"]')).focus({preventScroll:true})
      return
    }
    if (last && page === 'years' && last.year !== current) return render(page)
    if (last && !w && last.plot !== state.plot) return render(page)
    if (last && page === 'plans' && last.active !== w.active) {
      // Completing a plan in the background must not erase a new draft.
      const draft = $('plan') && {kind:$('kind').value, amount:$('amount').value, title:$('title').value, focus:document.activeElement.id}
      render(page,'Vorhaben erfüllt.')
      if (draft) {
        $('kind').value = draft.kind
        setGoal()
        $('amount').value = draft.amount
        $('title').value = draft.title
        if (['kind','amount','title'].includes(draft.focus)) $(draft.focus).focus({preventScroll:true})
      }
      return
    }
    const inventory = [state.wood,state.fish,state.coins,state.plot,state.queued,...Object.keys(state.jobs)].join()
    if (last?.inventory !== inventory) {
      $('shop-stock').innerHTML = ['wood','fish','coins'].map(k =>
        '<span>' + icon(k) + number(state[k]) + '</span>').join('')
      for (const b of body.querySelectorAll('[data-buy]')) {
        const key = b.dataset.buy
        const offer=key==='binding'?null:buildQuote(state,key)
        const reserve=offer?.queued || offer?.canQueue
        b.dataset.reserve=reserve?'yes':'no'
        b.disabled=!reserve && !canCraft(state,key,year)
        b.textContent=offer?.queued?'Vormerkung aufheben':offer?.canQueue?'Vormerken':
          offer?.building?'In Arbeit':offer?.full?'Belegt':b.dataset.label
        b.setAttribute('aria-label',b.textContent===b.dataset.label?b.dataset.name:recipes[key].name+' · '+b.textContent)
        b.previousElementSibling.innerHTML=offer?.building?'Bezahlt':prices(Object.entries(recipes[key].price),bedroomPieces.includes(key) || lanternPieces.includes(key))
      }
    }
    if (!last || last.second !== Math.floor(state.elapsed/1000)) {
      for (const el of body.querySelectorAll('[data-count]')) {
        const p = w.plans[el.dataset.count]
        el.textContent = planProgress(p)
        el.nextElementSibling.value = p.progress
      }
    }
    last = { inventory, order, active: w?.active, year: current, plot: state.plot, second: Math.floor(state.elapsed/1000) }
  }
  return { open, refresh, embed, detach }
}

export function planProgress(plan) {
  const done = plan.kind === 'lit' ? Math.floor(plan.progress/HOUR) + ' h ' +
    Math.floor(plan.progress/60000)%60 + ' min' : number(plan.progress)
  return done + ' / ' + number(plan.amount) + ' ' + goals[plan.kind].unit
}
