"""Turns the pick() cases in the app's test/place_tiles_test.dart into JSON for the map's self test (try/index.html?selftest=1).
Run by sync-emoji3d.sh on a file from our own app. A case inside a loop becomes one case per row of its list.
Stops if it cannot read every case, so a case is never dropped quietly."""
import json, re, sys

src = open(sys.argv[1], encoding='utf-8').read()
STR = r"'(?:[^'\\]|\\.)*'|\"(?:[^\"\\]|\\.)*\""


def close(i):  # the index just past the bracket that closes the one at i, minding strings
    depth = 0
    for m in re.compile(STR + r'|[(\[{]|[)\]}]').finditer(src, i):
        if m[0] in '([{': depth += 1
        elif m[0] in ')]}':
            depth -= 1
            if not depth: return m.end()
    sys.exit('unbalanced brackets in ' + sys.argv[1])


def value(dart, env):  # Dart's strings, lists, maps and records read as Python's once names, true and \$ are translated
    py = re.sub(STR + r'|\b(?:rec|emoji|subs|piles|genres|server):|\btrue\b|\bconst\b',
                lambda m: m[0].replace(r'\$', '$') if m[0][0] in '\'"' else {'true': 'True', 'const': ''}.get(m[0], m[0][:-1] + '='), dart)
    return eval(py.strip(), {'__builtins__': {}, 'pick': lambda name, **k: {'name': name, **k}, 'Emoji3D': type('E', (), {'fallbackEmoji': '✨'})}, env)


tests = [(m.end(), close(m.end() - 1)) for m in re.finditer(r"\btest\([^{]*\{", src)]
consts = [(m.start(), m[1], value(m[2] or src[m.end():close(m.end())], {})) for m in re.finditer(r'\bconst (\w+) = (?:(%s)|(?=[\[{]))' % STR, src)]
loops = []
for m in re.finditer(r'\bfor \(final (\(?[\w, ]+\)?) in (?:const )?(?=\[)', src):
    end = close(m.end())
    names, body = re.findall(r'\w+', m[1]), src.index('{', end)
    rows = [r if len(names) > 1 else (r,) for r in value(src[m.end():end], {})]
    loops.append((body, close(body), [dict(zip(names, r)) for r in rows]))

cases, read = [], 0
for m in re.finditer(r'\bexpect\(\s*(?=pick\()', src):
    call = close(src.index('(', m.end()))
    want = re.match(r'\s*,\s*(%s|[\w.]+)' % STR, src[call:])
    t0, t1 = next(t for t in tests if t[0] <= m.start() < t[1])
    env = {n: v for at, n, v in consts if t0 <= at < m.start()}
    for row in next((rows for a, b, rows in loops if a < m.start() < b), [{}]):
        cases.append({**value(src[m.end():call], {**env, **row}), 'want': value(want[1], {**env, **row})})
    read += 1
total = len(re.findall(r'\bpick\(', src)) - len(re.findall(r'\bString pick\(|\btiles\.pick\(', src))  # less its own definition
if not cases or read != total: sys.exit(f'read {read} of {total} pick() cases in {sys.argv[1]}')
json.dump(cases, sys.stdout, ensure_ascii=False, indent=1)
