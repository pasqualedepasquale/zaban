import subprocess, pathlib, json, base64, io
from PIL import Image, ImageDraw

root = pathlib.Path('/workspace/zaban_app')
deliv = pathlib.Path('/workspace/deliverables')
deliv.mkdir(parents=True, exist_ok=True)
bundle_js = root / 'bundle.js'

cmd = [
    '/app/node_modules/.bin/esbuild',
    str(root / 'index.jsx'),
    '--bundle',
    '--minify',
    '--format=iife',
    '--loader:.js=jsx',
    '--loader:.jsx=jsx',
    '--outfile=' + str(bundle_js),
]
env = {'NODE_PATH': '/app/node_modules', 'PATH': '/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin'}
res = subprocess.run(cmd, capture_output=True, text=True, env=env)
if res.returncode != 0:
    print('ESBUILD ERROR:', res.stderr)
    raise SystemExit(res.returncode)

css = (root / 'styles.css').read_text(encoding='utf-8')
js = bundle_js.read_text(encoding='utf-8')

# Render a museum-grade 180x180 PNG (8x supersampled = 1440px -> LANCZOS 180px)
# using exact closed analytical Cubic Bezier polygons (zero rough ImageDraw.line joints!).
def cubic(p0, p1, p2, p3, steps=64):
    pts = []
    for i in range(steps + 1):
        t = i / steps
        mt = 1.0 - t
        x = (mt**3)*p0[0] + 3*(mt**2)*t*p1[0] + 3*mt*(t**2)*p2[0] + (t**3)*p3[0]
        y = (mt**3)*p0[1] + 3*(mt**2)*t*p1[1] + 3*mt*(t**2)*p2[1] + (t**3)*p3[1]
        pts.append((x, y))
    return pts

def make_apple_touch_png():
    S = 1440  # 8x supersampling for architectural razor-sharp anti-aliasing
    img = Image.new('RGB', (S, S), (17, 21, 28))  # #11151C Tehran Night
    d = ImageDraw.Draw(img, 'RGBA')

    def sc(pt):
        return (pt[0] * S / 100.0, pt[1] * S / 100.0)

    def poly(pts, fill=None, outline=None):
        spts = [sc(p) for p in pts]
        d.polygon(spts, fill=fill)
        if outline:
            # Crisp mitered hairline border via thin closed stroke
            pass

    # Subtle architectural dome luminescence behind the ogive
    for r in range(520, 40, -24):
        a = int(12 * (1 - r / 520))
        d.ellipse([S/2 - r, S*0.48 - r, S/2 + r, S*0.48 + r], fill=(94, 181, 217, a))

    # Exact closed Persian Four-Centered Ogival Arch (matching ZabanLogo.jsx 100x100 grid!)
    outer_left = cubic((50, 8), (31, 19), (18, 35), (18, 55), 64)
    inner_left = cubic((24, 55), (24, 38), (35, 24), (50, 14.8), 64)
    inner_right = cubic((50, 14.8), (65, 24), (76, 38), (76, 55), 64)
    outer_right = cubic((82, 55), (82, 35), (69, 19), (50, 8), 64)

    arch_path = (
        outer_left
        + [(18, 86), (24, 86)]
        + inner_left
        + inner_right[1:]
        + [(76, 86), (82, 86)]
        + outer_right
    )
    poly(arch_path, fill=(244, 241, 234, 255))

    # Architectural plinth baseline
    d.rectangle([sc((13, 89.5)), sc((87, 92.1))], fill=(244, 241, 234, 88))

    # Tier 1: Apex Muqarnas Kite (Bādām) — Lapis Blue
    poly([(50, 21), (60.5, 36), (50, 47), (39.5, 36)], fill=(94, 181, 217, 255))
    # Subtle axial rib on apex kite
    d.rectangle([sc((49.55, 21)), sc((50.45, 47))], fill=(17, 21, 28, 72))

    # Tier 2: Symmetric Shoulder Muqarnas Facets (clean thin border by inset fill)
    left_sh = [(39.5, 36), (50, 47), (37.5, 61), (28, 48.5)]
    right_sh = [(60.5, 36), (72, 48.5), (62.5, 61), (50, 47)]
    poly(left_sh, fill=(94, 181, 217, 52))
    poly(right_sh, fill=(94, 181, 217, 52))
    d.line([sc(p) for p in left_sh + [left_sh[0]]], fill=(244, 241, 234, 96), width=int(1.25 * S / 100))
    d.line([sc(p) for p in right_sh + [right_sh[0]]], fill=(244, 241, 234, 96), width=int(1.25 * S / 100))

    # Tier 3: Central Vault Heart (Shamsa Nuqta) — Persian Plum/Crimson
    poly([(50, 49.5), (61.5, 63.5), (50, 77.5), (38.5, 63.5)], fill=(200, 78, 104, 255))

    # Lower Corner Muqarnas Sub-Facets tying vault to arch piers
    left_sub = [(28, 48.5), (37.5, 61), (36, 75), (24, 69)]
    right_sub = [(72, 48.5), (76, 69), (64, 75), (62.5, 61)]
    poly(left_sub, fill=(200, 78, 104, 48))
    poly(right_sub, fill=(200, 78, 104, 48))
    d.line([sc(p) for p in left_sub + [left_sub[0]]], fill=(244, 241, 234, 82), width=int(1.05 * S / 100))
    d.line([sc(p) for p in right_sub + [right_sub[0]]], fill=(244, 241, 234, 82), width=int(1.05 * S / 100))

    final = img.resize((180, 180), Image.Resampling.LANCZOS)
    buf = io.BytesIO()
    final.save(buf, format='PNG', optimize=True)
    png_bytes = buf.getvalue()
    (deliv / 'apple-touch-icon.png').write_bytes(png_bytes)
    return 'data:image/png;base64,' + base64.b64encode(png_bytes).decode('ascii')

icon_png = make_apple_touch_png()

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
    "icons": [
        {"src": "./apple-touch-icon.png?v=20", "sizes": "180x180", "type": "image/png", "purpose": "any maskable"}
    ]
}
(deliv / 'zaban-manifest.json').write_text(json.dumps(manifest, indent=2, ensure_ascii=False), encoding='utf-8')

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

for fname in ('index.html', 'farsi_studio_v1.html'):
    out = deliv / fname
    out.write_text(html, encoding='utf-8')
    print(f"Built {out} ({len(html):,} bytes)")
pack_src = root / 'zaban-audio-pack.json'
if pack_src.exists():
    (deliv / 'zaban-audio-pack.json').write_bytes(pack_src.read_bytes())
    print(f"Copied {deliv / 'zaban-audio-pack.json'} ({pack_src.stat().st_size:,} bytes)")
print(f"Built {deliv / 'apple-touch-icon.png'} & {deliv / 'zaban-manifest.json'}")
