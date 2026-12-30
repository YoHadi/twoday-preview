/* Small extras for every page except the map itself. Every page works without this file. */

/* Without JavaScript the button's own mailto address still opens the email app.
   It sits on the button because browsers warn about a form that sends to mailto. */
const pinForm = document.getElementById('pin-form');
// shortcut: opens the visitor's email app, until there is an address on a server to send this to
pinForm?.addEventListener('submit', e => {
  e.preventDefault();
  const label = name => {
    const el = pinForm.querySelector(`label[for="${name}"]`) || pinForm.querySelector(`[name="${name}"]`).closest('fieldset').querySelector('legend');
    return el.textContent.replace('*', '').trim();
  };
  const data = new FormData(pinForm);
  const body = [...data].map(([name, value]) => `${label(name)}:\n${value.trim() || '-'}`).join('\n\n');
  const subject = `Pin request, ${data.get("pin")}: ${data.get("venue").trim()}`;
  location.href = `mailto:admin@twoday.live?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  // nothing visible happens without an email app, so always say what should happen and what else to do
  document.getElementById('pin-status').textContent = 'Your email app should open now. If it did not, email admin@twoday.live.';
  // reading offsetWidth lets the animation play again on a second send
  pinForm.classList.remove('sent'); void pinForm.offsetWidth; pinForm.classList.add('sent');
});

/* Ties the error text to its field for screen readers, only while the field is wrong. */
const markField = el => {
  const err = el.getAttribute('aria-errormessage');
  if (!err) return;
  const bad = !el.validity.valid;
  for (const [k, v] of [['aria-invalid', 'true'], ['aria-describedby', err]]) bad ? el.setAttribute(k, v) : el.removeAttribute(k);
};
pinForm?.addEventListener('invalid', e => {
  markField(e.target);
  if (!CSS.supports('selector(:user-invalid)')) return; // older browsers cannot show our words, so they keep their own
  e.preventDefault(); // their bubble would cover ours
  if (e.target !== [...pinForm.elements].find(x => x.willValidate && !x.validity.valid)) return;
  // the first wrong field comes into view with its label, and it is the one that says no
  const box = e.target.closest('.field, .pins');
  box.scrollIntoView({ block: 'center', behavior: 'instant' });
  e.target.focus({ preventScroll: true });
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) box.animate({ translate: ['0', '-6px', '5px', '-3px', '0'] }, { duration: 300, easing: 'ease-out' });
}, true);
// both choices of a pair are wrong or right together
pinForm?.addEventListener('change', e => pinForm.querySelectorAll(`[name="${e.target.name}"]`).forEach(markField));
pinForm?.addEventListener('input', e => e.target.hasAttribute('aria-invalid') && markField(e.target));

/* The row of app screens is a Tab stop only where it scrolls. */
const rows = document.querySelectorAll('.screens[tabindex]');
const tabStops = () => { for (const el of rows) el.tabIndex = el.scrollWidth > el.clientWidth ? 0 : -1; };
if (rows.length) { tabStops(); addEventListener('resize', tabStops); }

/* iPhone Safari shows pressed styles only on a page that listens for touches */
document.addEventListener('touchstart', () => {}, { passive: true });

/* Closes on leaving the page too, so Back never shows it open.
   Without JavaScript a <noscript> style in each page shows the links instead. */
const menuBtn = document.querySelector('.menu-btn');
const menuOpen = () => menuBtn?.getAttribute('aria-expanded') === 'true';
// the menu has to fit between the header and the bottom of the screen
const fitMenu = () => { menuBtn.nextElementSibling.style.setProperty('--nav-top', menuBtn.closest('.site-header').getBoundingClientRect().bottom + 'px'); };
if (menuBtn) addEventListener('resize', fitMenu);
const setMenu = open => { menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu'; fitMenu(); };
menuBtn?.addEventListener('click', () => setMenu(!menuOpen()));
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape' || !menuOpen()) return;
  setMenu(false);
  menuBtn.focus();
});
menuBtn?.closest('.site-header').addEventListener('focusout', e => {
  if (menuOpen() && e.relatedTarget && !menuBtn.contains(e.relatedTarget) && !menuBtn.nextElementSibling.contains(e.relatedTarget)) setMenu(false);
});
addEventListener('pagehide', () => menuBtn && setMenu(false));

/* The big pin at the end of a page lands when its place comes into view. */
const last = document.querySelector('.download');
if (last && window.IntersectionObserver && matchMedia('(prefers-reduced-motion: no-preference)').matches && last.getBoundingClientRect().top > innerHeight) {
  last.classList.add('drop-wait');
  new IntersectionObserver((entries, io) => {
    if (!entries.some(e => e.isIntersecting || e.boundingClientRect.top < 0)) return;
    last.classList.add('drawn');
    io.disconnect();
  }, { threshold: .2 }).observe(last.querySelector('.pin'));
}

/* The map loads after the opening, so its heavy start never makes the opening stutter. */
const map = document.querySelector('.map[data-src]');
if (map) {
  map.addEventListener('load', () => map.src && map.contentWindow.postMessage({ type: 'twoday:land' }, '*'));
  const go = () => { if (!map.src) map.src = map.dataset.src; };
  // a hidden page never finishes its opening, so there is a time limit; a page loaded ahead of a visit
  // waits for the visit
  const limit = () => setTimeout(go, 2500);
  if (document.prerendering) document.addEventListener('prerenderingchange', limit, { once: true }); else limit();
  // a frame later the head script has decided whether the opening plays
  requestAnimationFrame(() => Promise.all(map.getAnimations().map(a => a.finished)).then(go, go));
}

/* Videos show one Play button instead of the browser's controls until they start.
   Without JavaScript the browser's controls stay. */
for (const v of document.querySelectorAll('video[controls]')) {
  const box = document.createElement('div');
  const play = document.createElement('button');
  box.className = 'vid';
  play.className = 'btn';
  play.type = 'button';
  play.textContent = 'Play video';
  play.setAttribute('aria-label', `Play video: ${v.getAttribute('aria-label')}`);
  v.controls = false;
  v.before(box);
  box.append(v, play);
  let on = false;
  const start = () => {
    if (on) return;
    on = true;
    // the button stays and says so until the first picture moves
    const slow = setTimeout(() => { play.textContent = 'Loading video'; play.classList.add('is-going'); play.setAttribute('aria-label', 'Loading video'); }, 300);
    const shown = () => {
      clearTimeout(slow);
      const had = document.activeElement === play || document.activeElement === document.body;
      v.controls = true;
      if (had) v.focus({ preventScroll: true });
      play.classList.remove('is-going');
      play.classList.add('gone');
      const done = () => play.remove();
      // only the fade: a hover effect that the click cancels would end the wait too early
      Promise.all(play.getAnimations().filter(a => a.animationName).map(a => a.finished)).then(done, done);
    };
    v.play().then(shown, shown); // on a failure the browser's own controls say what is wrong
  };
  play.addEventListener('click', start);
  v.addEventListener('click', () => { if (!v.controls) start(); });
}

/* Press: everything that can be pressed sinks at once and stays down for at least 100ms, so a quick tap still shows.
   A finger may only be starting a scroll, so a touch waits 40ms; a scroll before that shows nothing. */
let down = null, downAt = 0, downT = 0;
const sink = () => { clearTimeout(downT); downT = 0; if (down) { downAt = performance.now(); down.classList.add('is-down'); } };
const letGo = () => {
  const el = down;
  if (!el || downT && !el.classList.contains('is-down')) { clearTimeout(downT); downT = 0; down = null; return; }
  down = null;
  setTimeout(() => el.classList.contains('is-going') || el.classList.remove('is-down'), 100 - (performance.now() - downAt));
};
document.addEventListener('pointerdown', e => {
  if (e.button) return;
  letGo();
  down = e.target.closest?.('a, button, summary, .pin-opt');
  if (down?.localName === 'summary') down = down.querySelector('.btn') || down;
  if (down) e.pointerType === 'touch' && !down.closest('.site-header') ? downT = setTimeout(sink, 40) : sink();
}, { passive: true });
// a tap shorter than the wait still shows
document.addEventListener('pointerup', () => { if (downT) sink(); letGo(); }, { passive: true });
document.addEventListener('pointerout', e => { if (down && e.pointerType === 'mouse' && !down.contains(e.relatedTarget)) letGo(); }, { passive: true });
// iPhone Safari can end a long press with touch events only, so any of these lets go
for (const type of ['pointercancel', 'touchend', 'touchcancel', 'contextmenu', 'dragstart']) document.addEventListener(type, letGo, { passive: true });

/* A link to another page stays down until that page is there: it says "I heard you" for as long as the wait lasts. */
const going = () => { for (const el of document.querySelectorAll('.is-down, .is-going')) el.classList.remove('is-down', 'is-going'); };
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.origin !== location.origin || a.pathname === location.pathname) return;
  a.classList.add('is-down', 'is-going');
  setTimeout(going, 8000); // stopped by the visitor, or no connection
});
addEventListener('pagehide', going);
addEventListener('visibilitychange', () => document.hidden && going());

/* An answer opens at once, and what stands below slides to its new place instead of jumping there. */
const calm = matchMedia('(prefers-reduced-motion: reduce)');
for (const sum of document.querySelectorAll('details > summary')) sum.addEventListener('click', e => {
  const box = sum.parentElement, below = [];
  if (calm.matches || !box.animate || e.defaultPrevented) return;
  for (let el = box; el && el !== document.body; el = el.parentElement) for (let n = el.nextElementSibling; n; n = n.nextElementSibling) if (n.getClientRects().length) below.push(n);
  const was = below.map(n => n.getBoundingClientRect().top);
  e.preventDefault(); // opened here instead, so no frame shows the jump
  box.open = !box.open;
  const move = { duration: 300, easing: 'cubic-bezier(.32, .72, 0, 1)' };
  below.forEach((n, i) => {
    const d = was[i] - n.getBoundingClientRect().top;
    // what is off the screen before and after has nobody to show it to
    if (d && Math.min(was[i], was[i] - d) < innerHeight) n.animate({ translate: [`0 ${d}px`, '0 0'] }, move);
  });
  if (box.open) box.lastElementChild.animate({ opacity: [0, 1], translate: ['0 -8px', '0 0'] }, move);
});

/* The pins around the question are the map's own. Press one and the map below shows that kind. */
const frame = document.querySelector('.map[data-src]');
let frameUp = false, early = '';
const show = what => frame.contentWindow.postMessage({ type: 'twoday:show', show: what }, '*');
for (const a of document.querySelectorAll('[data-show]')) a.addEventListener('click', () => {
  if (frameUp) show(a.dataset.show); else early = a.dataset.show; // for a map that is still on its way
});
frame?.addEventListener('load', () => { frameUp = !!frame.getAttribute('src'); if (frameUp && early) show(early); early = ''; });

/* The map on the front page opens to the whole window: the same map, larger, so nobody loses their place and nothing loads
   again. The address becomes the Map page's, so Back, reload and sharing work as if it were. */
if (frame && document.getElementById('try')) {
  const root = document.documentElement, head = document.querySelector('.site-header'), title = document.title;
  const links = ['index.html', 'map.html'].map(h => document.querySelector(`.nav a[href="${h}"]`));
  const fit = () => root.style.setProperty('--top', Math.max(0, head.getBoundingClientRect().bottom) + 'px');
  let off = [], moving = null;
  const resize = on => {
    const a = frame.getBoundingClientRect();
    moving?.cancel();
    frame.parentElement.style.minHeight = on ? frame.parentElement.offsetHeight + 'px' : ''; // the page behind keeps its shape
    fit();
    root.classList.toggle('map-full', on);
    frame.classList.add('big'); // stays above the page until it is back
    frame.contentWindow.tdFull(on);
    document.title = on ? 'Live map | TwøDay' : title;
    links[+!on].removeAttribute('aria-current'); links[+on].setAttribute('aria-current', 'page');
    // what the map covers leaves the Tab order
    off.forEach(el => { el.inert = false; }); off = [];
    if (on) for (let el = frame; el !== document.body; el = el.parentElement) for (const x of el.parentElement.children) if (x !== el && x !== head && !x.inert) { x.inert = true; off.push(x); }
    const b = frame.getBoundingClientRect(), done = () => { if (!on) frame.classList.remove('big'); };
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return done();
    moving = frame.animate({ transform: [`translate(${a.x - b.x}px, ${a.y - b.y}px) scale(${a.width / b.width})`, 'none'], transformOrigin: ['0 0', '0 0'] }, { duration: 420, easing: 'cubic-bezier(.32, .72, 0, 1)' });
    moving.finished.then(done, () => {});
  };
  window.tdGrow = () => {
    if (innerHeight < 480 || getComputedStyle(head).position !== 'sticky' || !frame.contentWindow.tdFull) return false;
    history.pushState({ big: true }, '', 'map.html'); // no place in the address: it could be where the visitor is
    resize(true);
    return true;
  };
  addEventListener('popstate', () => {
    const on = !!history.state?.big;
    if (on === root.classList.contains('map-full')) return;
    if (frame.contentWindow.tdFull) resize(on); else location.reload(); // the map is not up yet: the address names the right page
  });
  addEventListener('resize', fit);
} else {
  // after a reload of the large map, Back changes only the address, so the page it names has to be loaded
  const here = location.pathname;
  addEventListener('popstate', () => { if (location.pathname !== here) location.reload(); });
}

/* A link to a question (faqs.html#tickets) or to the business form opens it. */
const openTarget = () => {
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* not a name on this page */ }
  const el = id && document.getElementById(id);
  if (el instanceof HTMLDetailsElement) el.open = true;
};
openTarget();
addEventListener('hashchange', openTarget);
// a second click on the same link changes no address, so it is heard here
addEventListener('click', e => { const a = e.target.closest?.('a[href*="#"]'); if (a && a.pathname === location.pathname && a.hash === location.hash) openTarget(); });

const when = document.getElementById('when');
if (when) {
  // English like the rest of the page, but with the visitor's own 12 or 24 hour clock
  const hourCycle = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle;
  const fmt = new Intl.DateTimeFormat('en', { weekday: 'long', hour: 'numeric', minute: '2-digit', hourCycle });
  const write = () => {
    const now = new Date();
    // spaces that do not break, so "Friday 6:12 PM" stays on one line
    const at = d => fmt.format(d).replace(/\s/g, '\u00a0');
    when.textContent = `Right now it shows ${at(now)} to ${at(new Date(+now + 48 * 3600e3))}.`;
    setTimeout(write, 60e3 - now % 60e3);
  };
  write();
}

/* The header's QR code leads here with ?go=1: a phone goes straight to its store. */
if (/\/download(\.html)?$/.test(location.pathname) && new URLSearchParams(location.search).get('go') === '1') {
  const ua = navigator.userAgent;
  // an iPad says it is a Mac, so its touch screen gives it away
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const store = ios ? document.querySelector('a[href*="apps.apple.com"]') : /Android/.test(ua) ? document.querySelector('a[href*="play.google.com"]') : null;
  if (store) location.replace(store.href);
}

/* A laptop cannot install a phone app, so with a mouse on a wide screen the button shows a QR code instead. */
const here = document.currentScript.src; // the 404 page is shown at any depth, so paths start from this file
const getBtn = document.querySelector('.site-header .btn');
const desk = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 67.5em)');
if (getBtn && HTMLElement.prototype.showPopover) {
  const card = document.createElement('div');
  card.className = 'get-card';
  card.popover = 'auto'; // closes on Escape and on a click outside
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Get the app');
  // shortcut: the QR code leads to this site's download page; make a new one when the address changes
  card.innerHTML = `<img src="${new URL('img/qr-download.svg', here)}" alt="QR code for the TwøDay download page" width="164" height="164">`
    + '<p>Scan with your phone</p>'
    + `<p><a href="${new URL('download.html', here)}">See what the app does</a></p>`
    + '<ul><li><a href="https://apps.apple.com/app/id6743925359">App Store</a></li><li><a href="https://play.google.com/store/apps/details?id=twoday.app">Google Play</a></li></ul>';
  getBtn.after(card); // right after the button, so Tab goes from the button into the card
  let timer;
  const isOpen = () => card.matches(':popover-open');
  const place = () => {
    const r = getBtn.getBoundingClientRect();
    card.style.top = `${r.bottom + 12}px`;
    card.style.right = `${document.documentElement.clientWidth - r.right}px`;
  };
  const open = () => {
    clearTimeout(timer);
    if (!desk.matches || isOpen()) return;
    place();
    card.showPopover({ source: getBtn });
  };
  const closeSoon = () => { clearTimeout(timer); timer = setTimeout(() => card.hidePopover(), 200); };
  // the mouse has already opened it by pointing, so only a key press closes it again
  getBtn.addEventListener('click', e => { if (!desk.matches) return; e.preventDefault(); isOpen() && !e.detail ? card.hidePopover() : open(); });
  // a button also answers to the space bar, which a link does not
  getBtn.addEventListener('keydown', e => { if (e.key === ' ' && desk.matches) { e.preventDefault(); if (!e.repeat) getBtn.click(); } });
  // only here does the link act as a button, so only here is it announced as one
  const role = () => {
    for (const [k, v] of [['role', 'button'], ['aria-haspopup', 'dialog']]) desk.matches ? getBtn.setAttribute(k, v) : getBtn.removeAttribute(k);
    desk.matches ? getBtn.setAttribute('aria-expanded', isOpen()) : getBtn.removeAttribute('aria-expanded');
  };
  card.addEventListener('toggle', role);
  desk.addEventListener('change', role);
  role();
  for (const el of [getBtn, card]) {
    el.addEventListener('pointerenter', open);
    el.addEventListener('pointerleave', closeSoon);
    el.addEventListener('focusout', e => {
      const to = e.relatedTarget;
      if (to !== getBtn && !card.contains(to) && !card.matches(':hover')) card.hidePopover();
    });
  }
  addEventListener('scroll', () => isOpen() && place(), { passive: true });
}
