const LANDS2 = [
  { n: 'the old wood', t: 'Old wood', d: 'Thick forest. Woodcutters make much more here.', raid: 1 }, { n: 'the stony rise', t: 'Stony rise', d: 'Rocks everywhere. The place for a quarry.', raid: 3 },
  { n: 'the lake', t: 'Lake', d: 'Good fishing. You can build fishing huts here.', raid: 5 }, { n: 'the iron hill', t: 'Iron hill', d: 'Red rock with iron in it. You can dig a mine here.', raid: 8 }, { n: 'the meadow', t: 'Meadow', d: 'Open grass. Stables raise more horses here, and there\'s lots of room.', raid: 11 }
], LAKE = [30, 85.5, 5.4, 2.7], grown = () => S.grow || 0, growCost = n => ({ wood: 14 + 12 * n, food: 12 + 12 * n }), landOf = z => z < 66 ? -1 : (z - 66) >> 3;
const inLake = (x, z) => !G.land && !G.out && grown() > 2 && ((x + .5 - LAKE[0]) / LAKE[2]) ** 2 + ((z + .5 - LAKE[1]) / LAKE[3]) ** 2 < 1;
function lakeWorld() { if (grown() > 2) for (let z = 82; z < 90; z++) for (let x = 22; x < 38; x++) if (inLake(x, z)) ST[at(x, z)] = 2; }
function wildAt(x, z) {
  const k = landOf(z), h = hash(x * 3.7 + k, z * 2.3), e = Math.min(x, TW - 1 - x), far = Math.abs(x - 19.5), wood = { k: h * 900 % 3 | 0, hp: 3 }; if (far < 4) return null; if (e < 3 && h < .5) return wood;
  if (k === 0) return h < (x < 14 ? .4 : .12) ? wood : null; if (k === 1) return h < (x > 25 ? .3 : .1) ? { rock: 1, hp: 4 } : null; if (k === 2) return h < .06 ? wood : null;
  if (k === 3) return h < (x < 14 ? .26 : .04) ? { rock: 1, hp: 4, ore: 'iron' } : h > .97 ? { rock: 1, hp: 4 } : null; return h < .025 ? wood : null;
}
const nearLake = t => grown() > 2 && hyp((heart(t)[0] / 16 - LAKE[0]) / 1.6, heart(t)[1] / 16 - LAKE[1]) < 7, byOre = t => { const [x, z] = heart(t); let n = 0; for (const [i, q] of TREES) if (!q.down && q.ore === 'iron' && hyp(mid(i)[0] - x, mid(i)[1] - z) < 104) n++; return n; };
Object.assign(SITE, { fish: ['Fishing hut', { wood: 12 }, 'Food every season. Much more beside the lake.'], ore: ['Iron mine', { wood: 16, stone: 12 }, 'Iron every season. More for each red rock left close by.'] });
Object.assign(BLD, { fish: [52, 20, 38, { wall: '#8aa0a8', roof: '#2f7a74', door: [18], dw: 16, win: [40], nobox: 1, sign: 'food' }], ore: [52, 24, 38, { wall: '#6b5a52', brick: 1, roof: '#8a3f34', door: [18], dw: 18, nobox: 1, sign: 'iron' }] });
Object.assign(MADE, { fish: ['food', 4], ore: ['iron', 2] }); Object.assign(CAN, { fish: () => grown() > 2, ore: () => grown() > 3 }); CATALOG.push('fish', 'ore');
Object.assign(LIMIT, { fish: 2, ore: 2 }); const limitOf = k => (LIMIT[k] || 1) + (['house', 'cutter', 'pit', 'mill', 'barracks', 'market', 'stable'].includes(k) ? (k === 'house' ? 2 : .5) * grown() | 0 : 0);
function growLand() {
  const n = grown(), L = LANDS2[n]; if (!L || G.raid || G.land || G.out) return; const c = growCost(n); if (S.raid < L.raid) return toast(`Hold ${L.raid} raid${L.raid > 1 ? 's' : ''} first.`); if (!afford(c)) return toast(`You need ${cost(c)}.`);
  spend(c); closeTop(); save(); S.grow = n + 1; save(); sfx('axe'); G.trip = { l: null, out: null, t: 0, grew: n + 1 };
}
function landShown(n) { const L = LANDS2[n - 1]; openTop(); if (G.top) { G.top.z = Math.min((66 + 8 * n - 6) * 16, topBox()[3]); G.top.tab = 'land'; } card(L.t, 'Your land is bigger'); toast(L.d, 330); sfx('level'); }
function shelfLand() {
  return LANDS2.map((L, i) => [L, i]).filter(q => q[1] >= grown()).map(([L, i]) => shelfItem({ id: 'do:land' + i, n: L.t, kind: 'do', k: 'land' + i, sub: L.d, cost: growCost(i), fn: growLand }, i > grown() ? `Clear ${LANDS2[i - 1].n} first` : S.raid < L.raid ? `Hold ${L.raid} raid${L.raid > 1 ? 's' : ''} first` : ''));
}
