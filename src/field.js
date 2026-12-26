const joint = (a, r) => [a, ...S.R.a.filter(q => q !== a && heads(q.men) && !(q.to && q.to !== r) && q.fought !== S.R.t && reach2(q).includes(r))], hosts = L => L.reduce((n, a) => n + heads(a.men), 0);
const helpOf = (a, r) => joint(a, r).length < 2 ? 0 : nextTo(r).filter(q => prov(q).o === prov(r).o && !['sell', 'free', 'rebel'].includes(prov(q).o)).reduce((n, q) => n + prov(q).g * .3, 0);
const jointMight = (a, r) => joint(a, r).reduce((n, q) => n + armyMight(q, RG[r].t), 0), fieldFor = (a, r) => { const n = hosts(joint(a, r)) + prov(r).g + helpOf(a, r); return n > 72 ? 40 : n > 42 || r === 'high' ? 24 : 0; };
function fieldSize(land, out) { if (!land) { TH = 66 + (out ? 0 : 8 * (S.grow || 0)); H = TH * 16; return; } const w = land && S.R && S.R.war; TH = 66 + (w && w.r === land && w.big || 0); H = TH * 16; }
const south = () => H - 1056;
function fieldLine(l) {
  const w = G.war, A = armyStyle(w.h), a = S.R.a[w.a], own = w.big > 24 ? 24 : 18, n = clamp(Math.round(own * clamp((holdMight(l) + helpOf(a, l)) / Math.max(1, jointMight(a, l)), .55, 1.2)), 8, 26), z0 = 985 + south() - 290, o = [];
  for (let i = 0; i < n; i++) { const row = i / 9 | 0, m = Math.min(9, n - row * 9); o.push([row === 1 ? A.shot : A.foot, ...near([320 + (i % 9 - (m - 1) / 2) * 32, z0 - row * 34], 1)]); } if (w.big > 24) for (const x of [150, 490]) o.push([A.heavy, ...near([x, z0 - 20], 1)]); return o;
}
function ranks(w, L, x, z) {
  const max = w.big > 24 ? 24 : w.big ? 18 : 12, T = Math.max(1, hosts(L)); w.Ls = []; L.forEach((a, i) => { const m = cap2(a), k = L.length < 2 ? max : Math.max(3, Math.round(max * heads(a.men) / T)), X = clamp(x + (L.length < 2 ? 0 : (i - (L.length - 1) / 2) * 120), 90, 550), B2 = bodies(a.men, k, X, z, 1 + .08 * vetN(a) + (m ? .05 * level(m) : 0)); for (const u of B2) u.guest = 1; w.Ls.push([a, B2]); if (m && !G.u.some(u => u.m === m)) { const u = soldier(m, ...near([X + 20, z - 16])); G.u.push(u); } }); w.L = w.Ls.flatMap(q => q[1]); w.n0 = w.L.length;
}
const tollAll = w => (w.Ls || []).reduce((n, [a, L]) => { a.fought = S.R.t; return n + toll(a.men, knows('trench') ? L.filter((u, i) => alive(u) || i % 3) : L); }, 0);

function handOdds() {
  if (G.war && !G.war.over) { const w = G.war, a = S.R.a[w.a], l = foes().length / Math.max(1, (w.list || [1]).length), o = w.L.filter(alive).length / Math.max(1, w.n0); return a ? chance(jointMight(a, w.r) * PLAN[w.plan][2] * (.25 + .75 * o), Math.max(1, (holdMight(w.r) + helpOf(a, w.r)) * l)) : 0; }
  const f = S.R.fight, all = sum(S.R.raid || { a: 1 }), left = foes().filter(u => u.raid).length + G.wave.length; return 1 - chance(f.g * Math.min(1, left / Math.max(1, all)), holdMight(f.r) * (.4 + .6 * clamp(seat().hall / hallMax(), 0, 1)));
}
const handTo = () => { if (!S.R || G.kneel > 0) return ''; if (G.war && !G.war.over && G.land) { const a = S.R.a[G.war.a]; return a && (G.war.big || seatOf('marshal')) ? a.cap : ''; } if (G.raid && S.R.fight && (S.R.fight.big || seatOf('marshal'))) return S.R.c.marshal || prov(S.R.fight.r).gov || (S.men[0] || {}).n || ''; return ''; };
function handPrompt() {
  const n = handTo(); if (!n || ui) return;
  ui = { k: 'menu', title: 'Hand over the battle', text: `${n} has a ${pct(handOdds())} chance to win from here.`, opts: [[`Let ${n} finish`, handOver], ['Keep fighting', () => { ui = null; }]] };
}
function handOver() {
  const land = G.land || G.out || 'home', p = handOdds(), won = rnd(1) < p, n = handTo(), L = G.u.filter(u => !u.team && u.troop && alive(u)); if (!n) return; ui = null; L.forEach((u, i) => { if (rnd(1) < (won ? .15 : .35)) { u.st = 'dead'; u.n = 59; } }); if (won) for (const u of foes()) { u.st = 'dead'; u.n = 30; } G.zones = []; G.shots = []; G.wave = won ? [] : G.wave;
  const lost2 = L.filter(u => !alive(u)).length;
  G.show.push(() => {
    ui = { k: 'menu', title: won ? `${n} won` : `${n} fell back`, text: `${RG[land].n}. ${lost2 ? lost2 + ' fighters went down.' : 'Everyone made it back.'}`, opts: [['Go on', () => { ui = null; }]] };
  });
  if (G.war) { if (won) { toast(`${n} finishes it.`, 240); took(G.land); } else goHome(); } else if (won) { endRaid(1); toast(`${n} holds.`, 240); } else lost();
}

const PUSH = { careful: ['Only sure fights', 'They wait until they\'re very likely to win.', .75], bold: ['Keep pushing', 'Faster. They\'ll lose some.', .55] }, goalR = c => LANDS.filter(r => r !== 'high' && fogOf(r) && (c.h === 'wild' ? ['sell', 'free', 'rebel'].includes(prov(r).o) : prov(r).o === c.h)), campN = c => c.h === 'wild' ? 'the lands without a lord' : `${hName(c.h)}'s lands`;
function route(c) {
  const L = goalR(c), D = {}, P = {}, done = new Set(), bad = r => r === 'high' || !fogOf(r) || (house(prov(r).o) && ['ally', 'vassal'].includes(house(prov(r).o).st)), step2 = (r, q, d) => { if (prov(q).o === 'us' || done.has(q) || bad(q)) return; const n = d + 5 + prov(q).g + (!L.includes(q) && house(prov(q).o) && house(prov(q).o).st === 'peace' ? 60 : 0); if (D[q] === undefined || n < D[q]) { D[q] = n; P[q] = r; } };
  for (const r of mine()) for (const q of nextTo(r)) step2('', q, 0); for (;;) { let r = null; for (const k in D) if (!done.has(k) && (r === null || D[k] < D[r])) r = k; if (r === null) return []; if (L.includes(r)) { const o = []; for (let k = r; k; k = P[k]) o.unshift(k); return o; } done.add(r); for (const q of nextTo(r)) step2(r, q, D[r]); }
}
const goals2 = () => [...HK.filter(h => !['sell', 'free', 'rebel'].includes(h) && held2(h).some(r => fogOf(r) && r !== 'high') && !['gone', 'ally', 'vassal'].includes(house(h).st)), ...(goalR({ h: 'wild' }).length ? ['wild'] : [])];
function campaign(rep) {
  const R = S.R, c = R.camp, M2 = seatOf('marshal'); if (!c) return; if (!M2) { R.camp = null; return rep.push('Nobody is running your campaign any more.'); }
  const L = goalR(c); if (c.last) { if (prov(c.last).o === 'us') { c.got++; c.idle = 0; } c.last = null; } if (!L.length) { R.camp = null; M2.xp = (M2.xp || 0) + 8; earn(8); G.show.push(() => say([`${M2.n} rides in with mud up to the elbows and hands you a list.`, `${M2.n}|That's all of it. ${campN(c)[0].toUpperCase() + campN(c).slice(1)}. ${c.got} taken${c.h === 'crown' ? '. Highcourt is the only one left, and I think that one should be you' : ''}.`], save)); return; }
  const go = R.a.filter(a => !a.to && !a.go && cap2(a)), weak = go.filter(a => heads(a.men) < room() * .5), fit = go.filter(a => !weak.includes(a)); for (const a of weak) if (a.at !== 'home') sendCo(a, 'home', 1);
  const T2 = [...L, route(c)[0]].filter(Boolean); let best = null; for (const a of fit) for (const r of reach2(a)) if (T2.includes(r)) { const p = attackOdds(a, r, 'front'); if (!best || p > best.p) best = { a, r, p }; }
  if (best && prov(best.r).o === 'none') { if (afford(CLAIM)) { spend(CLAIM); seize(best.r, 'us'); rep.push(`${M2.n} left some people at ${RG[best.r].n} to hold the road.`); } return; }
  if (best && best.p >= PUSH[c.care][2]) { best.a.to = best.r; best.a.plan = S.food > 70 ? 'starve' : 'front'; if (best.a.plan === 'starve') S.food -= 10; c.last = best.r; return; }
  const F = mine().filter(r => nextTo(r).some(q => T2.includes(q))), far = b => fit.reduce((n, a) => n + daysTo(a.at, b, 1), 0), t = F.sort((a, b) => far(a) - far(b))[0]; if (t) for (const a of fit) if (a.at !== t) sendCo(a, t, 1); c.idle = (c.idle || 0) + 1;
  if (c.idle % 4 === 0) rep.push(!t ? `${M2.n} can't find a way to ${campN(c)}.` : weak.length ? `${M2.n} needs more soldiers before going on.` : `${M2.n} doesn't like the odds yet${best ? `: ${pct(best.p)} at ${RG[best.r].n}` : ''}.`);
}
function campRows(b) {
  const R = S.R, c = R.camp, m = seatOf('marshal'); if (!m || !R.a.length) return []; if (c) return [line(`${m.n}'s campaign`, `${c.got} taken, ${goalR(c).length} to go`), b(`${PUSH[c.care][0]}`, () => { c.care = c.care === 'bold' ? 'careful' : 'bold'; again(); }, { sub: `${PUSH[c.care][1]} Tap to change.` }), b('Call off the campaign', () => { R.camp = null; for (const a of R.a) a.to = null; again(); }, { sub: `They're after ${campN(c)}.` })];
  return goals2().length ? [b(`Give ${m.n} a campaign`, () => openRealm('army', 'camp'), { sub: 'Pick a goal. They move the companies and fight the battles, season after season.' })] : [];
}
function campPick(b) { const m = seatOf('marshal'); return listOf(`What should ${m ? m.n : 'your marshal'} go after?`, [...goals2().map(h => { const c = { h }, n = goalR(c).length, way = route(c).filter(r => !goalR(c).includes(r) && prov(r).o !== 'none'), cross = [...new Set(way.map(r => prov(r).o).filter(o => o !== h))]; return b(`Take ${campN(c)}`, () => { S.R.camp = { h, care: 'careful', got: 0, idle: 0 }; openRealm('army'); save(); toast('They start when the season ends.', 200); }, { sub: `${n} land${n === 1 ? '' : 's'} you know of.${house(h) && house(h).st === 'peace' ? ' This starts a war.' : ''}${cross.length ? ` They'd have to go through ${cross.map(hName).join(' and ')} first.` : route(c).length ? '' : ' Nobody knows a way there yet.'}` }); }), b('Back', () => openRealm('army'))]); }
