#!/usr/bin/env python3
"""The map frame loads once, after the opening, and about 2.5 seconds in even if the opening never finishes.

A hidden browser runs neither animation frames nor animations, so each case switches one of them off before the page's own
scripts run. A small stand-in answers for the map: no map is loaded from Google and no events are read. Needs Google Chrome.

  tools/test-map-load.py
"""
import functools, http.server, os, shutil, subprocess, sys, tempfile, threading, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME') or '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
NO_FRAMES = 'window.requestAnimationFrame = () => 0;'
STUCK = "Object.defineProperty(Animation.prototype, 'finished', { get: () => new Promise(() => {}) });"
PRELOAD = NO_FRAMES + "Object.defineProperty(document, 'prerendering', { value: true });"
VISIT = "setTimeout(() => document.dispatchEvent(new Event('prerenderingchange')), 1000);"
MAP = b"<script>fetch('/opening?' + parent.document.querySelector('.map').getAnimations().length)</script>"
CASES = [('normal', '', 1), ('no animation frames', NO_FRAMES, 1), ('animations never finish', STUCK, 1),
         ('preloaded, not visited', PRELOAD, 0), ('preloaded, then visited', PRELOAD + VISIT, 1)]


def run(page, inject):
    start, loads, opening = [], [], []

    class Site(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass

        def do_GET(self):
            if self.path.startswith('/opening'): opening.append(self.path[9:]); body = b''
            elif self.path.startswith('/try/'): loads.append(time.time()); body = MAP
            elif self.path == '/' + page:
                body = open(os.path.join(ROOT, page), 'rb').read().replace(b'<head>', b'<head><script>' + inject.encode() + b'</script>', 1)
            else:
                if self.path.startswith('/site.js'): start.append(time.time())
                return super().do_GET()
            self.send_response(200); self.send_header('Content-Type', 'text/html'); self.send_header('Content-Length', str(len(body)))
            self.end_headers(); self.wfile.write(body)

    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Site, directory=ROOT))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    profile = tempfile.mkdtemp()
    chrome = subprocess.Popen([CHROME, '--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + profile, '--no-first-run',
                               '--window-size=1280,900', '--disable-extensions', '--disable-background-networking',
                               'http://127.0.0.1:%d/%s' % (srv.server_address[1], page)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        end = time.time() + 20
        while not start and time.time() < end: time.sleep(.05)
        if not start: sys.exit('Chrome did not open ' + page)
        time.sleep(5)
    finally:
        chrome.kill(); chrome.wait(); srv.shutdown(); shutil.rmtree(profile, ignore_errors=True)
    return [t - start[0] for t in loads], opening


bad = 0
for page in ('index.html', 'map.html'):
    for name, inject, want in CASES:
        loads, opening = run(page, inject)
        ok = len(loads) == want and all(t < (4.5 if VISIT in inject else 3.5) for t in loads) and (name != 'normal' or opening == ['0'] and loads[0] > 1)  # sooner than 1 s means the opening never played
        bad += not ok
        print('%s  %s, %s: %d load(s) %s, animations still running %s' % ('ok  ' if ok else 'FAIL', page, name, len(loads), ' '.join('%.1fs' % t for t in loads), opening))
sys.exit(bad and '%d failed' % bad)
