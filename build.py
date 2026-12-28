import hashlib, json, re, struct, subprocess, zlib
from pathlib import Path
R = Path(__file__).parent; src, dist = R / 'src', R / 'dist'; dist.mkdir(exist_ok=True)
rd = lambda n: '\n'.join(l.strip() for l in (src / n).read_text().split('\n') if l.strip() and not l.strip().startswith('//'))
html = rd('index.html').replace('/*CSS*/', rd('style.css') + rd('shelf.css')).replace('/*JS*/', '\n'.join(rd(n + '.js') for n in ['audio', 'gl', 'shine', 'art', 'game', 'lords', 'people', 'folk', 'build', 'war', 'realm', 'learn', 'grow', 'chop', 'world', 'court', 'scout', 'field', 'city', 'crowd', 'kin', 'era', 'steam', 'sky', 'star', 'moon', 'fly', 'base', 'fleet', 'moot', 'orb', 'armada', 'real', 'stars', 'starmap', 'worlds', 'dive', 'far', 'orrery', 'site3', 'auto', 'works', 'moons', 'strike', 'high', 'paths', 'rivals', 'crew', 'cities', 'acts', 'now', 'plot', 'planet', 'invade', 'map3', 'halls', 'lab', 'spacelab', 'fx', 'show', 'view', 'armshow', 'highshow', 'land3', 'deck', 'book', 'table', 'use', 'tidy', 'shelf', 'top', 'ui']))
fns = [f for p in src.glob('*.js') for f in re.findall(r'^(?:async )?function (\w+)', p.read_text(), re.M)]; dup = {f for f in fns if fns.count(f) > 1}; assert not dup, f'defined twice: {dup}'
subprocess.run(['node', '--check', '-'], input=html.split('<script>', 1)[1].rsplit('</script>', 1)[0], text=True, check=True)
ver = hashlib.sha256(html.encode()).hexdigest()[:10]; assert html.count('@VER@') == 1; html = html.replace('@VER@', ver[:4])
(dist / 'index.html').write_text(html)
(dist / 'manifest.json').write_text(json.dumps({'name': 'Holdfast', 'short_name': 'Holdfast', 'start_url': './', 'display': 'standalone', 'background_color': '#1b1620', 'theme_color': '#1b1620', 'icons': [{'src': 'icon.png', 'sizes': '180x180', 'type': 'image/png'}]}))
(dist / 'sw.js').write_text("const V='holdfast-%s';\nself.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>Promise.all(['./','index.html','manifest.json','icon.png'].map(async u=>{const r=await fetch(u+'?'+V,{cache:'reload'});if(!r.ok||u!=='manifest.json'&&u!=='icon.png'&&!(await r.clone().text()).includes('Version '+V.slice(9,13)))throw 0;await c.put(u,r);}))).then(()=>self.skipWaiting())));\nself.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>{const old=k.filter(n=>n.startsWith('holdfast-')&&n!==V);return Promise.all(old.map(n=>caches.delete(n))).then(()=>self.clients.claim()).then(()=>{if(old.length)self.clients.matchAll({type:'window'}).then(L=>L.forEach(c=>c.navigate(c.url).catch(()=>{})));});})));\nself.addEventListener('fetch',e=>{if(e.request.method==='GET')e.respondWith(caches.match(e.request,{ignoreSearch:true}).then(r=>r||fetch(e.request)));});\n" % ver)
art = ['.....mm.....', '.....wm.....', '.....wm.....', '.....wm.....', '.....wm.....', '.....wm.....', '.....wm.....', '...yyyyyy...', '...yYYYYy...', '.....nn.....', '.....nn.....', '.....yy.....']
pal = {'m': '#b9c2cf', 'w': '#f6f0e2', 'y': '#f6d365', 'Y': '#c99a35', 'n': '#8a5a3c'}; hx = lambda c: tuple(int(c[i:i + 2], 16) for i in (1, 3, 5)); N, k = 180, 12
px = [[hx('#c8553d') if y < 126 else hx('#4a2f3a') if (y // 10) % 2 else hx('#5a3a44') for _ in range(N)] for y in range(N)]
for j, r in enumerate(art):
    for i, c in enumerate(r):
        if c != '.':
            for a in range(k):
                for b in range(k): px[18 + j * k + a][18 + i * k + b] = hx(pal[c])
raw = b''.join(b'\0' + bytes(v for p in r for v in p) for r in px); ch = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
(dist / 'icon.png').write_bytes(b'\x89PNG\r\n\x1a\n' + ch(b'IHDR', struct.pack('>IIBBBBB', N, N, 8, 2, 0, 0, 0)) + ch(b'IDAT', zlib.compress(raw)) + ch(b'IEND', b''))
print('built', len(html), 'bytes', ver)
