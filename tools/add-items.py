# Añade los objetos de tools/new-items.py al final de ITEMS en index.html (si no están ya).
# Uso: python3 tools/add-items.py && node tools/build.mjs
import re, sys, os
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, 'tools'))
from importlib import import_module
NEW = import_module('new-items').NEW
path = os.path.join(ROOT, 'index.html')
html = open(path, encoding='utf-8').read()
m = re.search(r"const ITEMS = \[\n([\s\S]*?)\n {12}\];", html)
body = m.group(1)
old = re.findall(r"\{ e: '([^']*)', g: [\d.e]+, es: \['((?:[^'\\]|\\.)*)'[^\]]*\], en: \['((?:[^'\\]|\\.)*)'", body)
emojis = {e for e, _, _ in old}; names = {n.lower() for _, n, _ in old} | {n.lower() for _, _, n in old}
q = lambda s: "'" + s.replace("\\", "\\\\").replace("'", "\\'") + "'"
lines, errors = [], []
seen_e, seen_es, seen_en = set(), set(), set()
for e, g, es, en in NEW:
    if es[0].lower() in names: continue          # ya añadido
    if e in emojis or e in seen_e: errors.append('emoji repetido: ' + e + ' ' + es[0])
    if es[0].lower() in seen_es or en[0].lower() in seen_en: errors.append('nombre repetido: ' + es[0])
    if not (0.001 <= g <= 5e8): errors.append('peso fuera de rango: ' + es[0])
    seen_e.add(e); seen_es.add(es[0].lower()); seen_en.add(en[0].lower())
    lines.append(f"                {{ e: {q(e)}, g: {int(g) if float(g).is_integer() else g}, es: [{', '.join(map(q, es))}], en: [{', '.join(map(q, en))}] }},")
if errors: sys.exit('\n'.join(errors))
if not lines: print('Nada nuevo'); sys.exit()
html = html[:m.end(1)] + '\n' + '\n'.join(lines) + html[m.end(1):]
open(path, 'w', encoding='utf-8').write(html)
print(f'Añadidos {len(lines)} objetos (total {len(old) + len(lines)})')
