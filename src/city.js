const DIST = {
  market: ['Market', { silver: 3 }, 'More with a road.', 'market'], granary: ['Grain yard', { food: 5 }, 'Feeds an army.', 'mill'], forge: ['Forge', { iron: 2 }, 'Every company fights 3% better.', 'smithy'],
  school: ['School', { learn: 2 }, 'You learn faster.', 'library'], quarters: ['Soldiers\' houses', {}, '5 more guards here, and 6 more beds.', 'barracks'], harbor: ['Harbor', { food: 3, silver: 2 }, 'Ships between your harbors are the fastest way to travel.', 'cutter']
}, NOWN = [[() => DIST, { market: 'Trade hall', granary: 'Food towers', forge: 'Robot shop', school: 'University', quarters: 'Soldiers\' towers', harbor: 'Cargo port' }], [() => SITE, { smithy: 'Machine shop', inn: 'Bar', healer: 'Hospital', mason: 'Builders\' yard' }]], nowNames = () => { for (const [T, N] of NOWN) for (const k in N) { const o = T()[k], a = o[0]; Object.defineProperty(o, 0, { get: () => starsOn() ? N[k] : a, enumerable: true }); } }, DK = Object.keys(DIST), CITY = ['', 'Village', 'Town', 'Large town', 'City'], ORD = { grow: ['Grow', 'More people, more food.', ['town', 'granary', 'school']], earn: ['Earn', 'Markets, harbors and better work.', ['harbor', 'market', 'work', 'town']], arm: ['Arm', 'Walls, forges and guards.', ['fort', 'quarters', 'forge', 'town']] };
const dl = (r, k) => prov(r).d && prov(r).d[k] || 0, distN = r => DK.filter(k => dl(r, k)).length, spotsIn = r => prov(r).town + (RG[r].t === 'city' ? 3 : 1), allD = k => S.R ? LANDS.reduce((n, r) => n + (prov(r).o === 'us' ? dl(r, k) : 0), 0) : 0, distAll = () => DK.reduce((n, k) => n + allD(k), 0);
const distCost = (r, k) => { const n = (dl(r, k) + 1) * (1 + .06 * distAll()); return { wood: Math.round(16 * n), stone: Math.round(14 * n), ...(dl(r, k) ? { silver: Math.round(5 * n) } : {}) }; }, canD = (r, k) => (k !== 'harbor' || RG[r].t === 'coast') && dl(r, k) < 3 && (dl(r, k) || distN(r) < spotsIn(r));
function recity(r, f) { const h = G.out === r; if (h) save(); if (prov(r).at) cityPin(r); if (h) { for (const [, , , [x, z]] of cityPlan(r)) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ST[at(x + i, z + j)] = 0; } f(); if (prov(r).at) cityPin(r); if (h) { cityTiles(r); replan(); for (const u of [G.p, ...G.u]) if (!free(u.x, u.z, u.team)) [u.x, u.z] = near([u.x, u.z]); } }
function addD(r, k) { const L = prov(r); recity(r, () => { L.d = L.d || {}; L.d[k] = dl(r, k) + 1; }); }
const cityMakes = (r, o) => { for (const k of DK) { const n = dl(r, k); if (n) for (const q in DIST[k][1]) o[q] = (o[q] || 0) + DIST[k][1][q] * n + (k === 'market' && roadAt(r) ? n : 0); } return o; }, forgeUp = () => 1 + Math.min(.18, .03 * allD('forge'));
const PLOTS = [33, 38, 43, 48, 53, 58].flatMap(z => [[14, z], [22, z]]).concat([33, 38, 43, 48, 53, 58].flatMap(z => [[9, z], [27, z]])), inPlot = ([x, z], f) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if (f(x + i, z + j)) return true; return false; };
const plotsAt = r => { const b = new Set(((S.outs[r] || {}).b || []).map(q => q[0])); return PLOTS.filter(p => !inPlot(p, (x, z) => terra(r, x, z) || b.has(at(x, z)))); };
const apart = ([x, z], [X, Z]) => Math.abs(x - X) > 4 || Math.abs(z - Z) > 3, outWalls = r => new Set(((S.outs[r] || {}).b || []).map(q => q[0]));
function cityBad(r, X, Z, b) {
  if (!(X > 1 && X < TW - 5 && Z < 59)) return 'That\'s too close to the edge.'; if (!(Z > 17)) return 'That\'s too close to the hall.'; if (X > 14 && X < 22) return 'Keep the road clear.'; if (X < 27 && X > 20 && Z < 20) return 'Leave room around the map table.'; let bad = '';
  inPlot([X, Z], (x, z) => { const t = terra(r, x, z); return bad = t === 2 ? 'That\'s water.' : t === 5 ? 'There\'s rock in the way.' : t ? 'The old wall is in the way.' : b.has(at(x, z)) ? 'You built something there. Take it down first.' : ''; }); return bad;
}
function cityPlan(r) {
  const P = plotsAt(r), L = prov(r), A = L.at || {}, b = L.at && outWalls(r), Q = [...Object.keys(L.d || {}).filter(k => dl(r, k)).map(k => ['bld:' + DIST[k][3], dl(r, k), k, null, k]), ...Array.from({ length: [0, 1, 4, 9, 20][L.town] || 1 }, (_, i) => ['bld:house', clamp(L.town - (i / 5 | 0) + (i % 3 === 0 ? 0 : -1), 1, 4), 'house', null, 'house' + i])].filter(q => A[q[4]] !== 0 || DIST[q[4]]), fits = p => Q.every(q => !q[3] || apart(q[3], p)), put = (q, p, v = cityVariant(...p)) => { q[3] = [p[0], p[1]]; q[5] = v; };
  if (L.at) for (const q of Q) { const a = A[q[4]]; if (a && !cityBad(r, a[0], a[1], b) && fits(a)) put(q, a, a[2]); }
  for (const q of Q) if (!q[3]) {
    let p = P.find(fits); if (!p && L.at && DIST[q[4]]) { for (let z = 33; z < 59 && !p; z++) for (let x = 2; x < 35 && !p; x++) if (fits([x, z]) && !cityBad(r, x, z, b)) p = [x, z]; if (!p) { p = P.find(p => Q.every(o => !o[3] || !DIST[o[4]] || apart(o[3], p))); if (p) for (const o of Q) if (o[3] && !apart(o[3], p)) o[3] = null; } }
    if (p) put(q, p);
  }
  return Q.filter(q => q[3]);
}
function cityPin(r) { const L = prov(r), A = {}; for (const [, , , p, k, v] of cityPlan(r)) A[k] = [...p, v]; for (let i = 0; i < ([0, 1, 4, 9, 20][L.town] || 1); i++) A['house' + i] = A['house' + i] || 0; L.at = A; }
const cityRect = (r, key) => { const q = cityPlan(r).find(q => q[4] === key); return q ? q[3] : null; }, cityAt = (r, x, z) => { const q = cityPlan(r).find(({ 3: [X, Z] }) => x >= X * 16 && x < X * 16 + 64 && z >= Z * 16 && z < Z * 16 + 48); return q ? q[4] : null; };
function cityWays(r, L) {
  const keep = [ST, TREES, B], out = at(20, 65), hall = []; ST = new Uint8Array(TW * TH); TREES = new Map(); if (G.out !== r) B = new Map(((S.outs[r] || {}).b || []).map(([i, k, hp]) => [i, { k, hp }]));
  for (let z = 0; z < 66; z++) for (let x = 0; x < TW; x++) ST[at(x, z)] = terra(r, x, z); for (let z = 13; z < 17; z++) for (let x = 17; x < 23; x++) { ST[at(x, z)] = 1; hall.push(at(x, z)); } ST[tileAt(...OTABLE)] = 1; for (const p of L) inPlot(p, (x, z) => { ST[at(x, z)] = 1; });
  const f = flow(hall, 0), e = f[out] < 1e8 ? f : flow([out], 0); [ST, TREES, B] = keep; return [f[out] < 1e8, f[at(25, 19)] < 1e8, ...L.map(([x, z]) => f[at(x + 2, z + 3)] < 1e8 || e[at(x + 2, z + 3)] < 1e8)];
}
function cityOK(r, key, X, Z) {
  const P = cityPlan(r), me = P.find(q => q[4] === key), L = P.filter(q => q !== me); if (!me && !DIST[key]) return 'That building isn\'t here.';
  const bad = cityBad(r, X, Z, G.out === r ? new Set(B.keys()) : outWalls(r)); if (bad) return bad; const hit = L.find(q => !apart(q[3], [X, Z])); if (hit) return Math.abs(hit[3][0] - X) < 4 && Math.abs(hit[3][1] - Z) < 3 ? 'Another building is in the way.' : 'Leave room to walk between buildings.';
  const spots = L.map(q => q[3]), a = cityWays(r, me ? [...spots, me[3]] : spots), b = cityWays(r, [...spots, [X, Z]]), n = spots.length + 2; return !b[n] ? 'Nobody could walk to the door there.' : a.some((v, i) => i < n && v && !b[i]) ? 'That would block somebody\'s way.' : '';
}
function cityPut(r, key, X, Z) {
  if (cityOK(r, key, X, Z)) return 0; const L = prov(r), h = G.out === r, was = cityRect(r, key), T = h && [...TREES.keys()], f0 = h && flow(hallTiles(), 0), who = h && [G.p, ...G.u].filter(u => f0[tileAt(u.x, u.z)] < 1e8);
  recity(r, () => { cityPin(r); if (!was) { L.d = L.d || {}; L.d[key] = 1; } L.at[key] = [X, Z, was ? L.at[key][2] : cityVariant(X, Z)]; }); if (!h) { save(); return 1; }
  const c = new Set(cuts()); for (const i of T) if (!TREES.has(i)) c.add(i); if (was) for (let j = -1; j < 4; j++) for (let i = -1; i < 5; i++) c.add(at(was[0] + i, was[1] + j)); S.cut[r] = [...c]; G.undo = [];
  const old = G.work; G.work = []; outFolk(); G.work.forEach((w, i) => { if (old[i]) [w.x, w.z, w.yaw] = [old[i].x, old[i].z, old[i].yaw]; }); aside(); if (G.horse) [G.horse.x, G.horse.z] = near([G.horse.x, G.horse.z]); const f = flow(hallTiles(), 0); for (const u of who) if (f[tileAt(u.x, u.z)] >= 1e8) [u.x, u.z] = near(rally());
  bits(X * 16 + 32, 10, Z * 16 + 24, 30, ['#d9b27c', '#c9b184', '#f1e6cf'], 3); G.shake = 3; sfx(was ? 'axe' : 'level'); save(); return 1;
}
function cityTiles(r) { if (!cityOn(r)) return; for (const [, , , [x, z]] of cityPlan(r)) for (let i = -1; i < 5; i++) for (let j = -1; j < 4; j++) { TREES.delete(at(clamp(x + i, 0, TW - 1), z + j)); if (i >= 0 && i < 4 && j >= 0 && j < 3) ST[at(x + i, z + j)] = 1; } }
const cityFolk = r => { if (!cityOn(r)) return; cityPlan(r).slice(0, 2 + prov(r).town * 4).forEach(([, , , [x, z]], i) => { const a = [x < 20 ? 296 + i % 3 * 5 : 344 - i % 3 * 5, z * 16 + 58 + i % 2 * 8]; G.work.push({ v: 1, look: 'work' + i % 3, x: a[0], z: a[1], yaw: 0, walk: 0, go: 0, st: 0, n: i * 37, spot: null, at: a }); }); for (const w of G.work) if (w.v && !free(...w.at, 0)) w.at = near(w.at); if (prov(r).at) aside(); };
const SPARE3 = () => ({ food: 24 + 2 * eaten(), wood: 45, stone: 40, silver: 14 });
const potOK = c => Object.keys(c).every(q => (S[q] || 0) >= c[q] && (((S.R.pot || {})[q]) || 0) >= c[q]);
function potPay(c, paid) { const R = S.R; if (!paid) spend(c); R.out = R.out || {}; for (const q in c) { R.pot[q] -= c[q]; R.out[q] = (R.out[q] || 0) + c[q]; } }
function potFill(had) { const p = S.R.pot = S.R.pot || {}; for (const q of RES) p[q] = Math.min(250, (p[q] || 0) + Math.max(0, (S[q] || 0) - (had[q] || 0)) / 2); }
function potNote(rep) { const o = S.R.out; if (!o) return; delete S.R.out; rep.push(`Your governors spent ${cost(o)} on building.`); }
function doWork(r, k, keep) { const L = prov(r), c = k === 'road' ? !L.road && ROADC : k === 'town' ? L.town < 4 && townCost(r) : k === 'work' ? L.work < 3 && workCost(r) : k === 'fort' ? L.fort < 3 && fortCost(r) : canD(r, k) && distCost(r, k); if (!c || !Object.keys(c).every(q => (S[q] || 0) >= c[q] + (keep && keep[q] || 0)) || keep && !potOK(c)) return ''; keep ? potPay(c) : spend(c); if (k === 'town') growCity(r); else if (k === 'road') L.road = 1; else if (k === 'work' || k === 'fort') L[k]++; else addD(r, k); return k === 'road' ? 'a paved road' : k === 'town' ? 'more houses' : k === 'work' ? 'better work' : k === 'fort' ? 'better walls' : DIST[k][0].toLowerCase(); }
function govern(rep) {
  if (seatOf('steward') && S.R.auto.gov) for (const r of mine()) if (r !== 'home' && !prov(r).gov) { const m = idle().filter(q => (q.b || 0) >= 0).sort((a, b) => level(b) - level(a))[idle().length > 1 ? 0 : 99]; if (!m) break; prov(r).gov = m.n; prov(r).ord = prov(r).ord || S.R.auto.ord || 'grow'; m.at = r; if (!G.land) G.u = G.u.filter(u => u.m !== m); rep.push(`${S.R.c.steward} sent ${m.n} to run ${RG[r].n}.`); }
  const did2 = [], short = income().food < eaten() * 1.3; for (const r of mine()) { const L = prov(r); if (!L.gov || !L.ord) continue; const L2 = [...new Set([...ORD[L.ord][2], ...(L.town >= 2 ? ['road'] : []), ...(L.town >= 3 ? ['fort'] : [])])].sort((a, b) => lvOf(r, a) - lvOf(r, b)); if (short) L2.unshift('granary'); let n9 = 0; for (const k of L2) { const t = doWork(r, k, SPARE3()); if (t) { did2.push([L.gov, r, t]); if (++n9 > (L.all ? 1 : 0)) break; } } }
  if (did2.length > 2) rep.push(`Your governors built ${did2.length} things: ${did2.slice(0, 3).map(d => `${d[2]} at ${RG[d[1]].n}`).join(', ')}${did2.length > 3 ? ' and more' : ''}.`); else for (const [n, r, t] of did2) rep.push(`${n} built ${t} at ${RG[r].n}.`);
}
const lvOf = (r, k) => k === 'road' ? Number(!!prov(r).road) : ['town', 'work', 'fort'].includes(k) ? prov(r)[k] - (k === 'town' ? 0 : 1) : dl(r, k);
function govAll(b, r, L) { if (!L.gov || !L.ord) { const m = L.gov || (idle().filter(q => (q.b || 0) >= 0).sort((a, z) => level(z) - level(a))[0] || {}).n; if (m) return [b('Let a governor do it all', () => { if (!L.gov) { const g = S.men.find(q => q.n === m); L.gov = m; g.at = r; if (!G.land) G.u = G.u.filter(z => z.m !== g); } L.ord = 'grow'; L.all = 1; toast(`${m} is in charge of ${RG[r].n} now. You'll hear about everything they build.`, 200); sfx('item'); save(); openRealm('map', r); }, { sub: `${m} picks what to build, and builds it. You pay when you can afford it.` })]; } return []; }
function cityRows(b, r, mk, u) {
  const L = prov(r), H = [line(CITY[L.town], DK.filter(k => dl(r, k)).map(k => DIST[k][0] + (dl(r, k) > 1 ? ' ' + dl(r, k) : '')).join(', ') || 'Nothing built yet')], can = c => !afford(c), orders = () => { if (u.pick !== 'ord') return H.push(b(L.ord ? 'Change the orders' : `Give ${L.gov} orders`, () => again({ pick: 'ord' }), { sub: 'They build things by themselves.' })); for (const k in ORD) if (k !== L.ord) H.push(b(`Tell ${L.gov} to: ${ORD[k][0].toLowerCase()}`, () => { L.ord = k; again({ pick: null }); }, { sub: `${ORD[k][1]} They'll build it themselves.` })); };
  if (L.gov && L.ord) { H.push(line(`${L.gov}'s orders`, ORD[L.ord][0])); orders(); if (u.pick === 'ord') H.push(b('I\'ll build it myself', () => { L.ord = null; again({ pick: null }); })); return H; }
  if (u.pick !== 'city') { H.push(b('Build in the town', () => again({ pick: 'city' }), { sub: `${Math.max(0, spotsIn(r) - distN(r))} empty spot${spotsIn(r) - distN(r) === 1 ? '' : 's'}.` })); if (L.gov) orders(); return H; }
  for (const k of DK) if (canD(r, k)) { const c = distCost(r, k), n = dl(r, k), g = Object.entries(DIST[k][1]).map(([q, v]) => `${v} ${RN[q] || q}`).join(', '); H.push(b(n ? `Bigger ${DIST[k][0].toLowerCase()} (${n + 1})` : `Build: ${DIST[k][0].toLowerCase()}`, mk(() => addD(r, k), c, n ? 'It\'s bigger now.' : 'It\'s open.'), { sub: `${cost(c)}. ${g ? g + ' a season. ' : ''}${DIST[k][2]}`, off: can(c) })); }
  if (distN(r) >= spotsIn(r)) H.push(`<p>${L.town < 4 ? 'No room for anything new. Grow the town to make space.' : 'The city is full. You can still make buildings bigger.'}</p>`); return H;
}
const bigPlace = () => mine().filter(r => r !== 'home').sort((a, b) => distN(b) + prov(b).town - distN(a) - prov(a).town)[0], bossOf = r => prov(r).gov || 'Wren';
DECK.push(
  { id: 'fire', gap: 14, when: () => mine().some(r => distN(r) > 1), run: () => { const r = bigPlace(), k = DK.filter(q => dl(r, q)).sort((a, b) => dl(r, b) - dl(r, a))[0], N = DIST[k][0].toLowerCase(); menu3([`A baker in ${RG[r].n} fell asleep. By the time the bell rang, half the street was on fire.`, `${bossOf(r)}|We can save the ${N}, or we can save the houses. There aren't enough buckets for both.`], [['Save the houses', ends(`The ${N} burns until morning. The baker brings everyone bread for a year and never sits down again.`, () => { recity(r, () => prov(r).d[k]--); prov(r).calm = Math.min(100, prov(r).calm + 25); mind('mercy', 1); })], [`Save the ${N}`, ends(`It's still standing at sunrise, with nobody left to use it. Forty people move in with their cousins.`, () => { prov(r).calm = Math.max(20, prov(r).calm - 25); S.folk = Math.max(0, S.folk - 4); })], ['Pay the next town for more buckets (12 silver)', ends(S.silver >= 12 ? 'Two hundred strangers turn up with pots, hats and one bathtub. You save nearly everything.' : 'You don\'t have 12 silver. They come anyway, and you owe them one.', () => { S.silver = Math.max(0, S.silver - 12); prov(r).calm = Math.min(100, prov(r).calm + 8); })]]); } },
  { id: 'street', gap: 20, when: () => mine().some(r => prov(r).gov && prov(r).town > 1), run: () => { const r = mine().filter(q => prov(q).gov && prov(q).town > 1)[0], n = prov(r).gov, m = S.men.find(q => q.n === n); if (!m) return; menu3([`There's a new sign in ${RG[r].n}. It says "${n} Street". It's the only street.`, `${n}|People kept getting lost.`], [['It\'s a good street', ends(`${n} puts up a second sign, at the other end, in case.`, () => like(m, 2))], ['Name it after somebody who died here', ends(`It takes ${n} a week to choose, and nobody argues with the choice.`, () => { mind('honor', 1); prov(r).calm = Math.min(100, prov(r).calm + 15); })], ['Take it down', ends('Down it comes. Everyone goes on calling it that.', () => like(m, -1, 'You took down my sign.'))]]); } },
  { id: 'well', gap: 16, when: () => mine().filter(r => r !== 'home').length > 2, run: () => { const [a, b2] = mine().filter(r => r !== 'home').sort((x, y) => prov(x).calm - prov(y).calm); menu3([`${RG[a].n} and ${RG[b2].n} have been sharing a well for a hundred years. This week somebody put a fence around it.`, 'Both sides say it was the other side. There are two fences now.'], [[`It belongs to ${RG[a].n}`, ends('One town cheers. You can hear the other one not cheering from here.', () => { prov(a).calm = Math.min(100, prov(a).calm + 20); prov(b2).calm = Math.max(16, prov(b2).calm - 15); })], ['Dig a second well (10 stone)', ends(S.stone >= 10 ? 'It takes a month. Everybody agrees the old one tastes better.' : 'You haven\'t got the stone, so they dig it with what they have, and argue the entire time.', () => { S.stone = Math.max(0, S.stone - 10); for (const r of [a, b2]) prov(r).calm = Math.min(100, prov(r).calm + 10); })], ['Pull both fences down myself', ends('You\'re there until dark with a hammer. By the end, a few of them are helping.', () => { mind('honor', 1); for (const r of [a, b2]) prov(r).calm = Math.min(100, prov(r).calm + 6); })]]); } }
);

const CITY_SHAPES = {
  hall: [56, 22, 36, '#bea278', '#56475a'], house: [30, 21, 23, '#bb8a62', '#813e37'], market: [54, 13, 36, '#ba945e', '#963d4a'], forge: [42, 16, 29, '#79727b', '#504758'], school: [44, 25, 31, '#c0aa91', '#46647e'],
  harbor: [50, 16, 28, '#8b6c57', '#426964'], granary: [37, 23, 30, '#bd9657', '#92643c'], quarters: [50, 20, 28, '#998b73', '#4d6082']
};
function cityHall(n, e) {
  const [w, base, d, wall0, roof0] = CITY_SHAPES.hall, wall = e > 3 ? '#cfd9de' : wall0, roof = e > 3 ? '#58b4ca' : roof0, h = base + (n - 1) * 8 + e * 3, v = vox(60, h + 26, 44), x = 30 - (w >> 1), z = 22 - (d >> 1);
  const rim = e === 4 ? '#e4eaec' : e === 3 ? '#adad9e' : e === 2 ? '#8d6658' : e === 1 ? '#bea98d' : '#695444';
  box(v, x, 0, z, w, h, d, (i,j) => hx(j < 3 || j % 9 === 0 ? rim : wall));
  for (let f = 7; f < h - 2; f += 10) for (let i = 6; i < w - 3; i += 10) box(v, x + i, f, z + d - 1, 4, 4, 2, '#30424f');
  box(v, 27, 0, z + d - 1, 6, 9, 2, '#483631');
  for (const a of [x,x + w - 10]) {
    box(v, a, h, z, 10, 8 + e * 2, d, rim);
    for (let i = 2; i < d; i += 6) box(v, a, h + 8 + e * 2, z + i, 10, 3, 3, roof);
  }
  box(v, 18, h, 10, 24, 10, 24, wall);
  box(v, 16, h + 10, 8, 28, 4, 28, e > 1 ? '#495963' : roof);
  if (e > 3) { for (let y = 0; y < 11; y++) { const q = Math.sqrt(121 - y * y) | 0; box(v, 30 - q, h + 13 + y, 22 - q, q * 2, 1, q * 2, y % 4 === 3 ? '#8fa3b0' : '#a8e4f2'); } box(v, x, 4, z + d, w, 1, 1, '#63e6ff*'); box(v, x, h - 4, z + d, w, 1, 1, '#63e6ff*'); }
  box(v, 24, 0, z + d, 12, 11, 2, '#493628');
  return verts(v, { at: [30,0,22] });
}
const ERA_LOOK = [
  { wall: ['#d9c39a', '#cdb083', '#dccaa6'], trim: '#5c4230', roof: ['#b98f43', '#94503a', '#a67c3c'], glass: '#4a3a2c' },
  { wall: ['#b9b0a0', '#cbbd9f', '#a9a498'], trim: '#7c7568', roof: ['#4a6480', '#5b5478', '#3f6c70'], glass: '#e9c46f' },
  { wall: ['#93473a', '#a6573f', '#7d4038'], trim: '#d2b48c', roof: ['#3d3a40', '#4a4348', '#37383f'], glass: '#f2c469' },
  { wall: ['#d8d9cf', '#c3cfd2', '#e2d5bd'], trim: '#7f949c', roof: ['#5f8f86', '#8b969b', '#6a9a62'], glass: '#5fa0b8' },
  { wall: ['#eef1f0', '#dfe7ea', '#d5dfe6'], trim: '#8fa3b0', roof: ['#6fc3d6', '#dfe6ea', '#7fbf9a'], glass: '#63d6f2*' }
];
const cityFloors = (n, e) => [[1, 1, 2, 2], [2, 2, 3, 3], [2, 3, 4, 4], [3, 4, 5, 6], [3, 5, 6, 8]][e][clamp(n, 1, 4) - 1];
function citySilhouette(k, n, e = era(), t = 0) {
  const key = `city:${k}:${n}:${e}:${t}`; if (MAKE[key]) return key;
  MAKE[key] = () => {
    if (k === 'hall') return cityHall(n, e);
    const L = ERA_LOOK[e], [w0, , d0, , accent] = CITY_SHAPES[k], home = k === 'house', w = home ? [34, 42, 50][t] : w0, d = home ? [30, 34, 28][t] : Math.min(36, d0 + 4), h = 4 + cityFloors(n, e) * 10, v = vox(64, h + 46, 48), x = 32 - (w >> 1), z = 22 - (d >> 1);
    const wall = L.wall[t], roof = home ? L.roof[t] : accent, trim = L.trim;
    const block = (bx, by, bz, bw, bh, bd) => {
      box(v, bx, by, bz, bw, bh, bd, (i, j, q) => { const a = i - bx, y = j - by; return hx(e === 0 ? (a < 2 || a > bw - 3 || y % 10 > 7 || (a + y) % 18 === 0 ? trim : wall) : e === 1 ? (by + y < 5 || a < 2 || a > bw - 3 ? trim : wall) : e === 2 ? (y % 10 === 9 ? trim : (a + (y >> 1) % 2 * 3) % 7 === 0 || y % 4 === 3 ? shade(hx(wall), .86) : wall) : y % 10 > 7 ? trim : wall); });
      for (let y = 4; y + 5 < bh; y += 10) {
        if (e > 2) { box(v, bx + 3, by + y, bz + bd - 1, bw - 6, 4, 1, (i) => hx((i - bx) % 9 === 2 ? trim : (i * 7 + y) % 5 === 0 ? '#f6dfa0*' : L.glass)); box(v, bx + bw - 1, by + y, bz + 3, 1, 4, bd - 6, L.glass); box(v, bx, by + y, bz + 3, 1, 4, bd - 6, L.glass); continue; }
        for (let a = 5; a < bw - 6; a += 9) { const lit = e > 0 && (a * 3 + y + t) % 4 === 0; box(v, bx + a, by + y, bz + bd - 1, 5, 5, 1, lit ? '#ffcf73*' : e === 2 ? '#45525c' : e === 1 ? '#3b4a58' : L.glass); if (e) box(v, bx + a - 1, by + y - 1, bz + bd - 1, 7, 1, 2, trim); }
        for (let q = 5; q < bd - 6; q += 10) { box(v, bx + bw - 1, by + y, bz + q, 1, 5, 4, '#3b4650'); box(v, bx, by + y, bz + q, 1, 5, 4, '#3b4650'); }
      }
    };
    block(x, 0, z, w, h, d); box(v, 29, 0, z + d - 1, 7, 9, 2, '#483631'); let top = h;
    if (e < 2) {
      const step = e ? 1 : 2, R = Math.ceil((d + 4) / 2 / step);
      for (let i = 0; i < R; i++) box(v, x - 2, h + i, z - 2 + i * step, w + 4, 1, d + 4 - i * 2 * step, (a, y) => hx(e ? (a + y * 3) % 6 === 0 || y % 3 === 0 ? shade(hx(roof), .82) : roof : (a * 5 + y * 3) % 7 < 2 ? shade(hx(roof), .84) : roof));
      top = h + R;
      if (e) { for (const c of t === 1 ? [x + 5, x + w - 10] : [x + w - 10]) { box(v, c, h, z + 6, 5, R + 6, 5, '#8d7868'); box(v, c - 1, h + R + 5, z + 5, 7, 2, 7, trim); } if (w > 38) { box(v, 27, h, z + d - 9, 10, 8, 9, wall); box(v, 29, h + 2, z + d - 1, 6, 5, 1, '#ffcf73*'); for (let i = 0; i < 4; i++) box(v, 26 + i, h + 8 + i, z + d - 10, 12 - i * 2, 1, 11, roof); } }
      else if (t === 1) box(v, x + 6, h, z + 7, 5, R + 4, 5, '#7c6f66');
    } else if (e === 2) {
      box(v, x - 1, h, z - 1, w + 2, 3, d + 2, trim); box(v, x + 2, h + 1, z + 2, w - 4, 2, d - 4, roof);
      if (home && t === 2) for (let q = 0; q < 3; q++) for (let i = 0; i < 7; i++) box(v, x + 3, h + 3 + i, z + 2 + q * 8 + i, w - 6, 1, 1, i > 2 ? '#8fb3bd' : roof);
      else { const c = x + w - 13; box(v, c, h, z + 5, 9, 20 + t * 6, 9, (i, y) => hx(y % 8 === 0 ? '#d2b48c' : '#8a4336')); box(v, c - 1, h + 20 + t * 6, z + 4, 11, 3, 11, '#33302f'); box(v, x + 6, h + 3, z + 8, 14, 3, 12, '#8fb3bd'); }
      top = h + 3;
    } else {
      box(v, x - 1, h, z - 1, w + 2, 2, d + 2, trim); box(v, x + 2, h + 1, z + 2, w - 4, 2, d - 4, t === 2 ? '#6a9a62' : '#b9bdb6'); top = h + 3;
      const u = 10 + n * 3; if (t < 2 || !home) { block(x + 7, h + 2, z + 5, w - 14, u, d - 10); box(v, x + 6, h + 2 + u, z + 4, w - 12, 2, d - 8, roof); top = h + 4 + u; }
      if (t === 0) { box(v, 31, top, z + 12, 2, 14, 2, '#8a8f90'); box(v, 30, top + 13, z + 11, 4, 2, 4, '#ff6a4a*'); }
      else if (t === 1) { box(v, 24, top, z + 10, 12, 3, 10, '#6f5a48'); box(v, 25, top + 3, z + 11, 10, 8, 8, '#a0764f'); } else for (let i = 0; i < 4; i++) box(v, x + 6 + i * 10, top, z + 8 + i % 2 * 7, 5, 4, 5, '#4f7f4c');
    }
    if (e === 4) { const r = home ? 9 : 11; for (let y = 0; y < r; y++) { const q = Math.sqrt(r * r - y * y) | 0; box(v, 32 - q, top + y, z + (d >> 1) - q, q * 2, 1, q * 2, y % 4 === 3 ? '#8fa3b0' : '#a8e4f2'); } box(v, x, 4, z + d, w, 1, 1, '#63e6ff*'); }
    if (k === 'market') for (let i = 0; i < w; i += 5) box(v, x + i, 10, z + d - 1, Math.min(5, w - i), 3, 9, i % 10 ? '#f3d19d' : accent);
    else if (k === 'forge') { box(v, x + 3, h, z + 5, 12, 30, 12, e ? '#6d6a6c' : '#7c7268'); box(v, x + 2, h + 30, z + 4, 14, 3, 14, '#38343a'); box(v, x + 5, 2, z + d - 1, 11, 9, 2, '#ff8a3c*'); }
    else if (k === 'school') { box(v, 25, h, 14, 14, 26, 14, wall); box(v, 24, h + 26, 13, 16, 3, 16, accent); box(v, 28, h + 29, 17, 8, 8, 8, accent); box(v, 29, h + 14, 28, 6, 6, 1, '#fff1c4*'); }
    else if (k === 'harbor') { for (const i of [x + 4, x + w - 8]) box(v, i, 0, z + d, 4, h + 16, 4, e > 1 ? '#6b7378' : '#6a4c36'); box(v, x, h + 14, z + d, w, 4, 5, accent); box(v, 31, h - 2, z + d + 2, 1, 16, 1, '#2f2a2a'); box(v, 28, h - 8, z + d, 8, 7, 6, '#a8793f'); }
    else if (k === 'granary') { for (const c of [x + 8, x + w - 8]) for (let y = 0; y < h + 12; y++) ball(v, c, y, z + d - 5, 7, y % 9 === 0 ? trim : '#c8a765', .6); }
    else if (k === 'quarters') { for (const c of [x - 3, x + w - 7]) { box(v, c, 0, z + d - 8, 10, h + 12, 10, e > 2 ? '#aab0ad' : trim); for (let i = 0; i < 10; i += 4) box(v, c + i, h + 12, z + d - 8, 2, 3, 10, trim); } }
    return verts(v, { at: [32, 0, 22] });
  };
  return key;
}
MAKE.cartbox = () => { const v = vox(16, 14, 12); box(v, 0, 0, 1, 7, 9, 7, (i, j) => hx(j === 2 || j === 6 ? '#4a4038' : '#8c5f38')); box(v, 8, 0, 3, 7, 7, 7, '#a87b48'); box(v, 3, 9, 2, 6, 5, 6, '#b58a55'); return verts(v); };
MAKE.gaslamp = () => { const v = vox(7, 34, 7); box(v, 2, 0, 2, 3, 3, 3, '#30333a'); box(v, 3, 0, 3, 1, 26, 1, '#3d414a'); box(v, 1, 26, 1, 5, 6, 5, '#ffd98a*'); box(v, 0, 32, 0, 7, 2, 7, '#30333a'); return verts(v); };
MAKE.coalheap = () => { const v = vox(22, 10, 14); for (let j = 0; j < 9; j++) box(v, j, j, j >> 1, 22 - j * 2, 1, 14 - j, (i, y, q) => hx((i * 3 + q * 5 + y) % 7 === 0 ? '#5a565e' : '#29272c')); return verts(v); };
for (const [q, paint] of ['#b8473a', '#3f6f96', '#d9b45a'].entries()) MAKE['motor' + q] = () => { const v = vox(16, 13, 28); box(v, 1, 3, 1, 14, 4, 26, paint); box(v, 2, 7, 6, 12, 5, 13, '#8fb7c4'); box(v, 2, 12, 6, 12, 1, 13, '#e9e2cf'); for (const z of [3, 20]) for (const x of [0, 14]) box(v, x, 0, z, 2, 5, 5, '#26262a'); for (const x of [2, 11]) box(v, x, 4, 27, 3, 2, 1, '#fff0b8*'); return verts(v); };
const cityVariant = (x, z) => (x * 3 + z * 7 + (x > 20 ? 1 : 0)) % 3;
function cityPaved(r) {
  const o = new Set(); if (!cityOn(r) || prov(r).o !== 'us' || prov(r).town < 2) return o;
  for (const [, , , [x, z]] of cityPlan(r)) for (let j = -1; j < 5; j++) for (let i = -1; i < 5; i++) if (!terra(r, x + i, z + j)) o.add(at(x + i, z + j));
  return o;
}
const cityKey = r => cityOn(r) && prov(r).o === 'us' ? [era(), prov(r).town, cityPlan(r).length, prov(r).at ? cityPlan(r).map(q => q[3]).join('/') : ''].join('.') : '';
const sunk = new Map();
function cityHides(X, Z, tall) { const p = G.p, lean = 20; return p.x > X - 36 - (X < 320 ? lean : 0) && p.x < X + 36 + (X > 320 ? lean : 0) && p.z < Z + 26 && p.z > Z - 30 - tall * .8; }
function drawCity(l, o, dk) {
  const e = era(), T = T0();
  cityPlan(l).forEach(([, n, k, [x0, z0], , t], i) => {
    const X = x0 * 16 + 32, Z = z0 * 16 + 24, side = X < 320 ? 1 : -1; if (!seen(X, Z, 70)) return;
    const tall = 4 + cityFloors(n, e) * 10 + (e === 3 ? 26 : 16), id = x0 + ':' + z0, low = lerp(sunk.get(id) || 0, !G.top && cityHides(X, Z, tall) ? Math.max(0, tall - 12) : 0, .14); sunk.set(id, low);
    add(citySilhouette(k, n, e, t), X, -low, Z); if (k === 'harbor') add('boat', X + 6, 0, Z + 40, .4);
    if (dk > .2 && i % 2 === 0) o.lights.push([X, 16, Z + 32, 60, WARM.map(q => q * dk * .6)]);
    if (low < 4 && (k === 'forge' || (e === 2 && k === 'house' && t < 2))) { const sx = k === 'forge' ? X - 18 : X + [8, 12][t], y = 4 + cityFloors(n, e) * 10 + (k === 'forge' ? 32 : 24 + t * 6); for (let q = 0; q < 4; q++) { const u = (T * .3 + q / 4 + i * .13) % 1; add('cube', sx + u * 9, y + u * 30, Z - 12, T + q, (3 + u * 8) * Math.min(1, (1 - u) * 2.5), [0, .1, 0, 0], [.3 + u * .2, .29 + u * .2, .32 + u * .2, 1]); } }
    if (prov(l).town < 2 || k === 'harbor') return; const px = X + side * (i % 2 ? 24 : -22), pz = Z + 32;
    if (e === 0) add(i % 3 === 0 ? 'hay' : i % 3 === 1 ? 'cartbox' : 'logs', px, 0, pz, i, .8);
    else if (i % 2 === 0) { add('gaslamp', X + side * 34, 0, Z + 30); if (dk > .2) o.lights.push([X + side * 34, 28, Z + 32, 80, WARM.map(q => q * dk * .8)]); }
    else add(e === 1 ? 'cartbox' : e === 2 ? 'coalheap' : 'motor' + (i >> 1) % 3, px, 0, pz, e === 3 ? Math.PI / 2 * side : 0);
  });
}

function growCity(r) {
  const before = prov(r).town;
  recity(r, () => { const L = prov(r); L.town++; for (const k in L.at) if (!L.at[k]) delete L.at[k]; });
  G.show.push(() => cityMoment(r, before, before + 1));
}
const citySkyline = n => Array.from({ length: n * 2 - 1 }, (_, i) => 4 + n + (i % 3 === 0 ? n * 3 : i % 3 * 2));
function cityMoment(r, before, after) {
  ui = { k: 'citymoment', title: `${RG[r].n} has grown`, text: `${CITY[before]} to ${CITY[after]}.`, before, after, opts: [
    ['See it on the map', () => openRealm('map', r)], ['Go on', () => { ui = null; }]
  ] };
}
function cityGround(r) {
  const n = prov(r).town, e = era(), fields = [], walls = [];
  for (let z = 34; z <= 34 + n * 5; z += 2) for (const x of n > 2 ? [1, 2, 3, 4, 5, 34, 35, 36, 37, 38] : [5, 6, 7, 32, 33, 34]) if (!terra(r,x,z) && !ST[at(x,z)]) fields.push(at(x,z));
  if (n >= 3 || prov(r).fort >= 2) for (const x of n > 2 ? [7, 32] : [11, 28]) for (let z = 29; z < 32 + n * 5; z++) if (!(z % 7 === 0) && !terra(r,x,z) && !ST[at(x,z)]) walls.push(at(x,z));
  return { fields, walls, pave: prov(r).road || n >= 3, e };
}
