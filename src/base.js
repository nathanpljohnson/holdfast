const ROOM = {
  solar: { n: 'Solar panel', c: { iron: 12 }, d: 'Makes power for 3 rooms, but only in sunlight. Doesn\'t need air.' },
  bat: { n: 'Battery', c: { iron: 10, oil: 6 }, d: 'Runs 4 rooms through the night. Doesn\'t need air.' },
  air: { n: 'Air maker', c: { iron: 14, silver: 6 }, d: 'Makes air for 5 rooms.' },
  green: { n: 'Greenhouse', c: { iron: 8, stone: 10 }, d: 'Food every season. More if it touches an air maker.' },
  mine: { n: 'Mine', c: { iron: 16 }, d: 'Iron and silver every season. Has to sit on ore.' },
  labm: { n: 'Lab', c: { iron: 12, silver: 14 }, d: 'Learning every season. More if it touches a telescope.' },
  scope: { n: 'Telescope', c: { silver: 16 }, d: 'Shows you where the next rock will hit.' },
  gunm: { n: 'Rock gun', c: { iron: 18, oil: 8 }, d: 'Shoots down rocks headed for itself or any square around it.' }
}, BW = 6, HATCH = 2, OREM = [7, 10, 16, 23, 25, 34], SHADE = [9, 14, 19, 28, 31], NOAIR = ['solar', 'bat'], hasBase = () => !!(S.R && moonOn() && prov('rim') && prov('rim').o === 'us');
Object.assign(ICON, {
  solar: ['...........', '.wwwwwwwww.', '.wbBbbBbbw.', '.wBbbBbbBw.', '.wwwwwwwww.', '.wbBbbBbbw.', '.wBbbBbbBw.', '.wwwwwwwww.', '.....M.....', '....MMM....', '...........'],
  bat: ['...........', '....www....', '..MMMMMMM..', '..MgggggM..', '..MgggggM..', '..MMMMMMM..', '..MgggggM..', '..MgggggM..', '..MMMMMMM..', '..MMMMMMM..', '...........'],
  air: ['...........', '...wwwww...', '..wtttttw..', '.wtwwwwwtw.', '.wtwtttwtw.', '.wtwtwtwtw.', '.wtwtttwtw.', '.wtwwwwwtw.', '..wtttttw..', '...wwwww...', '...........'],
  green: ['...........', '...wwwww...', '..w..l..w..', '.w..lgl..w.', '.w.lglgl.w.', '.w..lgl..w.', '.w.l.G.l.w.', '.w..lGl..w.', '.wnnnnnnnw.', '.wNNNNNNNw.', '...........'],
  mine: ['...........', '...MMMMM...', '..M.....M..', '.M...w...M.', '....www....', '.....n.....', '.....n.....', '..Y..n..Y..', '.YyY.n.YyY.', 'YyyyY.YyyyY', '...........'],
  labm: ['...........', '....www....', '.....w.....', '.....w.....', '....w.w....', '...w...w...', '...wpppw...', '..wpppppw..', '.wpppppppw.', '.wwwwwwwww.', '...........'],
  scope: ['........ww.', '......wwtw.', '....wwmmw..', '..wwmmww...', '.wmmww.....', '.www.M.....', '....MMM....', '...M.M.M...', '..M..M..M..', '.M...M...M.', '...........'],
  gunm: ['....o......', '....w...o..', '....w..w...', '....w.w....', '...MwMw....', '..MMMMMM...', '.MMMrrMMM..', '.MMMrrMMM..', '.MMMMMMMM..', 'MMMMMMMMMM.', '...........'],
  hatch: ['...........', '..MMMMMMM..', '.MwwwwwwwM.', '.MwBBBBBwM.', '.MwBtttBwM.', '.MwBtwtBwM.', '.MwBtttBwM.', '.MwBBBBBwM.', '.MwwwwwwwM.', '..MMMMMMM..', '...........']
});
const baseRows = () => clamp(2 + MK.filter(r => prov(r) && prov(r).o === 'us').length, 3, 6), nearCells = i => { const x = i % BW, y = i / BW | 0, o = []; if (x > 0) o.push(i - 1); if (x < BW - 1) o.push(i + 1); if (y > 0) o.push(i - BW); if (y < baseRows() - 1) o.push(i + BW); return o; }, around8 = (i, j) => Math.abs(i % BW - j % BW) < 2 && Math.abs((i / BW | 0) - (j / BW | 0)) < 2;
function baseFix() { if (!S.R.base) { S.R.base = { c: {}, h: {}, w: [] }; rocksNext(); } return S.R.base; }
function baseState(dark = nightAt('rim')) {
  const b = baseFix(), c = b.c, seen2 = [HATCH], st = {}, why = {}; for (let q = 0; q < seen2.length; q++) for (const j of nearCells(seen2[q])) if (c[j] && !b.h[j] && !seen2.includes(j)) seen2.push(j); const L = seen2.slice(1), of = k => L.filter(i => c[i] === k);
  const sun = of('solar').filter(i => !SHADE.includes(i)).length * 3, power = dark ? Math.min(of('bat').length * (lawOn('lamps') ? 7 : 4), sun) : sun, order = [...of('air'), ...L.filter(i => !NOAIR.includes(c[i]) && c[i] !== 'air')]; let air = lawOn('air') ? 6 : 3, pu = 0, au = 0; for (const i of of('air')) if (pu < power) { pu++; st[i] = 1; air += 5; } else why[i] = 'Not enough power';
  for (const i of order) if (c[i] !== 'air') { if (c[i] === 'mine' && !OREM.includes(i)) why[i] = 'There\'s no ore here'; else if (au >= air) why[i] = 'Not enough air'; else if (pu >= power) why[i] = dark ? 'No power at night. It needs batteries' : 'Not enough power'; else { st[i] = 1; au++; pu++; } }
  for (const i of L) if (c[i] === 'solar') { if (SHADE.includes(i)) why[i] = 'The sun never gets into this crater'; else st[i] = 1; } else if (c[i] === 'bat') st[i] = 1; for (const k in c) if (b.h[k]) why[k] = 'A rock went through it'; else if (!L.includes(+k)) why[k] = 'It isn\'t joined to the hatch'; const make = {}, add2 = (k, n) => { make[k] = (make[k] || 0) + n; }, by = (i, k) => nearCells(i).some(j => c[j] === k && st[j]);
  for (const i of L) if (st[i]) { if (c[i] === 'green') add2('food', by(i, 'air') ? 14 : 8); if (c[i] === 'mine') { add2('iron', lawOn('dig') ? 12 : 6); add2('silver', lawOn('dig') ? 14 : 7); } if (c[i] === 'labm') add2('learn', by(i, 'scope') ? 14 : 8); } return { L, st, why, power, pu, air, au, make, dark };
}
const baseMakes = () => hasBase() && S.R.base ? baseState().make : {};
function rocksNext() { const b = S.R.base, L = Object.keys(b.c).map(Number).filter(i => !b.h[i]); b.w = []; for (let n = (L.length > 11 ? 2 : L.length > 3 ? 1 : 0) + (lawOn('dig') ? 1 : 0) - (lawOn('watch') ? 1 : 0); n > 0 && L.length; n--) b.w.push(L.splice(rnd(L.length) | 0, 1)[0]); }
function baseTurn(rep) { if (!hasBase() || !S.R.base) return; const b = S.R.base, s = baseState(); for (const i of b.w) { if (!b.c[i] || b.h[i]) continue; if (Object.keys(s.st).some(j => b.c[j] === 'gunm' && around8(+j, i))) { rep.push('A rock came down on the moon base, and the gun got it first.'); continue; } b.h[i] = 1; rep.push(`A rock went through the ${ROOM[b.c[i]].n.toLowerCase()} on the moon. It needs a patch.`); } rocksNext(); }
const PATCH = { iron: 6 };
function baseTab(b, u) {
  const q = baseFix(), s = baseState(), R2 = baseRows(), O = u.opts, i = u.sel, H = [], know = s.L.some(j => q.c[j] === 'scope' && s.st[j]); let g = ''; for (let y = R2 - 1; y >= 0; y--) for (let x = 0; x < BW; x++) { const k = y * BW + x, r = k === HATCH ? 'hatch' : q.c[k]; O.push([RG.rim.n, () => k === HATCH ? toast('That\'s the way in. Every room has to join up with it.') : openRealm('base', k)]); g += `<button data-i="${O.length - 1}" aria-label="${r ? r === 'hatch' ? 'Hatch' : ROOM[r].n : 'Empty'}" class="${[k === i ? 'pick' : '', r ? 'room' : '', r && r !== 'hatch' && !s.st[k] ? 'off2' : '', q.h[k] ? 'hole' : '', !r && OREM.includes(k) ? 'ore' : '', SHADE.includes(k) ? 'shade2' : '', know && q.w.includes(k) ? 'warn' : ''].join(' ')}">${r ? `<img src="${icon(r)}" alt="">` : ''}</button>`; }
  const m = Object.entries(s.make).map(([k, n]) => `${n} ${k === 'learn' ? 'learning' : RN[k] || k}`).join(', ') || 'Nothing yet', head = `<div class="mbase">${g}</div>`; H.push(line(s.dark ? 'Power (it\'s night)' : 'Power', `${s.pu} used of ${s.power}`), line('Air', `${s.au} used of ${s.air}`), line('Makes each season', m));
  if (i === null || i === undefined) { H.push('<p>Tap a square. Rooms have to touch each other, all the way back to the hatch. Yellow squares have ore. Dark ones never get sun.</p>', line('Next season', nightAt('rim', S.R.t + 1) ? 'Night' : 'Sunlight')); }
  else if (!q.c[i]) for (const k in ROOM) H.push(b(ROOM[k].n, () => { if (!afford(ROOM[k].c)) return toast(`You need ${cost(ROOM[k].c)}.`); spend(ROOM[k].c); q.c[i] = k; if (!q.w.length) rocksNext(); sfx('build'); openRealm('base', i); save(); }, { ic: k, sub: `${cost(ROOM[k].c)}. ${ROOM[k].d}`, off: !afford(ROOM[k].c) || k === 'mine' && !OREM.includes(i) || k === 'solar' && SHADE.includes(i) }));
  else { const r = ROOM[q.c[i]]; H.push(line(r.n, s.st[i] ? 'Working' : s.why[i] || 'Off'), `<p>${esc(r.d)}</p>`); if (q.h[i]) H.push(b('Patch the hole', () => { if (!afford(PATCH)) return toast(`You need ${cost(PATCH)}.`); spend(PATCH); delete q.h[i]; sfx('build'); openRealm('base', i); save(); }, { sub: cost(PATCH), off: !afford(PATCH) })); H.push(b('Back to the whole base', () => openRealm('base')), b(`Take out the ${r.n.toLowerCase()}`, () => say([`Take it out? You get half back.`], null, [['Leave it', () => openRealm('base', i)], ['Take it out', () => { for (const k in r.c) S[k] += r.c[k] >> 1; delete q.c[i]; delete q.h[i]; openRealm('base'); save(); }]]))); }
  return head + listOf(null, H) + `<div class="opts">${b('Back to the moon', () => openRealm('map', null, { far: 2 }))}</div>`;
}
