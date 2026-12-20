#!/usr/bin/env python3
"""First-load weight of the map page: everything it requests before the visitor does anything.

Serves the repo root on 127.0.0.1, opens try/ in headless Chrome with an empty cache, and listens on the DevTools pipe until
the network has been quiet for 3 s (30 s at most). Prints requests and bytes by owner, and first contentful paint.

  tools/measure-load.py [--path /try/] [--width 390 --height 844 --dpr 3] [--pins FILE] [--list]

The pins API answers yohadi.github.io only, so off localhost the map comes up with no pins and no tiles. --pins FILE plays a
saved home-data answer back to the page instead (FILE is read from the API once if it is not there yet), so the tiles a first
view needs are counted, and a before and an after run see the same pins. The row for it shows the file gzipped, which is what
the API sends.

Bytes are what Chrome received (headers and body). python's server does not compress, GitHub Pages does, so our own text
files are also shown gzipped, which is close to what Pages sends. Third-party bytes are as received.
Away from yohadi.github.io the page uses no Maps key, so Google serves its watermarked map: its script and tiles still load.
First contentful paint here is off localhost, so it shows parse and render time, not a real network. Python 3 standard
library only; needs Google Chrome (or CHROME=/path/to/chrome).
"""
import argparse, base64, functools, gzip, http.server, json, os, shutil, subprocess, sys, tempfile, threading, time
import urllib.request
from urllib.parse import urlsplit, unquote

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = os.environ.get('CHROME') or '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
TEXT = ('.html', '.json', '.svg', '.css', '.js', '.txt')
API = 'https://twodayadmin.app/api/v1/home-data'
CORS = [{'name': 'Access-Control-Allow-Origin', 'value': '*'}, {'name': 'Access-Control-Allow-Headers', 'value': '*'}]


def saved_pins(f):
    if not os.path.isfile(f):  # Vancouver, the page's own first read
        q = urllib.request.Request(API, json.dumps({'type': 'user', 'latitude': 49.2827, 'longitude': -123.1207, 'distance': '161'}).encode(),
                                   {'Content-Type': 'application/json', 'Accept': 'application/json', 'Origin': 'https://yohadi.github.io'})
        open(f, 'wb').write(urllib.request.urlopen(q, timeout=60).read())
    return open(f, 'rb').read()


def owner(host, port, own_port):
    if host == '127.0.0.1' and port == own_port: return 'ours'
    if host.startswith('fonts.'): return 'Google Fonts'
    if host.endswith(('googleapis.com', 'gstatic.com', 'google.com', 'ggpht.com')): return 'Google Maps'
    return host


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass


def measure(path, width, height, dpr, pins=None):
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', 0), functools.partial(Quiet, directory=ROOT))
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    to_r, to_w = os.pipe(); from_r, from_w = os.pipe()   # Chrome reads commands on fd 3 and answers on fd 4
    profile = tempfile.mkdtemp()

    def fds():
        a, b = os.dup(to_r), os.dup(from_w)
        os.dup2(a, 3); os.dup2(b, 4)

    chrome = subprocess.Popen([CHROME, '--headless=new', '--remote-debugging-pipe', '--user-data-dir=' + profile, '--no-first-run',
                               '--disable-extensions', '--disable-component-update', '--disable-background-networking', 'about:blank'],
                              preexec_fn=fds, pass_fds=(3, 4), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    os.close(to_r); os.close(from_w)
    n, buf, events = [0], [b''], []

    def read():
        while b'\0' not in buf[0]:
            chunk = os.read(from_r, 1 << 16)
            if not chunk: sys.exit('Chrome closed the pipe')
            buf[0] += chunk
        msg, buf[0] = buf[0].split(b'\0', 1)
        return json.loads(msg)

    def send(method, params=None, session=None):
        n[0] += 1
        m = {'id': n[0], 'method': method, 'params': params or {}}
        if session: m['sessionId'] = session
        os.write(to_w, json.dumps(m).encode() + b'\0')
        while True:
            r = read()
            if r.get('id') == n[0]:
                if 'error' in r: sys.exit(method + ': ' + json.dumps(r['error']))
                return r['result']
            events.append(r)

    def post(method, params, session):  # no answer awaited: the reader thread owns the pipe by then
        n[0] += 1
        os.write(to_w, json.dumps({'id': n[0], 'sessionId': session, 'method': method, 'params': params}).encode() + b'\0')

    try:
        target = send('Target.createTarget', {'url': 'about:blank'})['targetId']
        s = send('Target.attachToTarget', {'targetId': target, 'flatten': True})['sessionId']
        for m, p in [('Network.enable', {}), ('Network.setCacheDisabled', {'cacheDisabled': True}), ('Page.enable', {}),
                     ('Emulation.setDeviceMetricsOverride', {'width': width, 'height': height, 'deviceScaleFactor': dpr, 'mobile': width < 720})]:
            send(m, p, s)
        if pins: send('Fetch.enable', {'patterns': [{'urlPattern': 'https://twodayadmin.app/*'}]}, s)
        send('Page.navigate', {'url': 'http://127.0.0.1:%d%s' % (port, path)}, s)
        reqs, open_, last, t0 = {}, set(), time.time(), time.time()
        reader = threading.Thread(target=lambda: [events.append(read()) for _ in iter(int, 1)], daemon=True)
        reader.start()
        while time.time() - t0 < 30 and (open_ or time.time() - last < 3):
            while events:
                e = events.pop(0); p = e.get('params', {}); i = p.get('requestId'); m = e.get('method')
                if m == 'Network.requestWillBeSent' and not p['request']['url'].startswith(('data:', 'blob:', 'about:')):
                    reqs[i] = {'url': p['request']['url'], 'bytes': 0, 'ok': False}; open_.add(i); last = time.time()
                elif m == 'Fetch.requestPaused':
                    get = p['request']['method'] != 'OPTIONS'
                    post('Fetch.fulfillRequest', {'requestId': i, 'responseCode': 200 if get else 204, 'responseHeaders': CORS +
                         [{'name': 'Content-Type', 'value': 'application/json'}], 'body': base64.b64encode(pins if get else b'').decode()}, s)
                elif m == 'Network.loadingFinished' and i in reqs:
                    reqs[i]['bytes'] = p['encodedDataLength']; reqs[i]['ok'] = True; open_.discard(i); last = time.time()
                elif m == 'Network.loadingFailed' and i in reqs:
                    reqs[i]['failed'] = p.get('errorText', 'failed'); open_.discard(i); last = time.time()
            time.sleep(.05)
        # the reader thread owns the pipe now, so ask and pick the answer out of what it collects
        expr = ("JSON.stringify({fcp: (performance.getEntriesByType('paint').find(e => e.name === 'first-contentful-paint') || {}).startTime,"
                "pins: document.querySelectorAll('.pin').length, tiles: document.querySelectorAll('.pin img').length})")
        post('Runtime.evaluate', {'expression': expr}, s)
        page, t1 = {}, time.time()
        while time.time() - t1 < 5 and not page:
            for e in list(events):
                if e.get('id') == n[0]: page = json.loads(e['result']['result']['value'])
            time.sleep(.05)
    finally:
        chrome.kill(); chrome.wait(); srv.shutdown(); shutil.rmtree(profile, ignore_errors=True)

    for r in reqs.values():
        u = urlsplit(r['url'])
        r['owner'] = owner(u.hostname or '', u.port, port)
        r['gz'] = r['bytes']
        if pins and r['url'] == API: r['owner'] += ', played back'; r['bytes'] = len(gzip.compress(pins, 6)) if r['ok'] and r['bytes'] else 0
        f = os.path.join(ROOT, unquote(u.path).lstrip('/'))
        if os.path.isdir(f): f = os.path.join(f, 'index.html')
        if r['owner'] == 'ours' and f.endswith(TEXT) and os.path.isfile(f):
            r['gz'] = len(gzip.compress(open(f, 'rb').read(), 6)) + 300  # 300: about what the headers weigh
    return list(reqs.values()), page


if __name__ == '__main__':
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0])
    ap.add_argument('--path', default='/try/'); ap.add_argument('--width', type=int, default=390)
    ap.add_argument('--height', type=int, default=844); ap.add_argument('--dpr', type=float, default=3)
    ap.add_argument('--pins', help='a saved home-data answer to play back (read once from the API if missing)')
    ap.add_argument('--list', action='store_true', help='also print every request')
    a = ap.parse_args()
    reqs, page = measure(a.path, a.width, a.height, a.dpr, saved_pins(a.pins) if a.pins else None)
    assert any(r['owner'] == 'ours' and r['ok'] and urlsplit(r['url']).path == a.path for r in reqs), 'the page itself did not load'
    kb = lambda b: '%8.1f kB' % (b / 1000)
    print('%s at %dx%d @%gx, empty cache' % (a.path, a.width, a.height, a.dpr))
    print('%-28s %8s %11s %11s' % ('owner', 'requests', 'received', 'gzipped'))
    owners = sorted({r['owner'] for r in reqs}, key=lambda o: (o != 'ours', o))
    for o in owners:
        rs = [r for r in reqs if r['owner'] == o]
        print('%-28s %8d %s %s' % (o, len(rs), kb(sum(r['bytes'] for r in rs)), kb(sum(r['gz'] for r in rs)) if o == 'ours' else ''))
        if o == 'ours':
            for label, ext in [('  page and JSON', ('.html', '.json', '/')), ('  emoji tiles', ('.webp',)), ('  icons and logo', ('.svg', '.png'))]:
                part = [r for r in rs if urlsplit(r['url']).path.endswith(ext)]
                print('%-28s %8d %s %s' % (label, len(part), kb(sum(r['bytes'] for r in part)), kb(sum(r['gz'] for r in part))))
    print('%-28s %8d %s' % ('all', len(reqs), kb(sum(r['bytes'] for r in reqs))))
    failed = [r for r in reqs if not r['ok']]
    if failed: print('%d did not finish: %s' % (len(failed), ', '.join(sorted({urlsplit(r['url']).hostname or '' for r in failed}))))
    print('pins on the map: %s, tile images in them: %s' % (page.get('pins'), page.get('tiles')))
    print('first contentful paint: %s' % ('%.0f ms (localhost, see the note in this file)' % page['fcp'] if page.get('fcp') else 'not reported'))
    if a.list:
        for r in sorted(reqs, key=lambda r: -r['bytes']): print('%9d  %s  %s' % (r['bytes'], r['owner'], r['url'][:110]))
