/* Ambient field: the dot from the centre of the TwøDay pin, repeated as a field of places behind a section.
   A slow wind of size and alpha drifts over it, dots near the pointer or finger light up and settle back, a tap sends one ring.
   Usage: <section data-ambient> (sky dots) or data-ambient="#fff" (any CSS colour). data-ambient-edge="none" keeps the bottom edge hard.
   Flat circles only. Anything unsupported or thrown leaves the page exactly as it was. */
(() => {
  const GAP = 30;              // dot spacing; rows are offset half a gap so it reads as a field, not graph paper
  const R0 = 1.6, SWELL = .9;  // resting radius, extra radius at the crest of the wind
  const A0 = .18, A1 = .34;    // alpha in the wind's troughs and crests
  const REACH = 170;           // pointer radius in px; wider than a line of text so the halo always spills past it
  const LIT_R = 3.6;           // extra radius of a fully lit dot
  const RISE = 18, FALL = 5.5; // spring rates: dots light fast and settle in about 800ms, which leaves the trail
  const RING_R = 320, RING_MS = 850, RING_AHEAD = 20, RING_BEHIND = 90; // dots lift in a band trailing the ring front
  const FEATHER = 48;          // px over which the field thins out around text
  const BUCKETS = 40;          // alpha steps: one path and one fill per step
  const TAU = Math.PI * 2;
  const smooth = f => (f = Math.max(0, Math.min(1, f)), f * f * (3 - 2 * f));

  const reduce = matchMedia('(prefers-reduced-motion: reduce)');

  function field(host) {
    // a second copy of the script must not stack a second field
    if (host.ambient) return;
    host.ambient = true;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext && canvas.getContext('2d');
    if (!ctx) return;
    canvas.setAttribute('aria-hidden', 'true');
    // z-index -1 inside an isolated host paints above the host's background and below all of its content
    canvas.style.cssText = 'position:absolute;top:0;left:0;width:100%;height:100%;display:block;z-index:-1;pointer-events:none';
    const color = host.dataset.ambient || '#2CC1F2';
    const edge = host.dataset.ambientEdge !== 'none';
    const was = [host.style.position, host.style.isolation];

    let w = 0, h = 0, n = 0, fadeLen = 1, X, Y, E, V, FADE, MASK, A, RAD, B;
    let cx = 0, cy = 0, pointer = false, rings = [], raf = 0, last = 0, busy = false, onScreen = false, dead = false;

    function layout() {
      const rect = host.getBoundingClientRect();
      w = rect.width; h = rect.height;
      fadeLen = Math.max(1, Math.min(140, h * .22));
      const dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const rowH = GAP * .866, cols = Math.ceil(w / GAP) + 1, rows = Math.ceil(h / rowH) + 1;
      const ox = (w - (cols - 1) * GAP) / 2, oy = (h - (rows - 1) * rowH) / 2;
      const oldE = E, oldN = n;
      n = cols * rows;
      X = new Float32Array(n); Y = new Float32Array(n); E = new Float32Array(n); V = new Float32Array(n);
      FADE = new Float32Array(n); MASK = new Float32Array(n); A = new Float32Array(n); RAD = new Float32Array(n); B = new Uint8Array(n);
      if (oldE && oldN === n) E.set(oldE);
      // one box per line of text, so ragged and short lines do not blank the field beside them
      const lines = [];
      for (const el of host.querySelectorAll('h1,h2,h3,p,li,label')) {
        const r = document.createRange(); r.selectNodeContents(el);
        for (const b of r.getClientRects()) if (b.width && b.height) lines.push(b.left - rect.left, b.top - rect.top, b.right - rect.left, b.bottom - rect.top);
      }
      for (let r = 0, i = 0; r < rows; r++) for (let c = 0; c < cols; c++, i++) {
        const x = X[i] = ox + c * GAP + (r & 1 ? GAP / 2 : 0) - GAP / 4, y = Y[i] = oy + r * rowH;
        FADE[i] = edge ? smooth((h - y) / fadeLen) : 1;
        let d = FEATHER;
        for (let k = 0; k < lines.length; k += 4) {
          const dx = Math.max(lines[k] - x, 0, x - lines[k + 2]), dy = Math.max(lines[k + 1] - y, 0, y - lines[k + 3]);
          if (dx < d && dy < d) d = Math.min(d, Math.hypot(dx, dy));
        }
        MASK[i] = smooth(d / FEATHER);
      }
    }

    function frame(t, dt) {
      const s = t / 1000;
      if (rings.length) rings = rings.filter(r => t - r.t < RING_MS);
      let px = 0, py = 0, moving = rings.length > 0;
      // the pointer is kept in viewport coordinates so the lit spot stays under it while the page scrolls
      if (pointer) { const r = host.getBoundingClientRect(); px = cx - r.left; py = cy - r.top; }
      for (let i = 0; i < n; i++) {
        const x = X[i], y = Y[i];
        // wind: three slow crossing waves, summed so the shadow never reads as one travelling stripe
        let wind = Math.sin(x * .0052 + y * .0021 - s * .31) + Math.sin(x * -.0029 + y * .0047 - s * .23) * .8 + Math.sin((x + y) * .0089 + s * .17) * .45;
        wind = smooth(wind * .26 + .5);
        let target = 0;
        if (pointer) {
          const dx = x - px, dy = y - py;
          if (dx < REACH && dx > -REACH && dy < REACH && dy > -REACH) target = smooth(1 - Math.sqrt(dx * dx + dy * dy) / REACH);
        }
        for (let k = 0; k < rings.length; k++) {
          // clamped: a click handled inside a frame is stamped later than that frame's own timestamp
          const r = rings[k], p = Math.max(0, (t - r.t) / RING_MS);
          const d = Math.hypot(x - r.x, y - r.y) - RING_R * (1 - (1 - p) ** 3);
          if (d < RING_AHEAD && d > -RING_BEHIND) target += (d > 0 ? 1 - d / RING_AHEAD : 1 + d / RING_BEHIND) * (1 - p);
        }
        const mask = MASK[i];
        target = Math.min(1, target) * (.35 + .65 * mask);
        if (dt) {
          // spring toward the target, critically damped at the chosen rate; fast up, slow down
          const k = target > E[i] ? RISE : FALL;
          V[i] += (k * k * (target - E[i]) - 2 * k * V[i]) * dt;
          E[i] += V[i] * dt;
          if (Math.abs(target - E[i]) > .002 || Math.abs(V[i]) > .01) moving = true;
        }
        const e = Math.min(1, Math.max(0, E[i])), f = FADE[i];
        // resting dots clear out around copy so none reads as a bullet or full stop; lit dots fade more slowly than
        // resting ones so the pointer still answers near the bottom edge
        A[i] = (A0 + (A1 - A0) * wind) * mask * (1 - e) * f + e * Math.sqrt(f);
        RAD[i] = R0 + SWELL * wind + LIT_R * e;
        B[i] = Math.round(A[i] * BUCKETS);
      }
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = ctx.strokeStyle = color;
      for (let b = 1; b <= BUCKETS; b++) {
        ctx.beginPath();
        let any = false;
        for (let i = 0; i < n; i++) if (B[i] === b) { ctx.moveTo(X[i] + RAD[i], Y[i]); ctx.arc(X[i], Y[i], RAD[i], 0, TAU); any = true; }
        if (any) { ctx.globalAlpha = b / BUCKETS; ctx.fill(); }
      }
      ctx.lineWidth = 2;
      for (let k = 0; k < rings.length; k++) {
        const r = rings[k], p = Math.max(0, (t - r.t) / RING_MS);
        ctx.globalAlpha = (1 - p) * (1 - p) * .9 * r.f;
        ctx.beginPath(); ctx.arc(r.x, r.y, RING_R * (1 - (1 - p) ** 3), 0, TAU); ctx.stroke();
      }
      ctx.globalAlpha = 1;
      return moving;
    }

    function tick(t) {
      raf = requestAnimationFrame(tick);
      // the wind alone draws at about 30fps on any refresh rate; full rate only while dots are moving or a ring is alive
      if (!busy && last && t - last < 30) return;
      const dt = Math.min(.05, last ? (t - last) / 1000 : 0);
      last = t;
      try { busy = frame(t, dt); } catch (err) { fail(); }
    }
    function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; }
    function fail() { dead = true; stop(); canvas.remove(); [host.style.position, host.style.isolation] = was; }
    function draw(t) { try { frame(t, 0); } catch (err) { fail(); } }
    function relayout() { if (!dead) try { layout(); draw(performance.now()); } catch (err) { fail(); } }
    function sync() {
      if (dead) return;
      if (reduce.matches) { stop(); pointer = false; rings = []; E.fill(0); V.fill(0); draw(0); return; }
      if (onScreen && !document.hidden) { if (!raf) raf = requestAnimationFrame(tick); } else stop();
    }

    const on = (type, fn) => host.addEventListener(type, fn, { passive: true });
    const point = (x, y) => { if (!reduce.matches) { cx = x; cy = y; pointer = busy = true; } };
    const lift = () => { pointer = false; busy = true; };
    on('pointermove', e => { if (e.pointerType !== 'touch') point(e.clientX, e.clientY); });
    on('pointerleave', e => { if (e.pointerType !== 'touch') lift(); });
    // touch events keep firing while the browser scrolls, where pointer events are cancelled, so a dragged finger keeps lighting the field
    const touch = e => { if (e.touches[0]) point(e.touches[0].clientX, e.touches[0].clientY); };
    on('touchstart', touch);
    on('touchmove', touch);
    on('touchend', e => { if (!e.touches.length) lift(); });
    on('touchcancel', lift);
    on('click', e => {
      if (reduce.matches || e.target.closest('a,button,input,textarea,select,label')) return;
      const r = host.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
      // the ring fades with the field near the bottom edge instead of being cut by it
      rings.push({ x, y, t: performance.now(), f: edge ? smooth((h - y) / fadeLen) : 1 });
      if (rings.length > 3) rings.shift();
      busy = true;
    });

    layout();
    // everything that can throw on an old browser runs before the host is touched
    reduce.addEventListener('change', sync);
    document.addEventListener('visibilitychange', sync);
    new ResizeObserver(relayout).observe(host);
    new IntersectionObserver(([en]) => { onScreen = en.isIntersecting; sync(); }).observe(host);
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.style.isolation = 'isolate';
    host.prepend(canvas);
    // text boxes are measured again once the headline has finished rising and the web font is in
    setTimeout(relayout, 1600);
  }

  const start = () => { for (const host of document.querySelectorAll('[data-ambient]')) try { field(host); } catch (err) {} };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();
