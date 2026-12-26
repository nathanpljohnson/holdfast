const piece = () => pieces()[G.piece % pieces().length], price = P => [P.wood && P.wood + ' wood', P.stone && P.stone + ' stone'].filter(Boolean).join(', '), houseAt = i => G.land || G.out ? -1 : S.town.findIndex(t => townTiles(t).includes(i)), lifted = () => G.lift >= 0 ? townTiles(S.town[G.lift]) : [];
function whyNot(i) { if (G.land || noBuild(i)) return G.out ? 'That\'s too close to the edge.' : 'You can only build on your side of the river.'; if (standing(i)) return TREES.get(i).rock ? 'Break this rock first. You\'ll get stone for it.' : 'Chop this tree down first. You\'ll get wood for it.'; return ST[i] ? 'Something\'s already here.' : ''; }
function aside() { for (const u of [G.p, ...G.u, ...G.work]) { if (u.st === 'dead' || u.in || free(u.x, u.z, u.team || 0)) continue; let q = null; for (let r = 10; r < 110 && !q; r += 8) for (let a = 0; a < 12 && !q; a++) { const x = u.x + Math.sin(a * .5236) * r, z = u.z + Math.cos(a * .5236) * r; if (free(x, z, u.team || 0)) q = [x, z]; } [u.x, u.z] = q || rally(); } }
function pull(i) { const P = PIECE[B.get(i).k], [x, z] = mid(i); S.wood += P.wood; S.stone += P.stone || 0; B.delete(i); bits(x, 8, z, 8, '#d9b27c'); }
function raise(L) {
  const k = piece(), P = PIECE[k]; let n = 0, why = '';
  for (const i of L) {
    const o = B.get(i), R = o ? PIECE[o.k] : { wood: 0 }; if (o && (o.k === k || L.length > 1)) continue; const no = whyNot(i); if (no) { why = no; continue; }
    if (S.wood + R.wood < P.wood || S.stone + (R.stone || 0) < (P.stone || 0)) { const rock = S.wood + R.wood >= P.wood; why = rock ? 'Not enough stone. Follow the arrow to a rock and swing at it.' : 'Not enough wood. Follow the arrow to a tree and swing at it.'; seek(rock); break; }
    if (o) pull(i); S.wood -= P.wood; S.stone -= P.stone || 0; const [x, z] = mid(i); B.set(i, { k, hp: hpOf(k), born: 14 }); bits(x, 4, z, 10, ['#d9b27c', '#c9b184']); n++;
  }
  if (n) { G.undo = []; replan(); aside(); sfx('axe'); G.shake = 2; save(); } if (why) toast(why);
}
function clear(L) { const D = L.filter(i => B.has(i) && !B.get(i).e); if (!D.length) return; G.undo = []; D.forEach(pull); replan(); sfx('door'); save(); }
function row(a, b) { const x = b % TW - a % TW, z = (b / TW | 0) - (a / TW | 0), h = Math.abs(x) >= Math.abs(z), n = h ? x : z; return Array.from({ length: Math.abs(n) + 1 }, (_, i) => a + Math.sign(n) * i * (h ? 1 : TW)); }
function sketch(L) { const h = L.length === 1 ? houseAt(L[0]) : -1; if (h >= 0) return houseMenu(h); if (G.raze) { if (L.length === 1 && ST[L[0]] === 1) toast('This one has to stay.'); clear(L); } else raise(L); }
function endSite() { G.site = 0; G.lift = -1; G.redo = G.cat = 0; G.aim = null; }
function houseMenu(h) {
  const t = S.town[h], [n, c, d] = SITE[t[0]], L = lvl(t), mk = makes(t), up2 = L < 3 && upCost(t); ui = { k: 'menu', title: L > 1 ? `${n}, level ${L}` : n, text: mk ? `Makes ${mk[1]} ${RN[mk[0]] || mk[0]} ${S.R ? 'a season' : 'after every raid you win'}.` : d, opts: [
    ['Move it', () => { ui = null; endSite(); G.site = t[0]; G.lift = h; G.toast = null; G.aim = [t[1] * 16 + 32, t[2] * 16 + 24]; }, { sub: 'Free. Tap where it should go.' }],
    ...(up2 ? [[`Upgrade to level ${L + 1}`, () => { if (!knows(L < 2 ? 'masonry' : 'steel') || !afford(up2)) return upgradeSite(h); ui = null; G.undo = []; upgradeSite(h); }, { sub: `${cost(up2)}. ${LIFT[t[0]] || 'Makes half as much again.'}${knows(L < 2 ? 'masonry' : 'steel') ? '' : ` Learn ${L < 2 ? 'masonry' : 'steel'} first.`}`, off: !afford(up2) || !knows(L < 2 ? 'masonry' : 'steel') }]] : []),
    ['Take it down', () => { ui = null; G.undo = []; for (const i of townTiles(t)) ST[i] = 0; S.town.splice(h, 1); if (!CAN[t[0]] || t[0] === 'house') S.razed.push(t[0]); for (const k in c) S[k] += c[k]; bits(t[1] * 16 + 32, 12, t[2] * 16 + 24, 30, ['#d9b27c', '#8a5f3e', '#6b4530'], 3); addFolk(); replan(); sfx('boom'); G.shake = 6; toast(`You get back ${cost(c)}. You can put it up again from Build.`, 260); save(); }, { sub: `You get back ${cost(c)}.${L > 1 ? ' The upgrades are lost.' : ''}` }],
    ['Leave it', () => { ui = null; }]] };
}
function rebuild(k) { if (!afford(SITE[k][1])) return toast(`You need ${cost(SITE[k][1])}.`); endSite(); G.site = k; G.redo = 1; }
const LIFT = { house: 'One more bed.', smithy: 'Garet can make your weapons even better.', inn: 'A round makes people like you more.', healer: 'People hold on longer in a siege.', mason: 'Everything you build gets tougher.', barracks: 'Beds for 12 more soldiers.', chapel: 'Your lands stay calmer.', gaol: 'Prisoners give in sooner.' };
function trade() { const O = [[{ wood: 12 }, { silver: 3 }], [{ stone: 12 }, { silver: 3 }], [{ food: 14 }, { silver: 3 }], [{ silver: 5 }, { iron: 4 }], [{ silver: 6 }, { horses: 2 }], [{ silver: 4 }, { wood: 10, stone: 8 }], [{ silver: 4 }, { food: 14 }]]; ui = { k: 'menu', shop: 'trade', title: 'Market', text: `You have ${S.silver} silver.`, opts: [...O.map(([a, z]) => [`${cost(a)} for ${cost(z)}`, () => { if (!afford(a)) return toast(`You need ${cost(a)}.`); spend(a); gainAll(z); save(); trade(); }, { off: !afford(a), ic: Object.keys(z)[0] }]), ['Leave', () => { ui = null; }]] }; }
function seek(rock) { G.find = { rock: !!rock, end: frames + 1500 }; }
function stock() {
  const go = r => () => { ui = null; G.build = 0; seek(r); toast('Follow the gold arrow, then swing.', 260); }; ui = { k: 'menu', title: 'How to get things', opts: [
    ['Wood', go(0), { sub: 'Swing at trees. Woodcutters bring more in on their own. Tap to see the closest trees.', ic: 'wood' }], ['Stone', go(1), { sub: 'Swing at grey rocks. A quarry brings more in on its own. Tap to see the closest rocks.', ic: 'stone' }],
    ['Food', () => { ui = null; }, { sub: 'Your farmers bring it in on their own. Each house you add means one more farmer, up to 6.', ic: 'food' }], ['Iron, silver and horses', () => { ui = null; }, { sub: 'Iron comes from dark rocks in the hills, once you learn deep picks. A market sells everything. Horses come from a stable, or open grass.', ic: 'iron' }], ['People', () => { ui = null; }, { sub: 'Soldiers need people. More houses and bigger towns bring them in.', ic: 'folk' }], ['Close', () => { ui = null; }]], text: 'Every raid you win gives you some of all three. Trees and rocks are gone for good once you clear them, and you can build there. For more, put up woodcutters, a quarry or a mill, or take more land.' };
}

const buildZoom = v => G.zoom = clamp(v, .85, 2.35);
function townBuildings() {
  const L = [['Hall', HALL.x, HALL.z, HALL.z + 44, 55]];
  if (G.out && S.R) {
    for (const [, n, k, [x, z]] of cityPlan(G.out)) L.push([k === 'house' ? 'House' : DIST[k][0], x * 16 + 32, z * 16 + 24, z * 16 + 57, 37 + n * 7]);
  } else {
    for (const t of S.town) { const [x,z] = heart(t); L.push([SITE[t[0]][0], x, z, z + 37, 39 + lvl(t) * 6]); }
    L.push(['Training yard', ...YARD, YARD[1] + 24, 28]);
  }
  return L;
}
function townWay(b) {
  const start = tileAt(G.p.x, G.p.z), p = near([b[1], b[3]]), dest = tileAt(...p), F = flow([dest], 0);
  if (F[start] >= 1e8) return [];
  const path = [start]; let at2 = start;
  while (at2 !== dest && path.length < TW * TH) {
    const [x,z] = mid(at2), next = down(F, { x, z, team: 0 }); if (next < 0) break;
    at2 = next; path.push(at2);
  }
  return at2 === dest ? path : [];
}
function goTownBuilding(b) {
  ui = null; G.wayTo = b; G.wayFrom = -1; G.wayDots = null;
  if (!townWay(b).length) { G.wayTo = null; return toast('No clear path to ' + b[0].toLowerCase() + '.'); }
  toast('Follow the dots to ' + b[0].toLowerCase() + '.', 150);
}
function spreadDots(P, w, h, d) {
  const mid = w / 2, r = d / 2 + 2, side = P.map(([x]) => Math.abs(x - mid) < w * .06 ? 0 : Math.sign(x - mid)), L = P.map(([x, y], i) => [x + (i % 3 - 1) * 3, y]);
  const fit = () => L.forEach((q, i) => { q[0] = side[i] ? clamp(q[0], side[i] < 0 ? r : mid + r, side[i] < 0 ? mid - r : w - r) : mid; q[1] = clamp(q[1], r, h - r); });
  fit();
  for (let n = 0; n < 300; n++) {
    for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) { const dx = L[j][0] - L[i][0], dy = L[j][1] - L[i][1], e = hyp(dx, dy) || .1, k = (d + 1 - e) / e / 2; if (k > 0) { L[i][0] -= dx * k; L[i][1] -= (dy || .1) * k; L[j][0] += dx * k; L[j][1] += (dy || .1) * k; } }
    fit();
  }
  return L;
}
function townMap() {
  const all = townBuildings(), L = G.out ? all.filter((b, i) => b[0] !== 'House' || all.findIndex(q => q[0] === 'House') === i) : all;
  ui = { k: 'townmap', title: G.out ? RG[G.out].n : 'Your town', text: 'Pick a building to see the way.', points: L, opts: [...L.map(b => [b[0], () => goTownBuilding(b)]), ['Close', () => { ui = null; }]] };
}
function wallSuggestion() {
  if (G.land) return [];
  const z = G.out ? 53 : 34;
  return [[11,18],[21,28]].flatMap(([a,b]) => row(at(a,z),at(b,z))).filter(i => !B.has(i) && !whyNot(i));
}
function wallOffer() {
  const L = wallSuggestion(), cost = L.length * PIECE.wall.wood;
  ui = { k: 'menu', title: 'Auto-build walls', text: L.length ? 'Build short walls on both sides of the road. The road stays open.' : 'There is no clear space along the road.', opts: [
    ...(L.length && S.wood >= cost ? [[`Build for ${cost} wood`, () => { ui = null; const last = G.piece; G.piece = pieces().indexOf('wall'); raise(L); G.piece = last; }]] : []),
    ['Back', () => { ui = null; }, { sub: L.length && S.wood < cost ? `You need ${cost} wood.` : '' }]
  ] };
}
