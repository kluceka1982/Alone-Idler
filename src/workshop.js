import { DAYS_PER_YEAR, yearOf } from './game/calendar.js'
import { HOUR, MAX_STORE } from './game/supplies.js'
import { recipes, furniture, outdoor, bedroomPieces, canCraft, craft, furnish, volumeYears, goals, startPlan, selectPlan, target } from './game/workshop.js'
import { stamp } from './almanac.js'
import { glyph, icon } from './art/icons.js'
import { furnishingIcon } from './art/furnishings.js'

const number = n => n.toLocaleString('de-DE')
const $ = id => document.getElementById(id)
const tabs = ['room','bedroom','years','plans']

export function yearLabel(year) {
  return 'Jahr ' + year + ' · Tag ' + ((year-1)*DAYS_PER_YEAR+1) + '–' + year*DAYS_PER_YEAR
}

export function yearSummary(w,year) {
  if (year < yearOf(w.built)) return '<p>Damals habe ich noch keine Bilanz geführt. Meine Aufzeichnungen aus diesem Jahr sind hier gesammelt.</p>'
  const totals = w.years[year] ?? { lit:0, fish:0, wood:0, ships:0 }
  const since = year === yearOf(w.built) ? ' ab ' + stamp(w.built) : ''
  const hours = Math.floor(totals.lit/HOUR) + ' h ' + Math.floor(totals.lit/60000)%60 + ' min'
  return '<h3>Meine Bilanz' + since + '</h3><dl class="forecast">' +
    '<dt>Holz gesammelt</dt><dd>' + number(totals.wood) + '</dd>' +
    '<dt>Fisch geangelt</dt><dd>' + number(totals.fish) + '</dd>' +
    '<dt>Leuchtfeuer</dt><dd>' + hours + '</dd><dt>Ankünfte</dt><dd>' + number(totals.ships) + '</dd></dl>'
}

function planName(plan) {
  const name = document.createElement('span')
  name.textContent = plan.title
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

export function createWorkshop(state,actions,prices,readVolume) {
  const dialog = $('workshop'), body = $('crafts')
  let page, year, last
  $('workshop-title').insertAdjacentHTML('afterbegin',glyph('hammer'))
  dialog.querySelector('.close').onclick = dialog.querySelector('.done').onclick = () => dialog.close()
  $('bench').onclick = () => open()

  function purchase(key,label) {
    const name = key==='bench' || key==='binding' ? label : recipes[key].name + ' herstellen'
    return '<div class="offer"><span class="details"></span><button aria-label="' + name + '" data-buy="' + key + '">' + label + '</button></div>'
  }

  function room(w) {
    if (!w) return '<div class="blueprint">' + furnishingIcon('bench') +
      '<h3>Ein Platz zum Arbeiten</h3><p>An der Werkbank kann ich Stücke für die Stube und das Schlafzimmer anfertigen und nach jedem Winter meine Aufzeichnungen binden. Sobald der erste Band im Regal steht, will ich mir eigene Ziele setzen.</p></div>' +
      (state.plot < 2 ? '<p>Stelle zuerst unter „Insel &amp; Vorräte“ das Gewächshaus fertig.</p>' : '') +
      purchase('bench','Werkbank bauen')
    return '<p>Die Hängematte kommt zwischen die Kiefern, das Vogelhäuschen vors Stubenfenster. Im Winter kommen die Vögel von selbst. Alle Stücke kannst du kostenlos wegräumen und wieder aufstellen.</p>' +
      [...furniture,...outdoor].map(key => {
        const shown = w.pieces[key]?.shown
        return '<article>' + furnishingIcon(key) + '<h3>' + recipes[key].name + '</h3>' +
          (shown === undefined ? purchase(key,'Herstellen') :
            '<button data-piece="' + key + '" aria-label="' + recipes[key].name + (shown ? ' wegräumen' : ' aufstellen') +
            '">' + (shown ? 'Wegräumen' : 'Aufstellen') + '</button>') + '</article>'
      }).join('') + '<button class="visit">Zur Wärterstube</button>'
  }

  function bedroom(w) {
    if (!w) return room(w)
    return '<p>Im Schlafzimmer kannst du die fertigen Stücke unter „Einrichten“ kostenlos aufstellen und wegräumen. Die Messinglampe lädt abends zum Lesen ein.</p>' +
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
      (choices.length ? '<label for="year">Abgeschlossene Jahrgänge</label><select id="year">' +
        choices.map(n => '<option value="' + n + '"' + (n===year?' selected':'') + '>' +
          yearLabel(n) + (bound(n)?' · gebunden':'') + '</option>').join('') + '</select>' +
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
    dialog.querySelector('.book-tabs').hidden = !w
    for (const tab of dialog.querySelectorAll('.book-tabs button')) tab.setAttribute('aria-pressed',tab.dataset.shop === page)
    body.innerHTML = {room,bedroom,years,plans}[page](w)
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
        if (actions.workshop(startPlan,kind,$('amount').valueAsNumber,$('title').value.trim() || goals[kind].label)) {
          render('plans','Vorhaben begonnen.')
          body.querySelector('[data-plan="' + w.active + '"]').focus()
        }
      }
    }
    last = null
    refresh()
  }

  function open(next='room') {
    dialog.showModal()
    render(next)
    dialog.scrollTop = 0
  }

  dialog.onclick = e => {
    const button = e.target.closest('button')
    if (!button) return
    const {shop,buy,piece,plan,read} = button.dataset
    if (tabs.includes(shop)) {
      render(shop)
      dialog.scrollTop = 0
      dialog.querySelector('.book-tabs [aria-pressed=true]').focus()
    } else if (button.matches('.visit,[data-place]')) {
      dialog.close()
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
      $('bench').focus()
    } else if (read !== undefined) {
      dialog.close()
      readVolume(year)
    } else if (buy && actions.workshop(craft,buy,year)) {
      render(page,buy === 'binding' ? 'Jahr ' + year + ' ist gebunden.' : recipes[buy].name + ' · fertig')
      const selector = buy === 'bench' ? '[data-shop='+page+']' : buy === 'binding' ? '[data-read]' :
        bedroomPieces.includes(buy) ? '[data-place="' + buy + '"]' : '[data-piece="' + buy + '"]'
      dialog.querySelector(selector).focus()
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
    if (!dialog.open) return
    const current = yearOf(state.elapsed)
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
    const inventory = [state.wood,state.fish,state.coins,state.plot].join()
    if (last?.inventory !== inventory) {
      $('shop-stock').innerHTML = ['wood','fish','coins'].map(k =>
        '<span>' + icon(k) + number(state[k]) + '</span>').join('')
      for (const b of body.querySelectorAll('[data-buy]')) {
        const key = b.dataset.buy
        b.disabled = !canCraft(state,key,year)
        b.previousElementSibling.innerHTML = prices(Object.entries(recipes[key].price),bedroomPieces.includes(key))
      }
    }
    if (!last || last.second !== Math.floor(state.elapsed/1000)) {
      for (const el of body.querySelectorAll('[data-count]')) {
        const p = w.plans[el.dataset.count]
        el.textContent = planProgress(p)
        el.nextElementSibling.value = p.progress
      }
    }
    last = { inventory, active: w?.active, year: current, plot: state.plot, second: Math.floor(state.elapsed/1000) }
  }
  return { open, refresh }
}

export function planProgress(plan) {
  const done = plan.kind === 'lit' ? Math.floor(plan.progress/HOUR) + ' h ' +
    Math.floor(plan.progress/60000)%60 + ' min' : number(plan.progress)
  return done + ' / ' + number(plan.amount) + ' ' + goals[plan.kind].unit
}
