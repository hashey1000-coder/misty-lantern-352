// Browser behaviour. build.mjs wraps this file in an IIFE together with lib/prize.mjs (checkTicket, prizeFor, PRIZES).
'use strict';
var SLOT_MIN = [840, 1020, 1260];
var SLOT_LABEL = ['2:00 PM', '5:00 PM', '9:00 PM'];
var SIZE = { ez2: 2, swertres: 3 };
var NAME = { ez2: 'EZ2', swertres: 'Swertres' };

function phtNow() { var d = new Date(Date.now() + 8 * 3600 * 1000); return { iso: d.toISOString().slice(0, 10), min: d.getUTCHours() * 60 + d.getUTCMinutes(), sec: d.getUTCSeconds() }; }
function pad(n) { return (n < 10 ? '0' : '') + n; }
function fmt(game, x) { return game === 'ez2' ? pad(x) : String(x); }
function peso(x) { return '₱' + x.toLocaleString('en-US'); }

// Clock
var clock = document.getElementById('phtClock');
function tickClock() { if (clock) clock.textContent = new Date().toLocaleTimeString('en-PH', { timeZone: 'Asia/Manila', hour: 'numeric', minute: '2-digit', second: '2-digit' }) + ' PHT'; }

// Countdown + timeline
function tickCountdown() {
  var t = phtNow(), now = t.min * 60 + t.sec, next = null, i;
  for (i = 0; i < 3; i++) if (SLOT_MIN[i] * 60 > now) { next = i; break; }
  var target = next === null ? (SLOT_MIN[0] + 1440) * 60 : SLOT_MIN[next] * 60;
  var left = target - now;
  var el = document.querySelector('[data-countdown]');
  if (el) el.textContent = pad(Math.floor(left / 3600)) + ':' + pad(Math.floor(left % 3600 / 60)) + ':' + pad(left % 60);
  var items = document.querySelectorAll('[data-timeline] li');
  for (i = 0; i < items.length; i++) {
    items[i].classList.toggle('past', t.min >= SLOT_MIN[i]);
    items[i].classList.toggle('next', i === next);
  }
}

// Live results: poll /data/today.json from each draw time until +90 min, while a slot on the page is unpublished.
function cardHtml(game, d) {
  return '<span class="balls ' + game + '" data-draw="' + d.n.join('-') + '">' + d.n.map(function (x) { return '<span class="ball">' + fmt(game, x) + '</span>'; }).join('') + '</span>';
}
function applyToday(j) {
  var groups = document.querySelectorAll('[data-live] .cards[data-date="' + j.date + '"]');
  for (var g = 0; g < groups.length; g++) {
    var game = groups[g].getAttribute('data-game'), day = j[game] || [];
    var cards = groups[g].querySelectorAll('.card[data-slot]');
    for (var i = 0; i < cards.length; i++) {
      var card = cards[i], d = day[+card.getAttribute('data-slot')];
      if (!d) continue;
      var balls = card.querySelector('.balls'), meta = card.querySelector('.meta');
      var fresh = !card.classList.contains('done');
      if (fresh || balls.getAttribute('data-draw') !== d.n.join('-')) {
        balls.outerHTML = cardHtml(game, d);
        card.className = 'card done' + (fresh ? ' flash' : '');
      }
      meta.innerHTML = 'Winners: <b>' + (d.w == null ? 'TBA' : d.w.toLocaleString('en-US')) + '</b> · Straight ' + peso(PRIZES[game].straight);
    }
  }
}
function pendingOnPage() { return document.querySelector('[data-live] .card:not(.done)') !== null; }
function inWindow() { var m = phtNow().min; return SLOT_MIN.some(function (s) { return m >= s && m < s + 90; }); }
function poll() {
  if (!document.querySelector('[data-live]') || document.hidden || !pendingOnPage() || !inWindow()) return;
  fetch('/data/today.json?t=' + Date.now(), { cache: 'no-store' }).then(function (r) { return r.ok ? r.json() : null; })
    .then(function (j) { if (j) applyToday(j); }).catch(function () {});
}
// Waiting/upcoming labels follow the clock even between rebuilds.
function refreshLabels() {
  var t = phtNow();
  var groups = document.querySelectorAll('.cards[data-date="' + t.iso + '"]');
  for (var g = 0; g < groups.length; g++) {
    var cards = groups[g].querySelectorAll('.card:not(.done)');
    for (var i = 0; i < cards.length; i++) {
      var s = +cards[i].getAttribute('data-slot'), waiting = t.min >= SLOT_MIN[s];
      cards[i].className = 'card ' + (waiting ? 'waiting' : 'upcoming');
      cards[i].querySelector('.meta').textContent = waiting ? 'Waiting for the official result…' : 'Draw at ' + SLOT_LABEL[s];
    }
  }
}

// Ticket checker
function setupChecker(form) {
  var game = form.getAttribute('data-checker');
  var size = SIZE[game], min = +form.getAttribute('data-min'), max = +form.getAttribute('data-max');
  var draws = JSON.parse(document.getElementById('draws-' + game).textContent);
  var out = form.querySelector('.verdict');
  var picks = form.querySelectorAll('.pick');
  // Default to the latest published draw.
  var dates = Object.keys(draws).sort(), last = dates[dates.length - 1];
  if (last) {
    form.date.value = last;
    var lastSlot = 0; for (var i = 0; i < 3; i++) if (draws[last][i]) lastSlot = i;
    form.slot.value = String(lastSlot);
  }
  for (var p = 0; p < picks.length; p++) (function (k) {
    picks[k].addEventListener('input', function () {
      picks[k].value = picks[k].value.replace(/\D/g, '');
      if (picks[k].value.length >= +picks[k].maxLength && picks[k + 1]) picks[k + 1].focus();
    });
  })(p);
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var vals = [];
    for (var i = 0; i < picks.length; i++) vals.push(picks[i].value === '' ? NaN : +picks[i].value);
    if (vals.length !== size || vals.some(function (v) { return isNaN(v) || v < min || v > max; })) {
      out.className = 'verdict bad'; out.textContent = 'Enter ' + size + (game === 'ez2' ? ' numbers from 1 to 31.' : ' digits from 0 to 9.'); return;
    }
    var day = draws[form.date.value] || [], d = day[+form.slot.value] || null;
    var r = checkTicket(game, d, vals), when = SLOT_LABEL[+form.slot.value];
    var mine = vals.map(function (x) { return fmt(game, x); }).join('-');
    if (r === 'pending') { out.className = 'verdict wait'; out.textContent = 'The ' + when + ' result for this date is not published yet.'; return; }
    var won = d.n.map(function (x) { return fmt(game, x); }).join('-');
    if (r === 'straight') { out.className = 'verdict win'; out.textContent = 'Winner! ' + mine + ' matches the ' + when + ' result ' + won + ' in exact order — straight prize ' + peso(prizeFor(game, d, r)) + ' per ₱10 play.'; }
    else if (r === 'rambolito') { out.className = 'verdict win'; out.textContent = mine + ' matches ' + won + ' in a different order — wins ' + peso(prizeFor(game, d, r)) + ' if you placed a rambolito bet (a straight bet does not win).'; }
    else { out.className = 'verdict lose'; out.textContent = 'No win: the ' + when + ' result was ' + won + '.'; }
  });
}

tickClock(); tickCountdown(); refreshLabels();
setInterval(function () { tickClock(); tickCountdown(); }, 1000);
setInterval(refreshLabels, 30000);
poll(); setInterval(poll, 30000);
document.addEventListener('visibilitychange', poll);
var forms = document.querySelectorAll('form[data-checker]');
for (var f = 0; f < forms.length; f++) setupChecker(forms[f]);

// Results-by-date finders: <form data-finder="pcso|ez2|swertres"> with a date input → that day's page.
var MONTHS = ['january','february','march','april','may','june','july','august','september','october','november','december'];
document.querySelectorAll('form[data-finder]').forEach(function (f) {
  f.addEventListener('submit', function (e) {
    e.preventDefault();
    var v = (f.querySelector('input[type=date]') || {}).value;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(v || '')) return;
    var p = v.split('-'), slug = MONTHS[+p[1] - 1] + '-' + (+p[2]) + '-' + p[0];
    var kind = f.getAttribute('data-finder');
    location.href = kind === 'pcso' ? '/pcso-lotto-result-' + slug + '/' : '/' + kind + '-result-' + slug + '/';
  });
});

// On narrow screens the main menu scrolls sideways: bring the current page's tab into view.
(function () {
  var nav = document.querySelector('.nav'), cur = nav && nav.querySelector('[aria-current]');
  if (nav && cur && nav.scrollWidth > nav.clientWidth) nav.scrollLeft = Math.max(0, cur.offsetLeft - nav.clientWidth / 2 + cur.offsetWidth / 2);
})();

// Phone menu: the Menu button opens the panel; Escape, a tap outside or following a link closes it.
(function () {
  var btn = document.querySelector('.menu-btn'), panel = document.getElementById('mnav');
  if (!btn || !panel) return;
  var scrim = null;
  function setOpen(open, restoreFocus) {
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.querySelector('.menu-lbl').textContent = open ? 'Close' : 'Menu';
    panel.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    if (open) {
      scrim = document.createElement('div'); scrim.className = 'menu-scrim';
      scrim.addEventListener('click', function () { setOpen(false, true); });
      document.body.appendChild(scrim);
      var first = panel.querySelector('a'); if (first) first.focus({ preventScroll: true });
    } else {
      if (scrim) { scrim.remove(); scrim = null; }
      if (restoreFocus) btn.focus();
    }
  }
  btn.addEventListener('click', function () { setOpen(btn.getAttribute('aria-expanded') !== 'true', true); });
  panel.addEventListener('click', function (e) { if (e.target.closest('a')) setOpen(false, false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) setOpen(false, true); });
  window.matchMedia('(min-width: 721px)').addEventListener('change', function (m) { if (m.matches && !panel.hidden) setOpen(false, false); });
})();
