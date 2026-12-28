const topBox = () => G.out ? [90, 330, W - 90, 960] : [90, 590, W - 90, H - 10 - Math.max(0, (G.zoom || 1.55) - 1.2) * 66], topRise = () => (G.zoom || 1.55) * (innerWidth < innerHeight ? 20 : 52);
function openTop() {
  if (G.raid || G.land || G.duel || G.trip || titleOn) return; endSite(); G.build = 1; G.raze = G.mv = 0; G.sel = G.sk = G.drag = G.toast = null; G.undo = []; G.zoom = innerWidth < innerHeight ? 3.6 : 1.9; G.top = { x: W / 2, z: G.out ? 640 : 800, tab: null, sel: null, item: null }; inp.x = inp.y = inp.atk = 0; if (G.p.ride) unseat(); G.p.ch = 0; hint('top', 'Tap a building to use it or upgrade it. Drag it to move it.');
}
function closeTop() { if (!G.top) return; endSite(); G.top = G.sel = G.sk = G.drag = null; G.build = G.raze = G.mv = 0; save(); }
const topReach = 20;
function thingAt(x, z) {
  for (const d of [0, 12]) {
    const Z = z + d, i = tileAt(x, Z);
    if (G.out) { const key = cityOn(G.out) && cityAt(G.out, x, Z); if (key) return { t: 'city', key }; }
    else { const h = houseAt(i); if (h >= 0) return { t: 'town', h }; const f = fixAt(x, Z); if (f) return { t: 'fix', k: f }; }
    if (Math.abs(x - HALL.x) < HALL.w / 2 && Math.abs(Z - HALL.z) < HALL.d / 2) return { t: 'hall' };
    if (B.has(i) && !B.get(i).e) return { t: 'wall', i };
  }
  if (!G.out) { let best = null, bd = topReach; for (const k in FIXED) { const d = hyp(FIXED[k][1][0] - x, FIXED[k][1][1] - z); if (d < bd) { bd = d; best = k; } } if (best) return { t: 'fix', k: best }; }
  for (const Z of [z, z + 14]) { const i = tileAt(x, Z); if (standing(i) && !noBuild(i)) return { t: 'tree', i }; } return null;
}
const topBounds = q => { if (q.t === 'town') return [...heart(S.town[q.h]), 64, 48]; if (q.t === 'fix') return [...FIXED[q.k][1], FIXED[q.k][2], FIXED[q.k][3]]; if (q.t === 'hall') return [HALL.x, HALL.z, HALL.w, HALL.d]; if (q.t === 'city') { const r = cityRect(G.out, q.key); return r ? [r[0] * 16 + 32, r[1] * 16 + 24, 64, 48] : [0, 0, 0, 0]; } return [...mid(q.i), 16, 16]; };
function topPick(item) {
  const T = G.top; if (!T) return; if (item.off) return toast(item.why || 'You can\'t build that yet.'); T.sel = null; if (item.fn) { T.item = null; G.raze = 0; return item.fn(); }
  if (T.item && T.item.id === item.id) { T.item = null; G.raze = 0; topStop(); G.toast = null; return; } topStop(); T.item = item; G.toast = null; G.mv = item.k === 'group' ? 1 : 0; G.raze = item.k === 'raze' ? 1 : 0; if (item.kind === 'piece') G.piece = pieces().indexOf(item.k);
}
const topSite = item => { endSite(); G.site = item.k; G.cat = item.src === 'cat' ? 1 : 0; G.redo = item.src === 'razed' ? 1 : 0; };
const topBest = () => G.top.item && ['site', 'dist'].includes(G.top.item.kind) ? tidySpot(G.top.item) : null;
function topHover(item, x, y, lift) {
  let q = toGround(x / innerWidth, (y - lift) / innerHeight); const i = tileAt(...q), s = topBest(); if (s && Math.abs(q[0] - s.X * 16 - 32) < 34 && Math.abs(q[1] - s.Z * 16 - 24) < 28) q = [s.X * 16 + 32, s.Z * 16 + 24]; if (item.kind === 'site') { if (G.site !== item.k) topSite(item); G.aim = q; }
  else if (item.kind === 'dist') topGhost(item.k, clamp(Math.round(q[0] / 16 - 2), 0, TW - 4), clamp(Math.round(q[1] / 16 - 1.5), 0, TH - 3)); else G.sk = { a: G.sk && !lift ? G.sk.a : i, L: G.sk && !lift ? row(G.sk.a, i) : [i] };
}
function topGhost(key, X, Z) { const g = G.top.ghost; if (!g || g.key !== key || g.X !== X || g.Z !== Z) G.top.ghost = { key, X, Z, no: cityOK(G.out, key, X, Z) }; }
function topDrop(item) {
  const T = G.top, n = S.town.length; if (item.kind === 'site') { const was = [S.town.length, S.tq]; settle(); G.card = null; if (G.site) endSite(); else if (S.town.length > was[0]) T.item = null; return S.town.length > n; }
  if (item.kind === 'dist') { const g = T.ghost, c = distCost(G.out, item.k); T.ghost = null; if (!g) return; if (g.no) return toast(g.no); if (!canD(G.out, item.k)) return; if (!afford(c)) return toast(`You need ${cost(c)}.`); spend(c); if (!cityPut(G.out, item.k, g.X, g.Z)) return gainAll(c); T.item = null; sfx('level'); toast(`${DIST[item.k][0]} is open. ${DIST[item.k][2]}`, 240); save(); return 1; }
  const L = G.sk ? G.sk.L : []; G.sk = null; if (!L.length) return; if (G.raze) { if (L.length === 1 && !B.has(L[0])) { const q = thingAt(...mid(L[0])); if (q && q.t !== 'tree') { T.item = null; G.raze = 0; T.sel = q; } return; } return clear(L); } raise(L);
}
let lifting = null;
function topLift(item, e) {
  if (!G.top || lifting) return; if (item.off || item.fn || item.kind === 'do') return topPick(item); G.top.sel = null; G.top.item = item; G.raze = 0; G.toast = null; if (item.kind === 'piece') G.piece = pieces().indexOf(item.k);
  lifting = { id: e.pointerId, item }; topHover(item, e.clientX, e.clientY, 34);
}
const topStop = () => { endSite(); G.sk = G.drag = G.sel = null; G.mv = 0; if (G.top) G.top.ghost = null; };
const overShelf = e => { const s = $('#shelf'), r = s && s.getBoundingClientRect(); return r && r.height && e.clientY > r.top; };
addEventListener('pointermove', e => { if (lifting && e.pointerId === lifting.id && G.top) topHover(lifting.item, e.clientX, e.clientY, 34); });
addEventListener('pointerup', e => { if (!lifting || e.pointerId !== lifting.id) return; const q = lifting; lifting = null; if (!G.top) return; if (overShelf(e)) { topStop(); G.top.item = null; return; } topHover(q.item, e.clientX, e.clientY, 34); topDrop(q.item); topStop(); });
addEventListener('pointercancel', e => { if (lifting && e.pointerId === lifting.id) { lifting = null; topStop(); } });
const fingers = new Map(); let touch = null;
const topUnit = () => 2 * cam.d * Math.tan(cam.f / 2) / innerHeight;
function topPan(dx, dy) { const T = G.top, u = topUnit(), [a, b, c, d] = topBox(), x = clamp(T.x - dx * u, a, c), z = clamp(T.z - dy * u / .93, b, d); cam.x += x - T.x; cam.z += z - T.z; T.x = x; T.z = z; }
function topDown(e) {
  fingers.set(e.pointerId, [e.clientX, e.clientY]); try { $('#aim').setPointerCapture(e.pointerId); } catch (q) {}
  if (fingers.size === 2) { topStop(); const [a, b] = [...fingers.values()]; touch = { two: hyp(a[0] - b[0], a[1] - b[1]), zoom: G.zoom, mid: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2] }; return; } if (fingers.size > 2) return;
  const q = toGround(e.clientX / innerWidth, e.clientY / innerHeight), T = G.top; touch = { id: e.pointerId, x: e.clientX, y: e.clientY, q, on: thingAt(...q) }; if (G.mv) mvDown(q); else if (T.item) topHover(T.item, e.clientX, e.clientY, 0);
}
const topCan = q => q && (q.t === 'town' || q.t === 'fix' || q.t === 'city' || (q.t === 'wall' && G.top.sel && G.top.sel.t === 'wall' && G.top.sel.i === q.i));
function topMove(e) {
  const was = fingers.get(e.pointerId), T = G.top; if (!was || !touch) return; fingers.set(e.pointerId, [e.clientX, e.clientY]);
  if (touch.two) { const [a, b] = [...fingers.values()]; if (!b) return; const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]; buildZoom(touch.zoom * touch.two / Math.max(18, hyp(a[0] - b[0], a[1] - b[1]))); topPan(m[0] - touch.mid[0], m[1] - touch.mid[1]); touch.mid = m; return; }
  if (e.pointerId !== touch.id) return; if (T.item && G.mv) return mvMove(toGround(e.clientX / innerWidth, e.clientY / innerHeight)); if (T.item) return topHover(T.item, e.clientX, e.clientY, 0);
  if (!touch.go) { if (hyp(e.clientX - touch.x, e.clientY - touch.y) < 9) return; touch.go = topCan(touch.on) ? 'move' : 'pan'; if (touch.go === 'move') { T.sel = null; if (touch.on.t !== 'city') { G.mv = 1; G.sel = touch.on.t === 'town' ? { t: [touch.on.h] } : touch.on.t === 'fix' ? { f: [touch.on.k] } : { b: [touch.on.i] }; G.drag = { on: 1, from: tileAt(...touch.q), to: tileAt(...touch.q) }; } else touch.from = cityRect(G.out, touch.on.key); } }
  if (touch.go === 'pan') return topPan(e.clientX - was[0], e.clientY - was[1]);
  const q = toGround(e.clientX / innerWidth, e.clientY / innerHeight); if (touch.on.t === 'city') topGhost(touch.on.key, clamp(touch.from[0] + Math.round((q[0] - touch.q[0]) / 16), 0, TW - 4), clamp(touch.from[1] + Math.round((q[1] - touch.q[1]) / 16), 0, TH - 3)); else if (G.drag) { const i = tileAt(...q); if (i !== G.drag.to) { G.drag.to = i; G.drag.no = topClash(touch.on, i % TW - G.drag.from % TW, (i / TW | 0) - (G.drag.from / TW | 0)); } }
}
function topClash(q, dx, dz) {
  if (q.t === 'wall') { const j = q.i + dx + dz * TW; return !!whyNot(j) || (B.has(j) && j !== q.i); } if (q.t !== 'town') return false; const t = S.town[q.h], own = townTiles(t), x = t[1] + dx, z = t[2] + dz;
  return x < 1 || x + 4 > TW - 1 || z < 34 || z + 3 > TH - 1 || (x + 4 > 18 && x < 22) || townTiles([0, x, z]).some(i => (ST[i] && !own.includes(i)) || B.has(i));
}
function topUp(e) {
  if (!fingers.delete(e.pointerId) || !touch) return; if (touch.two) { if (!fingers.size) touch = null; return; } if (e.pointerId !== touch.id) return; const q = touch, T = G.top; touch = null; if (!T) return;
  if (T.item && G.mv) return mvUp(); if (T.item) { const it = T.item; topDrop(it); topStop(); return; }
  if (q.go === 'pan') return; if (!q.go) { T.sel = q.on && !(T.sel && JSON.stringify(T.sel) === JSON.stringify(q.on)) ? q.on : null; if (q.on) sfx('blip'); return; }
  if (q.on.t === 'city') { const g = T.ghost, back = JSON.stringify(prov(G.out).at || null); T.ghost = null; if (g && (g.X !== q.from[0] || g.Z !== q.from[1])) { if (g.no) toast(g.no); else if (cityPut(G.out, g.key, g.X, g.Z)) { T.back = back; sfx('axe'); } } return; }
  const D = G.drag, sel = G.sel; topStop(); delete T.back; if (D) shift(sel, D.to % TW - D.from % TW, (D.to / TW | 0) - (D.from / TW | 0));
}
function topCancel(e) { fingers.delete(e.pointerId); if (touch && (touch.id === e.pointerId || touch.two)) { touch = null; if (G.top) topStop(); } }
function drawTop(T) {
  drawJobs(T);
  const q = G.top.sel, g = G.top.ghost, s = topBest(); if (s) { const k = Math.sin(T * 5) * 2; outline(s.X * 16 + 32, s.Z * 16 + 24, 66 + k, 50 + k, [.4, .85, 1]); } if (q && q.t === 'tidy') return drawTidy(T); if (q && (q.t !== 'town' || S.town[q.h])) { const [x, z, w, d] = topBounds(q), k = 3 + Math.sin(T * 5) * 1.5; if (w) outline(x, z, w + k, d + k, [1, .95, .6]); }
  if (g) { const c = g.no ? [.95, .4, .3] : [1, .86, .4], x = g.X * 16 + 32, z = g.Z * 16 + 24, k = g.key.startsWith('house') ? 'house' : g.key, was = cityPlan(G.out).find(q => q[4] === g.key); outline(x, z, 64, 48, c); add(citySilhouette(k, was ? was[1] : 1, era(), was && was[5] || 0), x, 0, z, 0, 1, [0, .5, 0, 0], [...c, .5]); }
}
nowNames();
