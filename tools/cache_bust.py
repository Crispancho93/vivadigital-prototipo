"""Versiona los archivos que enlazan las páginas para que el navegador no use copias viejas.

GitHub Pages sirve todo con Cache-Control: max-age=600 y algunos navegadores (Safari en iOS)
guardan CSS y JS aún más tiempo. Este script añade ?v=<huella del contenido> a cada recurso
local enlazado desde los .html: si el archivo cambia, cambia su URL y se descarga de nuevo;
si no cambia, la URL se mantiene y sigue en caché.

Uso (desde la raíz del repo, antes de hacer commit):
    python3 -I tools/cache_bust.py
"""
import hashlib, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ATTR = re.compile(r'(\b(?:src|href)=")([^"#?]+?\.(?:css|js|webmanifest|png|ico|webp|svg))(?:\?v=[0-9a-f]+)?(")')

def stamp(rel):
    path = os.path.join(ROOT, rel)
    if not os.path.isfile(path):
        return None
    return hashlib.sha1(open(path, "rb").read()).hexdigest()[:10]

changed = 0
for name in sorted(os.listdir(ROOT)):
    if not name.endswith(".html"):
        continue
    page = os.path.join(ROOT, name)
    html = open(page, encoding="utf-8").read()
    def repl(m):
        url = m.group(2)
        if url.startswith(("http:", "https:", "//", "mailto:", "data:")):
            return m.group(0)
        v = stamp(url)
        return m.group(0) if v is None else f"{m.group(1)}{url}?v={v}{m.group(3)}"
    new = ATTR.sub(repl, html)
    if new != html:
        open(page, "w", encoding="utf-8").write(new)
        changed += 1
print(f"páginas actualizadas: {changed}")
