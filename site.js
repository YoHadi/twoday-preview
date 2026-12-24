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

const motion = matchMedia('(prefers-reduced-motion: no-preference)').matches;
// this script came late and the opening is already over: leave the page alone instead of playing it again
const late = document.documentElement.classList.contains('enter') && !document.querySelector('.hero h1, .title h1')?.getAnimations().length;

/* Splits each opening headline into the lines the browser broke it into, so they can drop one by one.
   The original comes back after the last line lands, so it wraps again on resize. */
for (const h of motion && !late ? document.querySelectorAll('.hero h1, .title h1') : []) {
  const html = h.innerHTML, text = h.textContent;
  const span = (t, cls) => Object.assign(document.createElement('span'), { textContent: t, className: cls || '' });
  // measured before any line moves
  const hasO = h.querySelector('.o'), o = matchMedia('(max-width: 73.6875em)').matches && hasO, at = o && o.getBoundingClientRect(), box = h.parentElement.getBoundingClientRect();
  h.replaceChildren(...text.trim().split(/\s+/).flatMap((w, i) => i ? [' ', span(w)] : [span(w)]));
  const lines = [];
  let top;
  for (const w of h.children) { if (w.offsetTop !== top) lines.push([]), top = w.offsetTop; lines.at(-1).push(w.textContent); }
  h.replaceChildren(...lines.map((l, i) => {
    const ln = span('', 'ln'), inner = span('');
    inner.append(...(l.join(' ') + (i < lines.length - 1 ? ' ' : '')).split(/([øØ])/).map((t, j) => j % 2 && hasO ? span(t, 'o') : t));
    ln.style.setProperty('--i', i);
    ln.append(inner);
    return ln;
  }));
  h.classList.add('lines-split');
  h.addEventListener('animationend', e => { if (e.target === h.lastChild.firstChild) h.innerHTML = html; });
  if (!o) continue;
  const pin = span('', 'o-fall');
  pin.setAttribute('aria-hidden', 'true');
  pin.style.cssText = `left:${at.left - box.left}px;top:${at.top - box.top}px;width:${at.width}px;height:${at.height}px;font-size:${getComputedStyle(h).fontSize}`;
  // the pin falls with the last line, so its empty place is never seen; the map opens when it lands
  document.documentElement.style.setProperty('--t-impact', `calc(${(lines.length - 1) * 60}ms + var(--d-land) * .55)`);
  h.after(pin);
  // the still pin underneath is in the same place
  pin.addEventListener('animationend', e => e.animationName === 'ring-fade' && pin.remove());
}

/* Lists and photos below the screen wait, then draw or open once when they scroll in.
   Those already on screen join the opening instead. */
if (window.IntersectionObserver && motion) {
  const see = innerWidth <= 640 ? .35 : .5;
  // lists wait until a quarter up the screen; photos count anywhere, so one near the bottom still opens
  const watch = rootMargin => {
    let first = true;
    return new IntersectionObserver((entries, io) => {
      for (const e of entries) {
        // a photo taller than the screen can never be half in view, so it is measured against the screen
        const seen = e.intersectionRect.height >= see * Math.min(e.boundingClientRect.height, (e.rootBounds || { height: innerHeight }).height); // null inside a frame from another site
        // the first report comes after a jump to a #link, so what is on screen by then goes at once
        if (!(first && e.boundingClientRect.top < innerHeight) && !(e.isIntersecting && (e.target.matches('.rule-wait') || seen))) continue;
        e.target.classList.add('drawn');
        io.unobserve(e.target);
      }
      first = false;
      // often enough to check a tall photo again as it scrolls in
    }, { rootMargin, threshold: Array.from({ length: 21 }, (_, i) => i / 20) });
  };
  const lists = watch('0px 0px -25% 0px'), rest = watch('0px');
  // a pair of photos opens as one
  for (const [sel, wait] of [['.biglist, .steps, .rows, .figures__list, .partners__list, .faq, .founders__list', 'rule-wait'], ['.split__media:not(.pair) img, .pair, .faq-toc img, .founders__list img', 'open-wait'], ['.download, .screens', 'drop-wait']]) {
    for (const el of document.querySelectorAll(sel)) {
      if (el.getBoundingClientRect().top < innerHeight) { if (wait !== 'drop-wait' && !late) el.classList.add('at-open'); continue; }
      el.classList.add(wait);
      // not with the lists: the iPhone toolbar would leave the figures blank in the middle of the screen
      (wait === 'rule-wait' && !el.matches('.figures__list') ? lists : rest).observe(el);
    }
  }
}

/* The map loads after the opening, so its heavy start never makes the opening stutter. */
const map = document.querySelector('.map[data-src]');
if (map) {
  map.addEventListener('load', () => map.src && map.contentWindow.postMessage({ type: 'twoday:land' }, '*'));
  const go = () => { if (!map.src) map.src = map.dataset.src; };
  // a hidden page never finishes its opening, so there is a time limit; a page loaded ahead of a visit
  // waits for the visit, so no Google map loads unseen
  const limit = () => setTimeout(go, 2500);
  if (document.prerendering) document.addEventListener('prerenderingchange', limit, { once: true }); else limit();
  // a frame later the head script has decided whether the opening plays
  requestAnimationFrame(() => Promise.all(map.getAnimations().map(a => a.finished)).then(go, go));
}

/* The next page opens as a circle from the click; its head script reads the point stored here.
   A key press has no point, so it opens from the middle of the link. */
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a || a.origin !== location.origin || a.target || a.hasAttribute('download') || a.pathname === location.pathname) return;
  const r = a.getBoundingClientRect();
  let [x, y] = e.detail ? [e.clientX, e.clientY] : [r.x + r.width / 2, r.y + r.height / 2];
  // the header stays on top during the change, so its circles start at its bottom edge
  const head = a.closest('.site-header');
  if (head) y = Math.max(y, head.getBoundingClientRect().bottom);
  // storage can be blocked: the next page then opens from the top centre
  try { sessionStorage.setItem('vt', `${x} ${y}`); } catch {}
  a.classList.add('go');
  // a stopped page change leaves this page in place, so let the button go
  setTimeout(() => a.classList.remove('go', 'is-down'), 3000);
});
addEventListener('pageshow', e => { if (e.persisted) for (const a of document.querySelectorAll('.go')) a.classList.remove('go', 'is-down'); });

/* Videos show one Play button instead of the browser's controls until they start.
   Without JavaScript the browser's controls stay. */
for (const v of document.querySelectorAll('video[controls]')) {
  const box = document.createElement('div');
  const play = document.createElement('button');
  box.className = 'vid';
  play.className = 'btn';
  play.type = 'button';
  play.textContent = 'Play video';
  play.setAttribute('aria-label', `Play ${v.getAttribute('aria-label') || 'video'}`);
  v.controls = false;
  v.before(box);
  box.append(v, play);
  const start = () => {
    v.controls = true; v.play(); v.focus();
    // with reduced motion there is no fade, and it goes at once
    play.classList.add('gone');
    const done = () => play.remove();
    // only the fade: a hover effect that the click cancels would end the wait too early
    Promise.all(play.getAnimations().filter(a => a.animationName).map(a => a.finished)).then(done, done);
  };
  play.addEventListener('click', start);
  v.addEventListener('click', () => { if (!v.controls) start(); });
}

/* The circle opens from where the pointer came in and closes toward where it leaves. */
for (const b of document.querySelectorAll('.btn')) {
  b.dataset.label = b.textContent.trim();
  for (const type of ['pointerenter', 'pointerleave']) b.addEventListener(type, e => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', `${e.clientX - r.left}px`);
    b.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
}

/* Held for at least 100ms, so a quick tap still shows. Scrolling cancels it. */
for (const el of document.querySelectorAll('.btn, .menu-btn, .pin-opt, .rows a, .faq-toc ul a')) {
  let t = 0;
  el.addEventListener('pointerdown', () => { t = performance.now(); el.classList.add('is-down'); });
  const up = () => setTimeout(() => el.classList.contains('go') || el.classList.remove('is-down'), 100 - (performance.now() - t));
  // iPhone Safari can end a long press with touch events only, so any of these lets go
  for (const type of ['pointerup', 'pointercancel', 'pointerleave', 'touchend', 'touchcancel', 'contextmenu', 'dragstart']) el.addEventListener(type, up, { passive: true });
}
addEventListener('visibilitychange', () => { for (const el of document.querySelectorAll('.is-down:not(.go)')) el.classList.remove('is-down'); });

/* A link to a question (faqs.html#tickets) opens that question. */
const openTarget = () => {
  let id = location.hash.slice(1);
  try { id = decodeURIComponent(id); } catch { /* not a question's name */ }
  const el = id && document.getElementById(id);
  if (el instanceof HTMLDetailsElement) el.open = true;
};
openTarget();
addEventListener('hashchange', openTarget);

const when = document.getElementById('when');
if (when) {
  // English like the rest of the page, but with the visitor's own 12 or 24 hour clock
  const hourCycle = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle;
  const fmt = new Intl.DateTimeFormat('en', { weekday: 'long', hour: 'numeric', minute: '2-digit', hourCycle });
  const write = () => {
    const now = new Date();
    // spaces that do not break, so "Friday 6:12 PM" stays on one line
    const at = d => fmt.format(d).replace(/\s/g, '\u00a0');
    when.textContent = `Right now that is ${at(now)} to ${at(new Date(+now + 48 * 3600e3))}.`;
    setTimeout(write, 60e3 - now % 60e3);
  };
  write();
  when.hidden = false;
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
    + '<ul><li><a href="https://apps.apple.com/app/id6743925359">App Store</a></li><li><a href="https://play.google.com/store/apps/details?id=twoday.app">Google Play</a></li></ul>';
  getBtn.after(card); // right after the button, so Tab goes from the button into the card
  let timer, shutAt = 0;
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
  getBtn.addEventListener('click', e => { if (desk.matches) { e.preventDefault(); open(); } });
  // closing gives focus back to the button, and that must not open the card again
  getBtn.addEventListener('focus', () => { if (performance.now() - shutAt > 300) open(); });
  card.addEventListener('beforetoggle', e => { if (e.newState === 'closed') shutAt = performance.now(); });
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
