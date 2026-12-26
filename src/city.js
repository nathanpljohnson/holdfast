const DIST = {
  market: ['Market', { silver: 3 }, 'More with a road.', 'market'], granary: ['Grain yard', { food: 5 }, 'Feeds an army.', 'mill'], forge: ['Forge', { iron: 2 }, 'Every company fights 3% better.', 'smithy'],
  school: ['School', { learn: 2 }, 'You learn faster.', 'library'], quarters: ['Soldiers\' houses', {}, '5 more guards here, and 6 more beds.', 'barracks'], harbor: ['Harbor', { food: 3, silver: 2 }, 'Ships between your harbors are the fastest way to travel.', 'cutter']
}, DK = Object.keys(DIST), CITY = ['', 'Village', 'Town', 'Large town', 'City'], ORD = { grow: ['Grow', 'More people, more food.', ['town', 'granary', 'school']], earn: ['Earn', 'Markets, harbors and better work.', ['harbor', 'market', 'work', 'town']], arm: ['Arm', 'Walls, forges and guards.', ['fort', 'quarters', 'forge', 'town']] };
const dl = (r, k) => prov(r).d && prov(r).d[k] || 0, distN = r => DK.filter(k => dl(r, k)).length, spotsIn = r => prov(r).town + (RG[r].t === 'city' ? 3 : 1), allD = k => S.R ? LANDS.reduce((n, r) => n + (prov(r).o === 'us' ? dl(r, k) : 0), 0) : 0, distAll = () => DK.reduce((n, k) => n + allD(k), 0);
const distCost = (r, k) => { const n = (dl(r, k) + 1) * (1 + .06 * distAll()); return { wood: Math.round(16 * n), stone: Math.round(14 * n), ...(dl(r, k) ? { silver: Math.round(5 * n) } : {}) }; }, canD = (r, k) => (k !== 'harbor' || RG[r].t === 'coast') && dl(r, k) < 3 && (dl(r, k) || distN(r) < spotsIn(r));
function recity(r, f) { const h = G.out === r; if (h) { save(); for (const [, , , [x, z]] of cityPlan(r)) for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) ST[at(x + i, z + j)] = 0; } f(); if (h) { cityTiles(r); replan(); for (const u of [G.p, ...G.u]) if (!free(u.x, u.z, u.team)) [u.x, u.z] = near([u.x, u.z]); } }
function addD(r, k) { const L = prov(r); recity(r, () => { L.d = L.d || {}; L.d[k] = dl(r, k) + 1; }); }
const cityMakes = (r, o) => { for (const k of DK) { const n = dl(r, k); if (n) for (const q in DIST[k][1]) o[q] = (o[q] || 0) + DIST[k][1][q] * n + (k === 'market' && roadAt(r) ? n : 0); } return o; }, forgeUp = () => 1 + Math.min(.18, .03 * allD('forge'));
const PLOTS = [33, 38, 43, 48, 53, 58].flatMap(z => [[14, z], [22, z]]).concat([33, 38, 43, 48, 53, 58].flatMap(z => [[9, z], [27, z]])), inPlot = ([x, z], f) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) if (f(x + i, z + j)) return true; return false; };
const plotsAt = r => { const b = new Set(((S.outs[r] || {}).b || []).map(q => q[0])); return PLOTS.filter(p => !inPlot(p, (x, z) => terra(r, x, z) || b.has(at(x, z)))); };
const cityPlan = r => { const P = plotsAt(r), L = prov(r); return [...Object.keys(L.d || {}).filter(k => dl(r, k)).map(k => ['bld:' + DIST[k][3], dl(r, k), k]), ...Array.from({ length: 2 * L.town - 1 }, (_, i) => ['bld:house', i % 3 === 0 ? Math.max(1, L.town - 1) : 1, 'house'])].slice(0, P.length).map((q, i) => [...q, P[i]]); };
function cityTiles(r) { if (!S.R || !RG[r]) return; for (const [, , , [x, z]] of cityPlan(r)) for (let i = -1; i < 5; i++) for (let j = -1; j < 4; j++) { TREES.delete(at(clamp(x + i, 0, TW - 1), z + j)); if (i >= 0 && i < 4 && j >= 0 && j < 3) ST[at(x + i, z + j)] = 1; } }
const cityFolk = r => { if (!S.R || !RG[r]) return; cityPlan(r).slice(0, 2 + prov(r).town * 3).forEach(([, , , [x, z]], i) => { const a = [x < 20 ? 296 + i % 3 * 5 : 344 - i % 3 * 5, z * 16 + 58 + i % 2 * 8]; G.work.push({ v: 1, look: 'work' + i % 3, x: a[0], z: a[1], yaw: 0, walk: 0, go: 0, st: 0, n: i * 37, spot: null, at: a }); }); };
const SPARE3 = () => ({ food: 24 + 2 * eaten(), wood: 45, stone: 40, silver: 14 });
function doWork(r, k, keep = {}) { const L = prov(r), c = k === 'road' ? !L.road && ROADC : k === 'town' ? L.town < 4 && townCost(r) : k === 'work' ? L.work < 3 && workCost(r) : k === 'fort' ? L.fort < 3 && fortCost(r) : canD(r, k) && distCost(r, k); if (!c || !Object.keys(c).every(q => (S[q] || 0) >= c[q] + (keep[q] || 0))) return ''; spend(c); if (k === 'town') growCity(r); else if (k === 'road') L.road = 1; else if (k === 'work' || k === 'fort') L[k]++; else addD(r, k); return k === 'road' ? 'a paved road' : k === 'town' ? 'more houses' : k === 'work' ? 'better work' : k === 'fort' ? 'better walls' : DIST[k][0].toLowerCase(); }
function govern(rep) {
  if (seatOf('steward') && S.R.auto.gov) for (const r of mine()) if (r !== 'home' && !prov(r).gov) { const m = idle().filter(q => (q.b || 0) >= 0).sort((a, b) => level(b) - level(a))[idle().length > 1 ? 0 : 99]; if (!m) break; prov(r).gov = m.n; prov(r).ord = prov(r).ord || S.R.auto.ord || 'grow'; m.at = r; if (!G.land) G.u = G.u.filter(u => u.m !== m); rep.push(`${S.R.c.steward} sent ${m.n} to run ${RG[r].n}.`); }
  const did2 = [], short = income().food < eaten() * 1.3; for (const r of mine()) { const L = prov(r); if (!L.gov || !L.ord) continue; const L2 = [...new Set([...ORD[L.ord][2], ...(L.town >= 2 ? ['road'] : []), ...(L.town >= 3 ? ['fort'] : [])])].sort((a, b) => lvOf(r, a) - lvOf(r, b)); if (short) L2.unshift('granary'); for (const k of L2) { const t = doWork(r, k, SPARE3()); if (t) { did2.push([L.gov, r, t]); break; } } }
  if (did2.length > 2) rep.push(`Your governors built ${did2.length} things: ${did2.slice(0, 3).map(d => `${d[2]} at ${RG[d[1]].n}`).join(', ')}${did2.length > 3 ? ' and more' : ''}.`); else for (const [n, r, t] of did2) rep.push(`${n} built ${t} at ${RG[r].n}.`);
}
const lvOf = (r, k) => k === 'road' ? Number(!!prov(r).road) : ['town', 'work', 'fort'].includes(k) ? prov(r)[k] - (k === 'town' ? 0 : 1) : dl(r, k);
function cityRows(b, r, mk, u) {
  const L = prov(r), H = [line(CITY[L.town], DK.filter(k => dl(r, k)).map(k => DIST[k][0] + (dl(r, k) > 1 ? ' ' + dl(r, k) : '')).join(', ') || 'Nothing built yet')], can = c => !afford(c), orders = () => { if (u.pick !== 'ord') return H.push(b(L.ord ? 'Change the orders' : `Give ${L.gov} orders`, () => again({ pick: 'ord' }), { sub: 'They build things by themselves.' })); for (const k in ORD) if (k !== L.ord) H.push(b(`Tell ${L.gov} to: ${ORD[k][0].toLowerCase()}`, () => { L.ord = k; again({ pick: null }); }, { sub: `${ORD[k][1]} They'll build it themselves.` })); };
  if (L.gov && L.ord) { H.push(line(`${L.gov}'s orders`, ORD[L.ord][0])); orders(); if (u.pick === 'ord') H.push(b('I\'ll build it myself', () => { L.ord = null; again({ pick: null }); })); return H; }
  if (u.pick !== 'city') { H.push(b('Build in the town', () => again({ pick: 'city' }), { sub: `${Math.max(0, spotsIn(r) - distN(r))} empty spot${spotsIn(r) - distN(r) === 1 ? '' : 's'}.` })); if (L.gov) orders(); return H; }
  for (const k of DK) if (canD(r, k)) { const c = distCost(r, k), n = dl(r, k), g = Object.entries(DIST[k][1]).map(([q, v]) => `${v} ${RN[q] || q}`).join(', '); H.push(b(n ? `Bigger ${DIST[k][0].toLowerCase()} (${n + 1})` : `Build: ${DIST[k][0].toLowerCase()}`, mk(() => addD(r, k), c, n ? 'It\'s bigger now.' : 'It\'s open.'), { sub: `${cost(c)}. ${g ? g + ' a season. ' : ''}${DIST[k][2]}`, off: can(c) })); }
  if (distN(r) >= spotsIn(r)) H.push(`<p>${L.town < 4 ? 'No room for anything new. Grow the town to make space.' : 'The city is full. You can still make buildings bigger.'}</p>`); return H;
}
const bigPlace = () => mine().filter(r => r !== 'home').sort((a, b) => distN(b) + prov(b).town - distN(a) - prov(a).town)[0], bossOf = r => prov(r).gov || 'Wren';
DECK.push(
  { id: 'fire', gap: 14, when: () => mine().some(r => distN(r) > 1), run: () => { const r = bigPlace(), k = DK.filter(q => dl(r, q)).sort((a, b) => dl(r, b) - dl(r, a))[0], N = DIST[k][0].toLowerCase(); menu3([`A baker in ${RG[r].n} fell asleep. By the time the bell rang, half the street was on fire.`, `${bossOf(r)}|We can save the ${N}, or we can save the houses. There aren't enough buckets for both.`], [['Save the houses', ends(`The ${N} burns until morning. The baker brings everyone bread for a year and never sits down again.`, () => { prov(r).d[k]--; prov(r).calm = Math.min(100, prov(r).calm + 25); mind('mercy', 1); })], [`Save the ${N}`, ends(`It's still standing at sunrise, with nobody left to use it. Forty people move in with their cousins.`, () => { prov(r).calm = Math.max(20, prov(r).calm - 25); S.folk = Math.max(0, S.folk - 4); })], ['Pay the next town for more buckets (12 silver)', ends(S.silver >= 12 ? 'Two hundred strangers turn up with pots, hats and one bathtub. You save nearly everything.' : 'You don\'t have 12 silver. They come anyway, and you owe them one.', () => { S.silver = Math.max(0, S.silver - 12); prov(r).calm = Math.min(100, prov(r).calm + 8); })]]); } },
  { id: 'street', gap: 20, when: () => mine().some(r => prov(r).gov && prov(r).town > 1), run: () => { const r = mine().filter(q => prov(q).gov && prov(q).town > 1)[0], n = prov(r).gov, m = S.men.find(q => q.n === n); if (!m) return; menu3([`There's a new sign in ${RG[r].n}. It says "${n} Street". It's the only street.`, `${n}|People kept getting lost.`], [['It\'s a good street', ends(`${n} puts up a second sign, at the other end, in case.`, () => like(m, 2))], ['Name it after somebody who died here', ends(`It takes ${n} a week to choose, and nobody argues with the choice.`, () => { mind('honor', 1); prov(r).calm = Math.min(100, prov(r).calm + 15); })], ['Take it down', ends('Down it comes. Everyone goes on calling it that.', () => like(m, -1, 'You took down my sign.'))]]); } },
  { id: 'well', gap: 16, when: () => mine().filter(r => r !== 'home').length > 2, run: () => { const [a, b2] = mine().filter(r => r !== 'home').sort((x, y) => prov(x).calm - prov(y).calm); menu3([`${RG[a].n} and ${RG[b2].n} have been sharing a well for a hundred years. This week somebody put a fence around it.`, 'Both sides say it was the other side. There are two fences now.'], [[`It belongs to ${RG[a].n}`, ends('One town cheers. You can hear the other one not cheering from here.', () => { prov(a).calm = Math.min(100, prov(a).calm + 20); prov(b2).calm = Math.max(16, prov(b2).calm - 15); })], ['Dig a second well (10 stone)', ends(S.stone >= 10 ? 'It takes a month. Everybody agrees the old one tastes better.' : 'You haven\'t got the stone, so they dig it with what they have, and argue the entire time.', () => { S.stone = Math.max(0, S.stone - 10); for (const r of [a, b2]) prov(r).calm = Math.min(100, prov(r).calm + 10); })], ['Pull both fences down myself', ends('You\'re there until dark with a hammer. By the end, a few of them are helping.', () => { mind('honor', 1); for (const r of [a, b2]) prov(r).calm = Math.min(100, prov(r).calm + 6); })]]); } }
);

const CITY_SHAPES = {
  hall: [56, 22, 36, '#bea278', '#56475a'], house: [30, 21, 23, '#bb8a62', '#813e37'], market: [54, 13, 36, '#ba945e', '#963d4a'], forge: [42, 16, 29, '#79727b', '#504758'], school: [44, 25, 31, '#c0aa91', '#46647e'],
  harbor: [50, 16, 28, '#8b6c57', '#426964'], granary: [37, 23, 30, '#bd9657', '#92643c'], quarters: [50, 20, 28, '#998b73', '#4d6082']
};
function citySilhouette(k, n, e = era()) {
  const key = `city:${k}:${n}:${e}`; if (MAKE[key]) return key;
  MAKE[key] = () => {
    const [w, base, d, wall, roof] = CITY_SHAPES[k], h = base + (n - 1) * 8 + e * 3, v = vox(60, h + 26, 44), x = 30 - (w >> 1), z = 22 - (d >> 1);
    const rim = e === 3 ? '#adad9e' : e === 2 ? '#8d6658' : e === 1 ? '#bea98d' : '#695444';
    box(v, x, 0, z, w, h, d, (i,j) => hx(j < 3 || j % 9 === 0 ? rim : wall));
    for (let f = 7; f < h - 2; f += 10) for (let i = 6; i < w - 3; i += 10) box(v, x + i, f, z + d - 1, 4, 4, 2, '#30424f');
    box(v, 27, 0, z + d - 1, 6, 9, 2, '#483631');
    if (k === 'hall') {
      for (const a of [x,x + w - 10]) {
        box(v, a, h, z, 10, 8 + e * 2, d, rim);
        for (let i = 2; i < d; i += 6) box(v, a, h + 8 + e * 2, z + i, 10, 3, 3, roof);
      }
      box(v, 18, h, 10, 24, 10, 24, wall);
      box(v, 16, h + 10, 8, 28, 4, 28, e > 1 ? '#495963' : roof);
      box(v, 24, 0, z + d, 12, 11, 2, '#493628');
    } else if (k === 'market') {
      for (let i = 0; i < w; i += 5) box(v, x + i, h - 2, z + d - 2, Math.min(5,w - i), 3, 10, i % 10 ? '#f3d19d' : roof);
    } else if (k === 'forge') {
      box(v, x + w - 11, h, z + 7, 10, 20, 9, rim); box(v, x + w - 12, h + 19, z + 6, 12, 3, 11, roof);
    } else if (k === 'school') {
      box(v, 23, h, 13, 15, 16, 15, rim); box(v, 21, h + 16, 11, 19, 4, 19, roof);
    } else if (k === 'harbor') {
      for (const i of [x + 5, x + w - 9]) box(v, i, 0, z + d - 1, 4, h + 14, 4, rim);
      box(v, x, h + 10, z + d - 1, w, 4, 5, roof);
    } else if (e < 2) {
      for (let i = 0; i < 8; i++) box(v, x + i, h + i, z - 1, w - i * 2, 1, d + 2, roof);
    } else box(v, x - 1, h, z - 1, w + 2, 4, d + 2, roof);
    return verts(v, { at: [30,0,22] });
  };
  return key;
}

function growCity(r) {
  const before = prov(r).town;
  recity(r, () => prov(r).town++);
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
  for (let z = 34; z <= 34 + n * 5; z += 2) for (const x of [5, 6, 7, 32, 33, 34]) if (!terra(r,x,z) && !ST[at(x,z)]) fields.push(at(x,z));
  if (n >= 3 || prov(r).fort >= 2) for (const x of [11, 28]) for (let z = 29; z < 32 + n * 5; z++) if (!(z % 7 === 0) && !terra(r,x,z) && !ST[at(x,z)]) walls.push(at(x,z));
  return { fields, walls, pave: prov(r).road || n >= 3, e };
}
