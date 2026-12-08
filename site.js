/* TwøDay preview site: small enhancements. Every page works without this file. */

/* Add-your-pin form: lays the answers out as a readable email to admin@twoday.live.
   Without JavaScript the submit button's mailto formaction still opens the email app (on the button, not the form, so browsers do not warn about an insecure form). */
const pinForm = document.getElementById('pin-form');
// shortcut: opens the visitor's email app, replace with the Wix form or the business account endpoint when the page is ported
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
  // nothing visible happens if no email app is set up, so always say what should happen and the fallback
  document.getElementById('pin-status').textContent = 'Your email app should open now. If it did not, email admin@twoday.live.';
  // the chosen pin lands with its ring (site.css, Pin request sent); the reflow lets a second send replay it
  pinForm.classList.remove('sent'); void pinForm.offsetWidth; pinForm.classList.add('sent');
});

/* iPhone Safari shows :active press states (site.css, Touch answers) only on a page that listens for touches. */
document.addEventListener('touchstart', () => {}, { passive: true });

/* Mobile menu: the button opens and closes it and says Close while open. Escape, tabbing out of the
   header, or leaving the page (so Back never restores it open from the cache) closes it.
   Without JavaScript a <noscript> style in each page shows the links instead. */
const menuBtn = document.querySelector('.menu-btn');
const menuOpen = () => menuBtn?.getAttribute('aria-expanded') === 'true';
const setMenu = open => { menuBtn.setAttribute('aria-expanded', open); menuBtn.textContent = open ? 'Close' : 'Menu'; };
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
// this script came late and the opening is already over (the headline's hold has run out): leave the page at rest rather than replay it
const late = document.documentElement.classList.contains('enter') && !document.querySelector('.hero h1, .title h1')?.getAnimations().length;

/* Openings: each opening headline is split into the lines the browser broke it into, so they can drop one by one
   (site.css, Openings). The plain text comes back once the last line lands, so it rewraps on resize like any text. */
for (const h of motion && !late ? document.querySelectorAll('.hero h1, .title h1') : []) {
  const text = h.textContent;
  const span = (t, cls) => Object.assign(document.createElement('span'), { textContent: t, className: cls || '' });
  h.replaceChildren(...text.trim().split(/\s+/).flatMap((w, i) => i ? [' ', span(w)] : [span(w)]));
  const lines = [];
  let top;
  for (const w of h.children) { if (w.offsetTop !== top) lines.push([]), top = w.offsetTop; lines.at(-1).push(w.textContent); }
  h.replaceChildren(...lines.map((l, i) => { const ln = span(l.join(' ') + (i < lines.length - 1 ? ' ' : ''), 'ln'); ln.style.setProperty('--i', i); return ln; }));
  h.classList.add('lines-split');
  h.addEventListener('animationend', e => { if (e.target === h.lastChild) h.textContent = text; });
}

/* Lines draw, photos open and pins drop: a ruled list, content photo or sky closer below the screen at load waits
   (undrawn rule, closed photo, pin above the band) and goes once: a list when it is a quarter of the way up the screen,
   a photo or closer when half of it is on screen, so its dot is seen. A list or photo already on screen is marked .at-open
   and goes with the opening instead (site.css, On screen at load); a closer already on screen stays still. */
if (window.IntersectionObserver && motion) {
  let first = true;
  const io = new IntersectionObserver(entries => {
    for (const e of entries) {
      // a photo taller than twice the area counts once it fills half of it
      const half = e.intersectionRatio >= .5 || e.intersectionRect.height >= e.rootBounds.height / 2;
      // the first report comes after any jump to a #link or restored scroll: anything on screen by then goes at once
      if (!(first && e.boundingClientRect.top < innerHeight) && !(e.isIntersecting && (e.target.matches('.rule-wait') || half))) continue;
      e.target.classList.add('drawn');
      io.unobserve(e.target);
    }
    first = false;
  }, { rootMargin: '0px 0px -25% 0px', threshold: [0, .5] });
  for (const [sel, wait] of [['.biglist, .steps, .rows, .figures__list, .partners__list, .faq, .founders__list', 'rule-wait'], ['.split__media img, .pair img, .faq-toc img', 'open-wait'], ['.download', 'drop-wait']]) {
    for (const el of document.querySelectorAll(sel)) {
      if (el.getBoundingClientRect().top < innerHeight) { if (wait !== 'drop-wait' && !late) el.classList.add('at-open'); continue; }
      el.classList.add(wait);
      io.observe(el);
    }
  }
}

/* The map opens at the pin's touchdown (site.css, Openings) and is told when it has, again on load if it was not ready yet.
   The map itself waits until half of it is on screen before its pins rain. */
const map = document.querySelector('.stage .map');
if (map) {
  let landed = false;
  const land = () => { landed = true; map.contentWindow?.postMessage({ type: 'twoday:land' }, '*'); };
  map.addEventListener('load', () => landed && land());
  // a frame in, the head script has decided whether the opening plays (.enter)
  requestAnimationFrame(() => Promise.all(map.getAnimations().map(a => a.finished)).then(land, land));
}

/* Page changes open from where the visitor clicked (site.css, Pages open from the dot); the next page's head script reads it.
   A keyboard press opens from the link's centre. */
addEventListener('click', e => {
  const a = e.target.closest?.('a[href]');
  if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !a || a.origin !== location.origin || a.target || a.hasAttribute('download') || a.pathname === location.pathname) return;
  const r = a.getBoundingClientRect();
  let [x, y] = e.detail ? [e.clientX, e.clientY] : [r.x + r.width / 2, r.y + r.height / 2];
  // the header stays on top during the change, so a circle from a header link starts at its bottom edge, under the link
  const head = a.closest('.site-header');
  if (head) y = Math.max(y, head.getBoundingClientRect().bottom);
  // storage blocked (cookies off, a sandbox): the next page opens from the top centre instead
  try { sessionStorage.setItem('vt', `${x} ${y}`); } catch {}
});

/* Videos: no browser control bar at rest, one Play pill instead; the bar comes back once the video plays.
   Without JavaScript the native controls stay. */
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
    // fades out first (site.css .gone); with reduced motion there is no animation and it goes at once
    play.classList.add('gone');
    const done = () => play.remove();
    // waits for the fade only: a hover transition the click cancels would otherwise end the wait at once
    Promise.all(play.getAnimations().filter(a => a.animationName).map(a => a.finished)).then(done, done);
  };
  play.addEventListener('click', start);
  v.addEventListener('click', () => { if (!v.controls) start(); }); // the whole poster starts it, not only the pill
}

/* Buttons: the hover circle, with its own copy of the label, opens from where the pointer came in and closes toward where it leaves (site.css, Buttons). */
for (const b of document.querySelectorAll('.btn')) {
  b.dataset.label = b.textContent.trim();
  for (const type of ['pointerenter', 'pointerleave']) b.addEventListener(type, e => {
    const r = b.getBoundingClientRect();
    b.style.setProperty('--x', `${e.clientX - r.left}px`);
    b.style.setProperty('--y', `${e.clientY - r.top}px`);
  });
}

/* FAQ: a link to a question (faqs.html#tickets) opens that question. */
const openTarget = () => {
  const el = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (el instanceof HTMLDetailsElement) el.open = true;
};
openTarget();
addEventListener('hashchange', openTarget);

/* The 48 hours, in the visitor's own clock and words, refreshed on the minute. */
const when = document.getElementById('when');
if (when) {
  // English words like the rest of the page, but the visitor's own 12 or 24 hour clock
  const hourCycle = new Intl.DateTimeFormat(undefined, { hour: 'numeric' }).resolvedOptions().hourCycle;
  const fmt = new Intl.DateTimeFormat('en', { weekday: 'long', hour: 'numeric', minute: '2-digit', hourCycle });
  const write = () => {
    const now = new Date();
    // each moment stays on one line ("Friday 6:12 PM" never splits)
    const at = d => fmt.format(d).replace(/\s/g, '\u00a0');
    when.textContent = `Right now that is ${at(now)} to ${at(new Date(+now + 48 * 3600e3))}.`;
    setTimeout(write, 60e3 - now % 60e3);
  };
  write();
  when.hidden = false;
}

/* Download page reached from the header QR code (?go=1): a phone goes straight to its store. Everything else stays. */
if (/\/download(\.html)?$/.test(location.pathname) && new URLSearchParams(location.search).get('go') === '1') {
  const ua = navigator.userAgent;
  // iPadOS reports itself as a Mac, so a touch screen gives it away
  const ios = /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && navigator.maxTouchPoints > 1);
  const store = ios ? document.querySelector('a[href*="apps.apple.com"]') : /Android/.test(ua) ? document.querySelector('a[href*="play.google.com"]') : null;
  if (store) location.replace(store.href);
}

/* Get the app on a desktop: a phone app cannot be installed on a laptop, so on wide screens with a mouse the
   header pill opens a QR code to scan instead. Touch screens and no-JavaScript keep the plain link to download.html. */
const getBtn = document.querySelector('.site-header .btn');
const desk = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1080px)');
if (getBtn && HTMLElement.prototype.showPopover) {
  const card = document.createElement('div');
  card.className = 'get-card';
  card.popover = 'auto'; // gives Escape and click outside for free
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-label', 'Get the app');
  // shortcut: the QR points at the preview's download page, regenerate with scripts/make_qr.py for twoday.live at launch
  card.innerHTML = '<img src="img/qr-download.svg" alt="QR code for the TwøDay download page" width="164" height="164">'
    + '<p>Scan with your phone</p>'
    + '<ul><li><a href="https://apps.apple.com/app/id6743925359">App Store</a></li><li><a href="https://play.google.com/store/apps/details?id=twoday.app">Google Play</a></li></ul>';
  getBtn.after(card); // straight after the pill in the DOM, so Tab goes from the pill into the card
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
  // closing hands focus back to the pill; that focus must not reopen the card
  getBtn.addEventListener('focus', () => { if (performance.now() - shutAt > 300) open(); });
  card.addEventListener('beforetoggle', e => { if (e.newState === 'closed') shutAt = performance.now(); });
  // on desktop the pill acts as a button that opens the card, so say so; elsewhere it is a plain link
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
