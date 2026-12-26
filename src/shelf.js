const SHELFTAB = { home: ['house', 'chapel'], work: ['cutter', 'pit', 'mill', 'market', 'stable', 'library', 'pmill', 'cpit', 'well'], army: ['barracks', 'gaol', 'airfield'] }, SHELFTECH = { library: 'letters', market: 'coin', stable: 'breed', pmill: 'match', cpit: 'rail', well: 'wing', airfield: 'wing', stone: 'masonry' }, SHELFRAID = { barracks: 1, chapel: 3, gaol: 3, moat: 2, oil: 3, draw: 3, cata: 4 };
const shelfShort = c => { const L = Object.keys(c).filter(k => (S[k] || 0) < c[k]).map(k => [Math.ceil(c[k] - (S[k] || 0)), RN[k] || k]); return L.length ? 'You need ' + L.map(([n, k], i) => `${n} ${i ? '' : 'more '}${k}`).join(' and ') : ''; };
const shelfItem = (o, shut = '', full = '') => { const lack = shelfShort(o.cost || {}), why = shut || full || lack; return { ...o, off: !!why, why, st: shut ? 3 : full ? 2 : lack ? 1 : 0 }; }, shelfSort = L => L.sort((a, b) => a.st - b.st);
const shelfLock = k => SHELFTECH[k] ? `Learn ${TECH[SHELFTECH[k]].n.toLowerCase()} first` : SHELFRAID[k] ? `Hold ${SHELFRAID[k]} raid${SHELFRAID[k] > 1 ? 's' : ''} first` : 'Welcome 4 newcomers first', shelfSoon = k => !SHELFTECH[k] || TECH[SHELFTECH[k]].a <= ageOf() + 1;
const shelfSite = (k, src, sub = SITE[k][2]) => shelfItem({ id: src + ':' + k, n: SITE[k][0], kind: 'site', k, src, sub, cost: SITE[k][1] }, src === 'cat' && !CAN[k]() ? shelfLock(k) : '', src === 'cat' && S.town.filter(t => t[0] === k).length >= (LIMIT[k] || 1) ? 'You have as many as you can use' : '');
function shelfWalls() {
  const open = pieces(), P = Object.keys(PIECE).filter(k => open.includes(k) || shelfSoon(k)).map(k => shelfItem({ id: 'piece:' + k, n: PIECE[k].n, kind: 'piece', k, sub: DOES[k] || '', cost: Object.fromEntries(['wood', 'stone'].filter(q => PIECE[k][q]).map(q => [q, PIECE[k][q]])) }, open.includes(k) ? '' : shelfLock(k)));
  return shelfSort([...P, ...(G.out ? [] : [shelfItem({ id: 'do:auto', n: 'Auto-build walls', kind: 'do', k: 'auto', sub: 'Puts short walls on both sides of the road.', fn: wallOffer })]), shelfItem({ id: 'do:raze', n: 'Remove', kind: 'do', k: 'raze', sub: 'Tap a wall to take it down.' }), shelfItem({ id: 'group', n: 'Move a group', kind: 'do', k: 'group', sub: 'Draw a box, then drag it.' }), ...shelfKeep()]);
}
const shelfKeep = () => !G.out && !S.keep && S.raid > 4 ? [shelfItem({ id: 'do:keep', n: 'Stone keep', kind: 'do', k: 'keep', sub: 'Your hall gets almost twice as hard to break.', cost: KEEP, fn: () => { buildKeep(); if (G.top) G.build = 1; } })] : [];
function shelfTabs() {
  const walls = { id: 'walls', n: 'Walls', items: shelfWalls() }; if (G.out) return S.R && RG[G.out] ? [{ id: 'city', n: 'City', items: shelfCity(G.out) }, walls] : [walls];
  const w = waiting(), ready = shelfSort([...(w ? [shelfSite(w[0], 'new', `${w[1]} is waiting for this. ${SITE[w[0]][2]}`)] : []), ...[...new Set(S.razed || [])].map(k => shelfSite(k, 'razed', `You took this down. ${SITE[k][2]}`)), ...shelfKeep()]), of = k => shelfSort(SHELFTAB[k].filter(q => CAN[q]() || shelfSoon(q)).map(q => shelfSite(q, 'cat')));
  return [...(ready.length ? [{ id: 'ready', n: 'Ready', items: ready }] : []), { id: 'home', n: 'Homes', items: of('home') }, { id: 'work', n: 'Work', items: of('work') }, { id: 'army', n: 'Army', items: of('army') }, walls];
}
function shelfCity(r) {
  const L = prov(r), room = distN(r) < spotsIn(r), gives = k => Object.entries(DIST[k][1]).map(([q, n]) => `${n} ${q === 'learn' ? 'learning' : RN[q] || q}`).join(' and ');
  return shelfSort([...DK.filter(k => !dl(r, k)).map(k => shelfItem({ id: 'dist:' + k, n: DIST[k][0], kind: 'dist', k, sub: `${gives(k) ? gives(k) + ' a season. ' : ''}${DIST[k][2]}`, cost: distCost(r, k) }, k === 'harbor' && RG[r].t !== 'coast' ? 'Only by the sea' : '', room ? '' : L.town < 4 ? 'Add more houses to make room' : 'The city is full')),
    shelfItem({ id: 'do:town', n: 'More houses', kind: 'do', k: 'town', sub: 'More people, and room for one more building.', cost: L.town < 4 ? townCost(r) : {}, fn: () => { if (!doWork(r, 'town')) return toast(L.town < 4 ? `You need ${cost(townCost(r))}.` : 'The city is as big as it gets.'); sfx('level'); save(); } }, '', L.town < 4 ? '' : 'As big as it gets')]);
}

const THUMB = { house: [24, '#ecd9b4', '#7a9a58'], smithy: [22, '#9a8f94', '#4a4656', 'iron'], inn: [32, '#e8c98f', '#94293a', 'food'], healer: [24, '#f1ece0', '#2f7a74'], mason: [22, '#a8adb9', '#c08a2c', 'stone'] }, thumbs = {};
function thumb(k) {
  if (thumbs[k]) return thumbs[k]; const c = document.createElement('canvas'), W = c.width = 32, H = c.height = 28, x = c.getContext('2d'), css = n => '#' + (n & 0xffffff).toString(16).padStart(6, '0'), p = (q, a, b, w, h) => { x.fillStyle = q; x.fillRect(a, b, w, h); }, dim = (q, n) => css(shade(hx(q), n)), pic = (n, a, b) => (ICON[n] || []).forEach((r, j) => [...r].forEach((q, i) => { if (q !== '.') p(C[q] || '#fff', a + i, b + j, 1, 1); }));
  const home = (h, wall, roof, o = {}) => {
    const w = o.w || 24, X = o.x === undefined ? (W - w) >> 1 : o.x, top = H - 1 - h, rh = o.rh || 9; if (o.chim) { p('#a5695a', X + w - 7, top - rh - 3, 4, 8); p('#7a4c42', X + w - 8, top - rh - 4, 6, 2); }
    p(wall, X, top, w, h); for (let j = 2; j < h; j += 3) p(dim(wall, .88), X, top + j, w, 1); p('#8d8a92', X, H - 3, w, 2); p('#6b4a33', X, top, 1, h); p('#6b4a33', X + w - 1, top, 1, h);
    for (let j = 0; j < rh; j++) { const i = (rh - 1 - j) >> 1; p(j % 3 === 2 ? dim(roof, .8) : roof, X - 2 + i, top - rh + 1 + j, w + 4 - 2 * i, 1); } p(dim(roof, .65), X - 2, top + 1, w + 4, 1);
    for (const d of o.door || [(w >> 1) - 3]) { const dw = o.dw || 6; p('#4a2f26', X + d - 1, H - 10, dw + 2, 9); p(o.dc || '#a8713f', X + d, H - 9, dw, 8); }
    for (const q of o.win || []) { p('#f1e6cf', X + q, top + 3, 5, 5); p('#5d7f9c', X + q + 1, top + 4, 3, 3); }
    if (o.sign) { p('#3d2a2c', 10, top - rh + 1, 13, 10); p('#fff3d6', 11, top - rh + 2, 11, 8); pic(o.sign, 11, top - rh + 2); }
  };
  const logs = (a, w, top) => { for (let i = 0; i < w; i += 4) { p('#6b4530', a + i, top, 4, H - 1 - top); p('#a8794f', a + i, top, 3, H - 1 - top); p('#d9b27c', a + i, top, 3, 2); } p('#6b4530', a, top + 5, w, 2); }, rocks = (a, top, w, h, q = '#a8adb9') => { p(q, a, top, w, h); for (let j = 0; j < h; j += 4) { p(dim(q, .72), a, top + j + 3, w, 1); for (let i = j % 8 ? 2 : 5; i < w; i += 6) p(dim(q, .72), a + i, top + j, 1, 3); } }, flag = (a, b, q) => { p('#6b4530', a, b, 1, 9); p(q, a + 1, b, 6, 4); };
  const D = {
    wall: () => logs(4, 24, 11), gate: () => { logs(2, 8, 9); logs(22, 8, 9); p('#6b4530', 9, 12, 14, 15); p('#c99a5c', 10, 13, 5, 14); p('#c99a5c', 17, 13, 5, 14); p('#7a8599', 10, 16, 12, 2); p('#7a8599', 10, 22, 12, 2); },
    spikes: () => { for (let i = 0; i < 4; i++) for (let j = 0; j < 13; j++) p(j > 9 ? '#fff3d6' : '#a8794f', 2 + i * 7 + (j >> 1), 25 - j, 3, 1); p('#6b4530', 2, 22, 28, 3); },
    tower: () => { p('#6b4530', 9, 12, 3, 15); p('#6b4530', 20, 12, 3, 15); for (let i = 0; i < 8; i++) { p('#8a5f3e', 12 + i, 17 + i, 1, 2); p('#8a5f3e', 19 - i, 17 + i, 1, 2); } p('#a8794f', 7, 9, 18, 5); p('#d9b27c', 7, 9, 18, 1); p('#94293a', 8, 2, 16, 3); p('#c8553d', 10, 0, 12, 2); p('#6b4530', 9, 5, 1, 4); p('#6b4530', 22, 5, 1, 4); },
    stone: () => { rocks(3, 12, 26, 15); for (let i = 3; i < 29; i += 8) rocks(i, 8, 5, 4); }, moat: () => { p('#7a5a3c', 1, 12, 30, 14); p('#3f7fb0', 3, 14, 26, 10); for (const [a, b] of [[5, 16], [16, 18], [8, 21], [21, 22], [23, 15]]) p('#bfe3f0', a, b, 5, 1); },
    oil: () => { p('#6b4530', 5, 6, 2, 21); p('#6b4530', 25, 6, 2, 21); p('#8a5f3e', 4, 5, 24, 2); p('#4a4656', 15, 7, 2, 4); p('#2a2233', 9, 11, 14, 9); p('#4a4656', 8, 10, 16, 3); p('#ec8f3c', 10, 10, 12, 1); p('#d94a43', 12, 22, 8, 5); p('#f6d365', 14, 23, 4, 4); },
    draw: () => { rocks(2, 6, 6, 21); rocks(24, 6, 6, 21); p('#8a5f3e', 8, 14, 16, 13); for (let j = 17; j < 27; j += 3) p('#6b4530', 8, j, 16, 1); for (let i = 0; i < 6; i++) { p('#2a2233', 8 + i, 8 + i, 1, 1); p('#2a2233', 23 - i, 8 + i, 1, 1); } },
    cata: () => { p('#8a5f3e', 4, 20, 24, 3); for (const a of [5, 21]) { p('#4a2f26', a, 21, 6, 6); p('#c99a5c', a + 2, 23, 2, 2); } for (let i = 0; i < 14; i++) p('#a8794f', 21 - i, 19 - i, 3, 2); p('#6b4530', 15, 11, 2, 9); p('#8d8a92', 4, 2, 6, 5); p('#b9c2cf', 5, 2, 3, 2); },
    auto: () => { logs(1, 8, 13); logs(23, 8, 13); p('#c9af8a', 11, 9, 10, 18); p('#69b257', 14, 2, 4, 10); p('#69b257', 11, 5, 10, 4); }, raze: () => { logs(6, 20, 13); for (let i = 0; i < 18; i++) { p('#d94a43', 7 + i, 6 + i, 3, 2); p('#d94a43', 22 - i, 6 + i, 3, 2); } },
    group: () => { logs(8, 16, 13); for (let i = 2; i < 30; i += 4) { p('#3f6fb8', i, 5, 2, 2); p('#3f6fb8', i, 26, 2, 2); } for (let j = 5; j < 27; j += 4) { p('#3f6fb8', 2, j, 2, 2); p('#3f6fb8', 28, j, 2, 2); } },
    keep: () => { rocks(8, 9, 16, 18); rocks(3, 13, 6, 14); rocks(23, 13, 6, 14); for (const a of [8, 14, 20]) rocks(a, 6, 4, 3); p('#4a2f26', 13, 19, 6, 8); p('#f6d365', 15, 13, 2, 3); flag(16, 0, '#d94a43'); }, town: () => { home(8, '#ecd9b4', '#b8693f', { w: 11, x: 3, rh: 6, dw: 3, door: [4] }); home(11, '#e8c98f', '#7a9a58', { w: 12, x: 17, rh: 6, dw: 4, door: [4] }); }
  }, city = k.startsWith('dist:') && k.slice(5), s = city && CITY_SHAPES[city], b = !s && BLD[k];
  if (D[k]) D[k](); else if (s) home(Math.max(11, s[1] * .6 | 0), s[3], s[4], { w: 26, sign: { market: 'silver', granary: 'food', forge: 'iron', school: 'learn' }[city], door: city === 'market' ? [4, 16] : undefined, win: city === 'quarters' ? [3, 18] : [] });
  else { const t = b ? [b[1], b[3].wall, b[3].roof, b[3].sign] : THUMB[k] || THUMB.house, two = b && b[3].door.length > 1, air = k === 'airfield'; home(Math.max(11, t[0] / 2 | 0), t[1], t[2], { sign: t[3], chim: ['house', 'smithy', 'inn', 'healer'].includes(k), door: two ? [3, 15] : air ? [5] : undefined, dw: air ? 14 : 6, dc: air ? '#4a4656' : undefined, win: t[0] > 23 && !two && !air ? [2, 17] : [] }); }
  if (k === 'barracks' || city === 'quarters') { flag(15, 0, '#d94a43'); p('#b9c2cf', 12, 9, 9, 1); p('#b9c2cf', 16, 6, 1, 7); } if (k === 'chapel') { p('#f1ece0', 13, 2, 6, 8); p('#5a93d6', 12, 1, 8, 2); p('#f6d365', 15, 4, 2, 5); p('#f6d365', 14, 5, 4, 2); } if (k === 'healer') { p('#fff3d6', 12, 5, 9, 9); p('#d94a43', 15, 6, 3, 7); p('#d94a43', 13, 8, 7, 3); }
  if (k === 'gaol') for (const a of [7, 9, 22, 24]) p('#1b1620', a, 17, 1, 6); if (city === 'harbor') { p('#3f7fb0', 0, 23, 32, 5); p('#bfe3f0', 3, 25, 5, 1); p('#bfe3f0', 22, 26, 6, 1); p('#8a5f3e', 10, 20, 13, 4); p('#6b4530', 16, 9, 1, 11); p('#fff3d6', 17, 10, 5, 8); }
  return thumbs[k] = c.toDataURL();
}

let shelfKey = '', shelfNow = null, shelfHold = null, shelfHit = -1e9, shelfMost = ['', 0]; const shelfAt = {};
const shelfPic = o => thumb(o.kind === 'dist' ? o.id : o.k), shelfCost = o => Object.entries(o.cost || {}).map(([k, n]) => `<em class="${(S[k] || 0) < n ? 'lack' : ''}">${n}<img src="${icon(k)}" alt="${RN[k] || k}"></em>`).join('');
function drawShelf() {
  let el = $('#shelf'); if (!G || !G.top || ui) { if (el) el.hidden = true; shelfHold = null; return; }
  if (!el) { el = document.createElement('div'); el.id = 'shelf'; document.body.insertBefore(el, $('#o')); shelfWire(el); shelfKey = ''; } el.hidden = false; if (shelfHold) return;
  const T = G.top, card = T.sel && cardOf(T.sel); let now, key;
  if (card) { now = { card, acts: card.acts || [], row: 'card' + JSON.stringify(T.sel) }; key = JSON.stringify([now.row, card.n, card.lv, card.max, card.text, now.acts.map(([l, , o = {}]) => [l, o.sub, !!o.off, o.ic, o.danger])]); }
  else { const tabs = shelfTabs(), tab = tabs.find(t => t.id === T.tab) || tabs.find(t => t.items.some(i => !i.off && i.kind !== 'do')) || tabs[0]; T.tab = tab.id; now = { tabs, tab, items: tab.items, row: tab.id, on: T.item ? T.item.id : '' }; key = JSON.stringify([tab.id, now.on, tabs.map(t => t.id), tab.items, tab.items.map(shelfCost)]); }
  shelfNow = now; if (key === shelfKey) return; shelfKey = key; const old = el.querySelector('.shelfrow'); if (old) shelfAt[old.dataset.row] = [old.scrollLeft, old.scrollTop];
  if (card) {
    const act = now.acts.map(([l, , o = {}], i) => [l, o, i]), main = act.filter(q => !q[1].danger); shelfMost = [now.row, Math.max(main.length, shelfMost[0] === now.row ? shelfMost[1] : 0)];
    el.innerHTML = `<div class="shelftop"><div class="name"><b>${esc(card.n)}</b>${card.max > 1 ? `<span class="pips" aria-label="Level ${card.lv} of ${card.max}">${Array.from({ length: card.max }, (_, i) => `<i class="${i < card.lv ? 'on' : ''}"></i>`).join('')}</span>` : ''}</div>${act.filter(q => q[1].danger).map(([l, , i]) => `<button data-a="${i}" class="danger">${esc(l)}</button>`).join('')}<button data-x="1" aria-label="Close">✕</button><button data-done="1" class="done">Done</button></div><p>${esc(card.text || '')}</p>${['hall', 'wall', 'tree', 'tidy'].includes(T.sel.t) ? '' : '<small class="hint">Drag it to move it.</small>'}<div class="shelfrow acts" data-row="${esc(now.row)}" style="height:${Math.min(2.2, Math.ceil(shelfMost[1] / 2)) * 58}px">${main.map(([l, o, i]) => `<button data-a="${i}" class="${o.off ? 'off' : ''}">${o.ic ? `<img src="${icon(o.ic)}" alt="">` : ''}<span><b>${esc(l)}</b>${o.sub ? `<small>${esc(o.sub)}</small>` : ''}</span></button>`).join('')}</div>`;
  } else {
    const pick = now.items.find(o => o.id === now.on);
    el.innerHTML = `<div class="shelftop">${now.tabs.map(t => `<button data-tab="${t.id}" class="${t === now.tab ? 'pick' : ''}">${t.n}</button>`).join('')}<button data-done="1" class="done">Done</button></div><p>${pick ? esc(pick.sub) : '<span>Drag one onto the map, or tap it, then the map.</span>'}</p><div class="shelfrow" data-row="${now.row}">${now.items.map((o, i) => `<button data-i="${i}" class="${o.off ? 'off' : ''}${o.st > 1 ? ' wide' : ''}${o.id === now.on ? ' pick' : ''}"><img class="thumb" src="${shelfPic(o)}" alt=""><b>${esc(o.n)}</b><small>${o.st > 1 ? esc(o.why) : shelfCost(o)}</small></button>`).join('')}</div>`;
  }
  const row = el.querySelector('.shelfrow'); [row.scrollLeft, row.scrollTop] = shelfAt[now.row] || [0, 0];
}
function shelfTap(h) {
  const d = h.b.dataset, risky = h.act && (h.act[2] || {}).danger; if (risky && h.at - shelfHit < 600) return; if (h.act && !risky) shelfHit = performance.now(); wake(); sfx('blip'); G.toast = null;
  if (d.done) closeTop(); else if (d.x) G.top.sel = null; else if (d.tab) { G.top.tab = d.tab; G.top.item = null; } else if (h.act) h.act[1](); else if (h.item) topPick(h.item); drawShelf();
}
function shelfWire(el) {
  el.addEventListener('pointerdown', e => { e.stopPropagation(); e.preventDefault(); if (shelfHold) return; const b = e.target.closest('button'); if (b) shelfHold = { b, id: e.pointerId, x: e.clientX, y: e.clientY, at: performance.now(), item: b.dataset.i && shelfNow.items[b.dataset.i], act: b.dataset.a && shelfNow.acts[b.dataset.a] }; });
  el.addEventListener('pointermove', e => { const h = shelfHold; if (h && h.up) return; e.stopPropagation(); if (!h || h.id !== e.pointerId || !h.item) return; const dx = e.clientX - h.x, dy = e.clientY - h.y; if (dy < -12 && -dy > Math.abs(dx)) { h.up = 1; try { h.b.releasePointerCapture(e.pointerId); } catch (q) {} wake(); sfx('blip'); topLift(h.item, e); } });
  const end = e => { const h = shelfHold; if (!h || h.id !== e.pointerId) return; shelfHold = null; if (e.type === 'pointerup' && !h.up && G.top && hyp(e.clientX - h.x, e.clientY - h.y) < 12) shelfTap(h); };
  for (const t of ['pointerup', 'pointercancel']) addEventListener(t, end, true);
}
