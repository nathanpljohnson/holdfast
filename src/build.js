const piece = () => pieces()[G.piece % pieces().length], price = P => [P.wood && P.wood + ' wood', P.stone && P.stone + ' stone'].filter(Boolean).join(', '), houseAt = i => G.land || G.out ? -1 : S.town.findIndex(t => townTiles(t).includes(i)), lifted = () => G.lift >= 0 ? townTiles(S.town[G.lift]) : [];
function whyNot(i) { if (G.land || noBuild(i)) return G.out ? 'That\'s too close to the edge.' : 'You can only build on your side of the river.'; if (standing(i)) return TREES.get(i).rock ? 'Break this rock first. You\'ll get stone for it.' : 'Chop this tree down first. You\'ll get wood for it.'; return ST[i] ? 'Something\'s already here.' : ''; }
function aside() { for (const u of [G.p, ...G.u, ...G.work]) { if (u.st === 'dead' || u.in || free(u.x, u.z, u.team || 0)) continue; let q = null; for (let r = 10; r < 110 && !q; r += 8) for (let a = 0; a < 12 && !q; a++) { const x = u.x + Math.sin(a * .5236) * r, z = u.z + Math.cos(a * .5236) * r; if (free(x, z, u.team || 0)) q = [x, z]; } [u.x, u.z] = q || rally(); } if (G.horse && !G.p.ride) [G.horse.x, G.horse.z] = near([G.horse.x, G.horse.z]); }
function makeRoom() {
  const p = G.p; if (p.go < .2) return; for (const w of [...G.u, ...G.work]) { if (w.team || w.in || w.st === 'dead' || w.st === 'bleed') continue; const dx = w.x - p.x, dz = w.z - p.z, d = hyp(dx, dz); if (d > 24) continue; const s = Math.sin(p.yaw), c = Math.cos(p.yaw), side = dx * c - dz * s >= 0 ? 1 : -1; move(w, c * side * 1.7, -s * side * 1.7); }
}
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
function endSite() { G.site = 0; G.lift = -1; G.redo = G.cat = 0; G.aim = null; }
const LIFT = { house: 'One more bed.', smithy: 'Garet can make your weapons even better.', inn: 'A round makes people like you more.', healer: 'People hold on longer in a siege.', mason: 'Everything you build gets tougher.', barracks: 'Beds for 12 more soldiers.', chapel: 'Your lands stay calmer.', gaol: 'Prisoners give in sooner.' };
function trade() { const O = [[{ wood: 12 }, { silver: 3 }], [{ stone: 12 }, { silver: 3 }], [{ food: 14 }, { silver: 3 }], [{ silver: 5 }, { iron: 4 }], [{ silver: 6 }, { horses: 2 }], [{ silver: 4 }, { wood: 10, stone: 8 }], [{ silver: 4 }, { food: 14 }]]; ui = { k: 'menu', shop: 'trade', title: 'Market', text: `You have ${S.silver} silver.`, opts: [...O.map(([a, z]) => [`${cost(a)} for ${cost(z)}`, () => { if (!afford(a)) return toast(`You need ${cost(a)}.`); spend(a); gainAll(z); save(); trade(); }, { off: !afford(a), ic: Object.keys(z)[0] }]), ['Leave', () => { ui = null; }]] }; }
function seek(rock) { G.find = { rock: !!rock, end: frames + 1500 }; }
function stock() {
  const go = r => () => { ui = null; G.build = 0; seek(r); toast('Follow the gold arrow, then swing.', 260); }; ui = { k: 'menu', title: 'How to get things', opts: [
    ['Wood', go(0), { sub: 'Swing at trees. Woodcutters bring more in on their own. Tap to see the closest trees.', ic: 'wood' }], ['Stone', go(1), { sub: 'Swing at grey rocks. A quarry brings more in on its own. Tap to see the closest rocks.', ic: 'stone' }],
    ['Food', () => { ui = null; }, { sub: 'Your farmers bring it in on their own. Each house you add means one more farmer, up to 6.', ic: 'food' }], ['Iron, silver and horses', () => { ui = null; }, { sub: 'Iron comes from dark rocks in the hills, once you learn deep picks. A market sells everything. Horses come from a stable, or open grass.', ic: 'iron' }], ['People', () => { ui = null; }, { sub: 'Soldiers need people. More houses and bigger towns bring them in.', ic: 'folk' }], ['Close', () => { ui = null; }]], text: 'Every raid you win gives you some of all three. Trees and rocks are gone for good once you clear them, and you can build there. For more, put up woodcutters, a quarry or a mill, or take more land.' };
}

const buildZoom = v => G.zoom = clamp(v, .85, G.top ? 4 : 2.35);
function townBuildings() {
  const L = [['Hall', HALL.x, HALL.z, HALL.z + 44, 55]];
  if (G.out && cityOn(G.out)) {
    for (const [, n, k, [x, z]] of cityPlan(G.out)) L.push([k === 'house' ? 'House' : DIST[k][0], x * 16 + 32, z * 16 + 24, z * 16 + 57, 37 + n * 7]);
  } else {
    for (const t of S.town) { const [x,z] = heart(t); L.push([SITE[t[0]][0], x, z, z + 37, 39 + lvl(t) * 6]); }
    L.push(['Training yard', ...YARD, YARD[1] + 24, 28]);
  }
  return L;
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
