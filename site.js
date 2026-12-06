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

/* Lines draw: a ruled list below the screen at load waits with its top rule undrawn, and draws it once
   when the list is a quarter of the way up the screen. Lists already on screen keep their plain rule. */
if (window.IntersectionObserver && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  let first = true;
  const io = new IntersectionObserver(entries => {
    // the first report comes after any jump to a #link or restored scroll: a list on screen by then draws at once
    for (const e of entries) if (e.isIntersecting || (first && e.boundingClientRect.top < innerHeight)) { e.target.classList.add('drawn'); io.unobserve(e.target); }
    first = false;
  }, { rootMargin: '0px 0px -25% 0px' });
  for (const list of document.querySelectorAll('.biglist, .steps, .rows, .figures__list, .partners__list, .faq, .founders__list')) {
    if (list.getBoundingClientRect().top < innerHeight) continue;
    list.classList.add('rule-wait');
    io.observe(list);
  }
}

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
