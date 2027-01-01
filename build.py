import json
import pathlib
import subprocess
import tempfile

ROOT = pathlib.Path(__file__).resolve().parent
INDEX = ROOT / "index.html"
CSS = ROOT / "styles.css"
PACK = ROOT / "zaban-audio-pack.json"
MANIFEST = ROOT / "zaban-manifest.json"
ICON = ROOT / "apple-touch-icon.png"

required = [ROOT / "index.jsx", ROOT / "App.jsx", CSS, PACK, ICON]
missing = [str(p.name) for p in required if not p.is_file()]
if missing:
    raise SystemExit("Build interrotta: file mancanti: " + ", ".join(missing))

with tempfile.TemporaryDirectory(prefix="zaban-build-") as tmp:
    bundle = pathlib.Path(tmp) / "bundle.js"
    command = [
        "npm", "exec", "--", "esbuild", str(ROOT / "index.jsx"),
        "--bundle", "--minify", "--format=iife",
        "--loader:.js=jsx", "--loader:.jsx=jsx",
        "--outfile=" + str(bundle),
    ]
    subprocess.run(command, cwd=ROOT, check=True)
    js = bundle.read_text(encoding="utf-8")

css = CSS.read_text(encoding="utf-8")
icon_svg = (
    "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E"
    "%3Crect width='100' height='100' rx='22' fill='%2311151C'/%3E"
    "%3Cpath d='M50 8 C31 19 18 35 18 55 L18 86 L24 86 L24 55 C24 38 35 24 50 14.8 C65 24 76 38 76 55 L76 86 L82 86 L82 55 C82 35 69 19 50 8 Z' fill='%23F4F1EA'/%3E"
    "%3Cpolygon points='50,21 60.5,36 50,47 39.5,36' fill='%235EB5D9'/%3E"
    "%3Cpolygon points='50,49.5 61.5,63.5 50,77.5 38.5,63.5' fill='%23C84E68'/%3E%3C/svg%3E"
)

manifest = {
    "name": "ZABĀN زبان — Contemporary Persian Lab",
    "short_name": "ZABĀN",
    "description": "Laboratorio personale di Farsi parlato contemporaneo (Teherani)",
    "start_url": "./",
    "display": "standalone",
    "background_color": "#11151C",
    "theme_color": "#11151C",
    "icons": [{"src": "./apple-touch-icon.png?v=20", "sizes": "180x180", "type": "image/png", "purpose": "any maskable"}],
}
MANIFEST.write_text(json.dumps(manifest, indent=2, ensure_ascii=False) + "\\n", encoding="utf-8")

html = f"""<!DOCTYPE html>
<html lang="it">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, viewport-fit=cover" />
  <meta name="apple-mobile-web-app-capable" content="yes" />
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
  <meta name="apple-mobile-web-app-title" content="ZABĀN" />
  <meta name="theme-color" content="#11151C" />
  <title>ZABĀN زبان · Tehran Spoken Lab</title>
  <link rel="manifest" href="./zaban-manifest.json" />
  <link rel="icon" type="image/svg+xml" href="{icon_svg}" />
  <link rel="apple-touch-icon" sizes="180x180" href="./apple-touch-icon.png?v=20" />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Lora:ital,wght@0,400;0,500;0,600;1,400&family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&family=Vazirmatn:wght@400;500;600;700&display=swap" rel="stylesheet" />
  <style>
{css}
  </style>
</head>
<body>
  <div id="root"></div>
  <script>
{js}
  </script>
</body>
</html>
"""
INDEX.write_text(html, encoding="utf-8")
print(f"Build completata: {INDEX.name} ({INDEX.stat().st_size:,} byte)")
print(f"Audio pack mantenuto: {PACK.name} ({PACK.stat().st_size:,} byte)")
