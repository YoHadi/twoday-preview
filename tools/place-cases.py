"""Turns the pick() cases in the app's test/place_tiles_test.dart into JSON for the map's self test (try/index.html?selftest=1).
Run by sync-emoji3d.sh. Stops if it cannot read every case, so a case is never dropped quietly."""
import json, re, sys

src = open(sys.argv[1], encoding='utf-8').read()
consts = dict(re.findall(r'const (\w+) = (\{.*?\});', src))
STR = r"'[^']*'"
found = re.findall(r'expect\(\s*pick\(((?:%s|[^()\'])*)\),\s*(%s|Emoji3D\.fallbackEmoji)\s*\)' % (STR, STR), src)
cases = []
for args, want in found:
    args = re.sub(r'\b(%s)\b' % '|'.join(consts), lambda m: consts[m[0]], args) if consts else args
    name, _, rest = args.partition(',')
    named = re.sub(r"(?:^|(?<=,))\s*(rec|emoji|subs|piles|genres|server):", r'"\1":', rest.strip().rstrip(',')).replace("'", '"')
    c = json.loads('{"name":' + name.strip().replace("'", '"') + (',' + named if named else '') + '}')
    cases.append({**c, 'want': '✨' if want.startswith('Emoji3D') else want[1:-1]})
total = len(re.findall(r'expect\(\s*pick\(', src))
if not cases or len(cases) != total:
    sys.exit(f'read {len(cases)} of {total} pick() cases in {sys.argv[1]}')
json.dump(cases, sys.stdout, ensure_ascii=False, indent=1)
