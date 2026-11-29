"""Carimba uma versao nova antes de publicar.

Uso: python3 tools/release.py
Atualiza VERSION no index.html, gera version.json e copia o index para 404.html.
O app instalado le o version.json e se atualiza sozinho quando a versao muda.
"""
import json, re, time, pathlib
root = pathlib.Path(__file__).resolve().parent.parent
version = time.strftime("%Y%m%d%H%M%S")
index = root / "index.html"
html = re.sub(r"const VERSION='[^']*';", f"const VERSION='{version}';", index.read_text(encoding="utf-8"))
index.write_text(html, encoding="utf-8")
(root / "404.html").write_text(html, encoding="utf-8")
(root / "version.json").write_text(json.dumps({"version": version}) + "\n", encoding="utf-8")
files = ["./", "index.html", "manifest.webmanifest"] + sorted(
    str(f.relative_to(root)) for d in ("sprites", "icons") for f in (root / d).iterdir() if f.suffix in (".png", ".jpg", ".json"))
sw = root / "sw.js"
sw.write_text(re.sub(r"const FILES = \[.*?\];", "const FILES = [/*FILES*/" + ", ".join(f"'{f}'" for f in files) + "];", sw.read_text(encoding="utf-8"), flags=re.S), encoding="utf-8")
print("versao", version, "-", len(files), "arquivos no cache offline")
