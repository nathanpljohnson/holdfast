Object.assign(KIND, {
  rider: { hp: 84, dmg: 10, r: 25, wind: 26, rec: 34, cd: 40, sp: 1.35, name: 'rider' }, rook: { hp: 240, dmg: 15, r: 28, wind: 18, rec: 18, cd: 20, sp: 1.2 },
  dray: { hp: 1500, dmg: 20, r: 34, wind: 38, rec: 50, cd: 26, sp: 1.2, area: 34, s: 1.25, name: 'Dray', turn: .09, boss: 1 }
});
Object.assign(LORD, { harrow: { n: 'Harrow', place: 'the burned village', style: 'Sellswords, digging', c: '#4a4656', d: '#c8c4cc' }, dray: { n: 'Dray', place: '', style: '', c: '#2a2233', d: '#f6d365' } });
LANDB.harrow = []; HOST.harrow = [['raider', 288, 640], ['raider', 352, 640], ['rider', 320, 560], ['archer', 260, 520], ['raider', 380, 500], ['shield', 300, 440], ['rider', 400, 420], ['archer', 380, 360], ['raider', 260, 380], ['raider', 290, 330], ['shield', 350, 330]];
Object.assign(LOOK, { rook: { ...LOOK.captain, helm: 0, horn: 0, hair: '#4a342a', shirt: '#3f6fb8' }, dray: { hair: '#1f1a22', beard: '#1f1a22', shirt: '#2a2233', legs: '#1f1a22', band: '#f6d365', wide: 1, ...skin } }); for (const e of ['', '_marr', '_hask', '_sell']) LOOK['rider' + e] = { ...LOOK['raider0' + e], band: '#e85a6a' }; for (const k of ['raider0', 'raider1', 'shield', 'archer', 'brute', 'rider']) LOOK[k + '_harrow'] = LOOK[k + '_sell'];
const RUINS = [[136, 470], [500, 520], [150, 640], [496, 690], [230, 760], [452, 330], [180, 300]], PIT = [216, 968], WREN = [352, 908];
const burned = (x, z) => RUINS.some(([a, b]) => Math.abs(x * 16 + 8 - a) < 30 && Math.abs(z * 16 + 8 - b) < 22) ? 6 : 0;
const WEPS = {
  sword: { n: 'Sword', r: 31, arc: 1.15, d: [13, 13, 20], len: [15, 15, 20], h: 28, hr: 42, ha: 7, hl: 24, good: [], tip: 'Sword: quick. Good against anyone.' }, spear: { n: 'Spear', r: 50, arc: .5, d: [14, 14, 22], len: [18, 18, 22], h: 34, hr: 58, ha: .6, hl: 26, good: ['rider', 'hask'], tip: 'Spear: long reach. Face a charging rider and let them run onto it.' },
  hammer: { n: 'Hammer', r: 33, arc: 1.1, d: [27, 27, 38], len: [27, 27, 32], h: 44, hr: 52, ha: 7, hl: 36, good: ['shield', 'brute', 'ram', 'cat', 'corvane'], tip: 'Hammer: slow and heavy. Breaks shields, giants, rams and gates.' }, bow: { n: 'Bow', r: 27, arc: 1.2, d: [15, 15, 15], len: [24, 24, 24], h: 42, hr: 27, ha: 1.2, hl: 24, good: ['archer', 'marr', 'cat'], tip: 'Bow: hits from far away. Hold it for a shot that goes through people.' },
  gun: { n: 'Long gun', r: 27, arc: 1.2, d: [46, 46, 46], len: [66, 66, 66], h: 80, hr: 27, ha: 1.2, hl: 70, good: ['pav', 'shield', 'brute', 'chief'], tip: 'Long gun: one huge shot, then a slow reload. Shoot, then roll away. Hold it for a shot that goes through people.' },
  rep: { n: 'Repeater', r: 27, arc: 1.2, d: [18, 18, 18], len: [15, 15, 15], h: 70, hr: 27, ha: 1.2, hl: 40, good: ['musk', 'gat', 'raider'], tip: 'Repeater: keep tapping. Hold it for one heavy shot that goes through people.' }
}, fieldWeapons = () => era() ? S.weps.filter(k => !['spear', 'bow'].includes(k)) : S.weps, wep = () => fieldWeapons().includes(S.wep) ? S.wep : fieldWeapons().at(-1) || 'sword', MOVES = { cry: 'Shout', rain: 'Arrows', slam: 'Slam', charge: 'Charge' }, KNOWS = { rain: 'marr', slam: 'hask', charge: 'corvane' }, BYWEP = { bow: 'rain', gun: 'rain', rep: 'rain', hammer: 'slam', sword: 'charge', spear: 'charge' };
const special = () => { const k = BYWEP[wep()]; return helped(KNOWS[k]) ? k : 'cry'; };
const TRAP = { oil: ['Burning oil', 'Light it', '10 wood. Burns whoever\'s standing in it.'], rock: ['Rockfall', 'Drop it', '12 stone. Hask\'s people show you how.'], ice: ['Weak ice', 'Crack it', 'Free. Drops them into the river.'], amb: ['Hidden group', 'Now!', 'Three of your people jump out behind them.'] };
const TOWN = [
  ['house', 'Nell', ['Is it true you\'re still standing? We\'ve walked four days toward that sentence.', 'There are five of us. We can work a field.']], ['smithy', 'Garet', ['I heard your swords from the road. No offense, but they sound terrible.', 'Give me four walls and a chimney, and I\'ll fix that.']],
  ['house', 'Una', ['We\'re from Harrow. We heard Bram\'s bread was here.', 'If we\'re going to rebuild anyway, we\'d like to do it behind your wall.']], ['inn', 'Merek', ['Everyone here is frightened, tired and thirsty. I can fix one of those.', 'All right, two.']],
  ['house', 'Finn', ['My brother fought for the other side at your bridge. You let him run. He told us to come here.']], ['healer', 'Lise', ['I\'ve been following the war with a bag of bandages. It keeps ending up at your door.', 'I may as well live here.']],
  ['mason', 'Otto', ['I looked at your walls on the way in. They\'re held up by luck, mostly.', 'I don\'t charge much. I just can\'t stand looking at it.']], ['house', 'Runa', ['They say nobody\'s taken this hall in a whole year.', 'My children have never slept anywhere for a whole year.']]
], SITE = { house: ['House', { wood: 8 }, 'One more bed, and one more person in the field.'], smithy: ['Smithy', { wood: 8, stone: 8 }, 'You can make your weapons stronger here.'], inn: ['Inn', { wood: 14, stone: 4 }, 'Buy everyone a drink. They fight better for friends.'], healer: ['Healer\'s house', { wood: 10, stone: 6 }, 'People who go down in a siege hold on much longer.'], mason: ['Mason\'s yard', { wood: 6, stone: 14 }, 'Everything you build is half again as strong.'] };
const built = k => (S.town || []).some(t => t[0] === k), hpOf = k => Math.round(PIECE[k].hp * (built('mason') ? 1.3 + .2 * LV('mason') : 1) * (knows('masonry') ? 1.3 : 1) * (knows('earth') ? 1.3 : 1)), cost = o => Object.entries(o).map(([k, n]) => `${n} ${RN[k] || k}`).join(', '), afford = o => Object.entries(o).every(([k, n]) => S[k] >= n), spend = o => { for (const k in o) S[k] -= o[k]; };
function moreSave(s) {
  learnSave(s);
  for (const [k, v] of Object.entries({ story: {}, town: [], tq: 0, grave: [], weps: ['sword'], wep: 'sword', forge: 0, razed: [], outs: {}, best: 0 })) if (s[k] === undefined) s[k] = v; s.lords.harrow = { m: -2, ally: 0, out: 0, kneel: 0, hurt: 0, dead: [], broke: [], ...s.lords.harrow }; s.lords.dray = { m: -5, dead: [], broke: [], ...s.lords.dray };
  for (const [k, ok] of [['spear', s.raid >= 1], ['bow', s.raid >= 2], ['hammer', s.won || s.raid >= 4]]) if (ok && !s.weps.includes(k) && !(k === 'bow' && s.weps.some(w => w === 'gun' || w === 'rep'))) s.weps.push(k);
}
function gainWeps() { const n = S.weps.length; moreSave(S); if (S.weps.length > n) { const k = S.weps[S.weps.length - 1]; S.wep = k; G.gain = [k, 330]; } }
function townTiles([, x, z]) { const o = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 4; i++) o.push(at(x + i, z + j)); return o; }
function townWorld() { ST[tileAt(...PIT)] = 1; for (const t of S.town || []) for (const i of townTiles(t)) { ST[i] = 1; TREES.delete(i); } }
const door = ([, x, z]) => [x * 16 + 32, z * 16 + 60];
function siteAt() { const p = G.p,  q = G.aim || [p.x + Math.sin(p.yaw) * 44, p.z + Math.cos(p.yaw) * 38], x = Math.round(q[0] / 16 - 2), z = Math.round(q[1] / 16 - 1.5); return [G.site, clamp(x, 1, TW - 5), clamp(z, 34, TH - 5)]; }
function siteOK(t) {
  const [, x, z] = t, L = townTiles(t), own = lifted(), keep = [PIT, TABLE, BELL, YARD, [320, 916], [HOMES[0][0], HOMES[0][1] + 24], [HOMES[1][0], HOMES[1][1] + 24], [HOMES[2][0], HOMES[2][1] + 24], ...S.town.filter((_, i) => i !== G.lift).map(door)]; if (z < 36 || (x + 4 > 17 && x < 23)) return 0; const [a, b] = [x * 16, z * 16]; if (keep.some(([u, v]) => u > a - 14 && u < a + 78 && v > b - 14 && v < b + 62)) return 0;
  return L.every(i => { const X = i % TW, Z = i / TW | 0; return (!ST[i] || own.includes(i)) && !B.has(i) && !(X >= FARM[0] - 1 && X <= FARM[0] + FARM[2] && Z >= FARM[1] - 1 && Z <= FARM[1] + FARM[3]); });
}
const spots = () => [[320, 540], [320, 1030], [YARD[0], YARD[1] + 24], [BELL[0], BELL[1] + 24], [TABLE[0], TABLE[1] + 22], [PIT[0], PIT[1] + 24], ...S.town.map(door)], canGet = L => { const T = TREES; TREES = new Map(); const f = flow(hallTiles(), 0); TREES = T; return L.map(q => f[tileAt(...q)] < 1e8); };
let wayKey = '', wayIs = false;
function inWay(t) {
  const key = [t, G.lift, B.size, S.town.length, frames >> 6].join(); if (key === wayKey) return wayIs; const lift = G.lift >= 0, was = ST.slice(), Q = [...spots().filter((_, i) => !lift || i !== G.lift + 6), door(t)], r0 = canGet(Q); r0[Q.length - 1] = true;
  for (const i of lifted()) ST[i] = 0; for (const i of townTiles(t)) ST[i] = 1; const r1 = canGet(Q); ST.set(was); wayKey = key; return wayIs = r0.some((v, i) => v && !r1[i]);
}
function settle() {
  const t = siteAt(), k = t[0], lift = G.lift >= 0, redo = G.redo, cat = G.cat, c = lift ? {} : SITE[k][1]; if (!siteOK(t)) return toast('Not enough room here. Try somewhere off the road, or take a house down.'); if (!afford(c)) { endSite(); return toast(`You need ${cost(c)}.`); }
  if (inWay(t)) return toast('That would block somebody\'s way.'); const L = townTiles(t); for (const i of lifted()) ST[i] = 0; for (const i of L) ST[i] = 1; for (let i = 0; i < 4; i++) L.push(at(t[1] + i, t[2] + 3));
  spend(c); G.undo = []; for (const i of L) if (TREES.delete(i)) cuts().push(i); if (lift) { t[3] = lvl(S.town[G.lift]); S.town[G.lift] = t; } else S.town.push(t); if (redo) S.razed.splice(S.razed.indexOf(k), 1); else if (!lift && !cat) S.tq++; endSite(); G.new = [t, 40]; replan(); aside(); addFolk(); G.shake = 5; const [x, z] = [t[1] * 16 + 32, t[2] * 16 + 24]; bits(x, 10, z, 30, ['#d9b27c', '#c9b184', '#f1e6cf'], 3); if (lift || redo) sfx('axe'); else { sfx('level'); card(SITE[k][0], cat ? 'Open for work' : `${TOWN[S.tq - 1][1]} is home`); toast(SITE[k][2], 330); } save();
}
const newcomer = () => S.tq < Math.min(S.raid, TOWN.length) ? TOWN[S.tq] : null;
const handsOffWelcome = () => S.keep || LV('house') >= 3 || !!(S.R && seatOf('steward'));
const waiting = () => !realm() && !S.run && !G.raid && !handsOffWelcome() ? newcomer() : null;
function settleNewcomers(rep) {
  if (!handsOffWelcome() || G.out || G.land || G.raid || G.site || S.run) return;
  let n = 0;
  while (newcomer()) {
    const [k] = newcomer(); if (S.R ? !potOK(SITE[k][1]) : !afford(SITE[k][1])) break;
    endSite(); const spots2 = [];
    for (let z = 37; z < TH - 4; z += 2) for (const x of [3,33,9,25,13,28,5,31]) spots2.push([k,x,z]);
    const t = spots2.find(t => siteOK(t) && !inWay(t)); if (!t) break;
    G.site = k; G.aim = heart(t);
    const before = S.tq; settle(); if (before === S.tq) { endSite(); break; } if (S.R) potPay(SITE[k][1], 1);
    n++;
  }
  if (!n) return;
  G.card = null;
  const message = n === 1 ? 'A newcomer settled in on their own.' : `${n} newcomers settled in on their own.`;
  if (rep) { G.toast = null; rep.push(message); } else toast(message, 240);
}
function welcome() { const [k, n, L] = waiting(), [t, c, d] = SITE[k]; say([...L.map(q => `${n}|${q}`), `${t}: ${cost(c)}. ${d}`], null, [[afford(c) ? 'Welcome. Pick a spot with me' : `We need ${cost(c)} first`, () => { if (!afford(c)) return toast(`${n} will wait here by the road.`); endSite(); openTop(); if (G.top) { const q = shelfTabs().flatMap(t => t.items).find(q => q.src === 'new'); if (q) topPick(q); } else G.site = k; }], ['Give me a little while', () => {}]]); }
function forge() { const n = S.forge, c = { stone: 10 + n * 10, wood: 6 }; if (n > 1 + LV('smithy')) return say([LV('smithy') < 3 ? 'Garet|That\'s as hot as this forge gets. Upgrade the smithy and I\'ll go further.' : 'Garet|That\'s as good as steel gets. After this it\'s up to your arm.']); say([`Garet|I can make every weapon here bite harder. ${cost(c)}.`], null, [['Do it', () => { if (!afford(c)) return toast(`You need ${cost(c)}.`); spend(c); S.forge++; sfx('level'); bits(G.p.x, 14, G.p.z, 16, '#ffe9a0', 2, 1); toast('All your weapons hit harder now.'); save(); }], ['Not now', () => {}]]); }
function drink() { if (S.drank === S.raid) return say(['Merek|They\'ve had enough. Come back after the next fight.']); say([`Merek|A round for everybody? That's ${S.men.length} food.`], null, [['A round for everybody', () => { if (S.food < S.men.length) return toast('Not enough food for that.'); S.food -= S.men.length; S.drank = S.raid; for (const m of S.men) m.b = clamp((m.b || 0) + LV('inn'), -5, 6); sfx('level'); say([`${S.men[S.raid % S.men.length].n} does an impression of you. It's a bit too good.`, 'Everybody likes you a little more.'], save); }], ['Not tonight', () => {}]]); }
function addFolk() { G.work = G.work.filter(w => !w.v); const n = Math.min(6, 3 + S.town.filter(t => t[0] === 'house').length); while (G.work.length < n) G.work.push({ look: 'work' + G.work.length % 3, x: 480 + G.work.length * 14, z: 876, yaw: 0, walk: 0, go: 0, st: 0, n: G.work.length * 60, spot: null }); S.town.forEach((t, i) => { const [x, z] = door(t); G.work.push({ v: 1, look: 'work' + i % 3, x, z, yaw: 0, walk: 0, go: 0, st: 0, n: i * 50, spot: null, at: [x, z], crew: t[0], lv: lvl(t) }); }); }
function stroll(w) { w.go *= .8; if (G.raid) { w.in = 1; return; } w.in = 0; if (chopJob(w)) return; if (!w.spot) w.spot = [w.at[0] + rnd(44) - 22, w.at[1] + rnd(12)]; if (hyp(w.x - w.spot[0], w.z - w.spot[1]) > 3) { step(w, ...w.spot); w.x -= Math.sin(w.yaw) * .35; w.z -= Math.cos(w.yaw) * .35; } else if (++w.n > 200) { w.n = rnd(90) | 0; w.spot = null; } }

const deadly = () => G.raid && siege();
function goDown(u) { u.st = 'bleed'; u.hp = 0; u.n = u.max0 = 1320 + 780 * LV('healer'); u.save = 0; u.tgt = null; sfx('die'); toast(`${u.m.n} is down! Get to them!`, 240); hint('bleed', `${u.m.n} is dying. Stand next to them until the ring fills up.`); }
function bleeding(u) {
  const p = G.p; if (up(p) && hyp(p.x - u.x, p.z - u.z) < 24) u.save += 1; else if (men().some(q => sk(q, 'healer') && hyp(q.x - u.x, q.z - u.z) < 34)) u.save += .4; if (u.save >= 55) { u.st = 'dead'; u.n = 60; u.m.out = 1; u.m.b = clamp((u.m.b || 0) + 2, -5, 6); sfx('secret'); bits(u.x, 10, u.z, 12, '#ffe9a0', 1.6, 1); toast(`${u.m.n} is safe. They'll remember that.`); return; }
  if (--u.n <= 0) { u.st = 'dead'; u.n = 60; if ((G.fell || 0) < (S.loss ? 1 : 2)) { G.fell = (G.fell || 0) + 1; die(u.m); } else { u.m.out = 1; toast(`${u.m.n} crawled to safety.`); } }
}
const power = u => { const v = !u.team && perk('voice') && hyp(u.x - G.p.x, u.z - G.p.z) < 120 ? 1 + .12 * perk('voice') : 1; if (u.team || !u.m) return (u.pw || 1) * v; return v * (1 + .07 * (level(u.m) - 1) + .09 * sk(u, 'sharp') + (loyal(u.m) ? .15 : 0) + (u.m.grief ? .35 : 0) + .06 * (S.forge || 0)) * (G.u.some(q => q !== u && sk(q, 'leader') && alive(q) && hyp(q.x - u.x, q.z - u.z) < 60) ? 1.15 : 1) * (u.amb > G.t ? 2 : 1); }, pace = u => sk(u, 'quick') ? 1.12 + .03 * sk(u, 'quick') : 1;

function useMove() {
  const p = G.p; if (trapReady()) return spring(); if ((p.m || 0) < 8 || !up(p) || p.st === 'roll' || G.build) return; const k = special(); p.m = 0; G.shake = 8;
  if (k === 'cry') { sfx('charge'); bits(p.x, 16, p.z, 26, '#ffe9a0', 4, 1); for (const u of foes()) if (hyp(u.x - p.x, u.z - p.z) < 95) { u.kx += (u.x - p.x) * .05; u.kz += (u.z - p.z) * .05; if (!KIND[u.k].boss && u.k !== 'cat' && u.k !== 'ram') { u.st = 'stun'; u.n = 70; } } for (const m of men()) if (hyp(m.x - p.x, m.z - p.z) < 130) m.hp = Math.min(m.max, m.hp + 25); toast('HOLD FAST!', 70); }
  if (k === 'rain') { let q = null, bd = 230; for (const u of foes()) { const d = hyp(u.x - p.x, u.z - p.z); if (d < bd) { bd = d; q = u; } } q = q || { x: p.x + Math.sin(p.yaw) * 90, z: p.z + Math.cos(p.yaw) * 90 }; for (let i = 0; i < 11; i++) drop(q.x + (i ? rnd(110) - 55 : 0), q.z + (i ? rnd(110) - 55 : 0), 21, 34 + i * 5, 26, { ...(era() ? { ball: 1 } : { rain: 1 }), ours: 1 }); sfx('tell'); }
  if (k === 'slam') { sfx('boom'); G.shake = 16; p.st = 'spin'; p.n = p.len = 24; p.done = 1; for (const [r, n] of [[30, 8], [60, 12], [90, 16]]) for (let i = 0; i < n; i++) bits(p.x + Math.sin(i / n * 6.28) * r, 2, p.z + Math.cos(i / n * 6.28) * r, 1, ['#b0a08c', '#d8ccb8'], 1.5); for (const u of foes()) if (hyp(u.x - p.x, u.z - p.z) < 92) hurt(u, 45, p.x, p.z, { hero: 1, heavy: 1, kb: 5 }); if (G.land) for (const [i, b] of [...B]) if (b.e && hyp(mid(i)[0] - p.x, mid(i)[1] - p.z) < 60) hitBuild(i, 120); }
  if (k === 'charge') { p.st = 'rush'; p.n = 30; p.hits = []; sfx('spin'); }
}
function rush(p) { move(p, Math.sin(p.yaw) * 5, Math.cos(p.yaw) * 5); p.go = 1; p.walk += .5; p.inv = Math.max(p.inv, 2); bits(p.x, 3, p.z, 1, '#ffe9a0', 1, 1); for (const u of foes()) if (!p.hits.includes(u) && hyp(u.x - p.x, u.z - p.z) < 26) { p.hits.push(u); hurt(u, 34, p.x, p.z, { hero: 1, heavy: 1, kb: 6 }); sfx('hit'); G.shake = 6; } if (--p.n <= 0) p.st = 'go'; }

function mount() { const p = G.p, h = G.horse; if (!h) return; p.ride = 1; p.x = h.x; p.z = h.z; h.flee = 0; sfx('step'); hint('ride', 'Ride right through them. A big hit will knock you off, though.'); }
function unseat() { const p = G.p; if (!p.ride) return; p.ride = 0; Object.assign(G.horse, { x: p.x, z: p.z, yaw: p.yaw, flee: hot() ? 1 : 0 }); }
function horseTick() {
  const p = G.p, h = G.horse; if (!h) return; if (p.ride) { h.x = p.x; h.z = p.z; h.yaw = p.yaw; h.go = p.go; h.walk = p.walk * .7; if (p.go > .6 && p.st !== 'down') for (const u of foes()) if (hyp(u.x - p.x, u.z - p.z) < 17 && !(u.tr > G.t) && !KIND[u.k].s) { u.tr = G.t + 80; did('trample'); hurt(u, 12 * (1 + perk('rider')), p.x, p.z, { hero: 1, heavy: 1, kb: 5 }); sfx('hit'); G.shake = 4; } return; }
  h.go = (h.go || 0) * .8; if (h.flee) { const [x, z] = G.land ? [350, 1010 + south()] : near([440, 940]); if (hyp(h.x - x, h.z - z) < 6) h.flee = 0; else { const d = hyp(x - h.x, z - h.z); h.yaw = Math.atan2(x - h.x, z - h.z); h.x += (x - h.x) / d * 2.6; h.z += (z - h.z) / d * 2.6; h.go = 1; h.walk = (h.walk || 0) + .3; } }
}

const inTrap = u => { const t = S.plan; return t.t === 'ice' ? Math.abs(u.z - 496) < 24 && Math.abs(u.x - t.x) < 104 && Math.abs(u.x - 320) > 32 : hyp(u.x - t.x, u.z - t.z) < (t.t === 'amb' ? 120 : 60); }, trapReady = () => G.raid && S.plan && !S.plan.used && foes().some(inTrap);
function planMenu() {
  const big = [frozen() && 'ice', 'oil', 'amb', helped('hask') && 'rock'].filter(Boolean), c = { oil: { wood: 10 }, rock: { stone: 12 } }; const set = k => () => { ui = null; if (k === 'amb' && S.men.filter(m => !m.away).length < 4) return toast('You need at least four people for that.'); if (c[k] && !afford(c[k])) return toast(`You need ${cost(c[k])}.`); G.plan = { trap: k }; toast(k === 'ice' ? 'Walk to the river and pick where the ice breaks.' : 'Walk to where you want it.', 300); };
  ui = { k: 'menu', title: 'Plan the siege', text: `Coming: ${list(raidNow())}.${S.plan ? ` Trap set: ${TRAP[S.plan.t][0].toLowerCase()}.` : ' You can set one trap. You decide when it goes off.'}`, opts: [...(S.plan ? [] : big.map(k => [TRAP[k][0], set(k), { sub: TRAP[k][2] }])), ['Give people places', () => { ui = null; G.plan = { post: 0 }; toast('Walk somewhere and tap to put each person there.', 300); }, { sub: S.men.some(m => m.p) ? `${S.men.filter(m => m.p).length} placed. Everyone else follows you.` : 'They\'ll hold that spot until you call them.' }], ['Done', () => { ui = null; }]] };
}
const posts = () => band(S.men.filter(here));
function planA() {
  const p = G.p, P = G.plan; if (P.trap) { if (p.z < 400 || (P.trap === 'ice' && Math.abs(p.z - 496) > 44)) return toast(P.trap === 'ice' ? 'It has to be by the river.' : 'That\'s too far north.'); const c = { oil: { wood: 10 }, rock: { stone: 12 } }[P.trap]; if (c && !afford(c)) { G.plan = null; return toast(`You need ${cost(c)}.`); } if (P.trap === 'oil') S.wood -= 10; if (P.trap === 'rock') S.stone -= 12; S.plan = { t: P.trap, x: Math.round(p.x), z: P.trap === 'ice' ? 496 : Math.round(p.z) }; G.plan = null; sfx('door'); toast(`${TRAP[P.trap][0]}: ready. A gold button will appear when they walk into it.`, 330); hint('trap', 'Wait until lots of them are in it.'); return save(); }
  const m = posts()[P.post]; if (!m) { G.plan = null; return; } m.p = [Math.round(p.x), Math.round(p.z)]; m.pw = G.out || ''; const u = G.u.find(q => q.m === m); if (u) { u.post = m.p; u.held = 1; } sfx('blip'); planC();
}
function planC() { if (G.plan.trap) return; if (++G.plan.post >= posts().length) { G.plan = null; toast('Everyone knows where to stand.'); save(); } }
function spring() {
  const t = S.plan; t.used = 1; G.shake = 14; const L = foes().filter(inTrap); sfx('boom'); if (t.t === 'oil') { G.burn = { x: t.x, z: t.z, r: 60, n: 520 }; for (const u of L) hurt(u, 24, t.x, t.z, { big: 1, by: { m: null } }); }
  if (t.t === 'rock') for (let i = 0; i < 9; i++) drop(t.x + (i ? rnd(100) - 50 : 0), t.z + (i ? rnd(100) - 50 : 0), 30, 30 + i * 6, 60, { ours: 1 });
  if (t.t === 'ice') { sfx('splash'); for (const u of L) { bits(u.x, 4, u.z, 10, ['#bfe3ee', '#ffffff', '#5a93d6'], 2.4); hurt(u, KIND[u.k].boss ? 220 : 9999, u.x, u.z - 4, { big: 1, heavy: 1, hero: 1 }); } G.hole = t.x; }
  if (t.t === 'amb') { for (const u of G.u) if (u.hide) { u.hide = 0; u.held = 0; u.amb = G.t + 720; u.tgt = L.sort((a, b) => hyp(a.x - u.x, a.z - u.z) - hyp(b.x - u.x, b.z - u.z))[0]; } for (const u of L) if (!KIND[u.k].boss && !['ram', 'cat'].includes(u.k)) { u.st = 'stun'; u.n = 110; } G.order = 2; }
  toast(L.length > 1 ? `Got ${L.length} of them!` : 'Got one!', 160);
}
function takePlaces() {
  G.fell = 0; G.plan = null; G.site = 0; G.fireOrder = G.volley = null; for (const u of men()) if (u.m && u.m.p && (u.m.pw || '') === (G.out || '')) { u.post = u.m.p; u.held = 1; u.pf = flow([tileAt(...u.post)], 0); } if (deadly() && !S.warned) { S.warned = 1; toast('This is a siege. If someone goes down, get to them before their time runs out.', 420); } if (!siege()) S.plan = null; if (S.plan && S.plan.t === 'amb') { const L = men().filter(u => u.m && !u.m.p && u.k === 'spear').slice(0, 3); L.forEach((u, i) => { u.hide = 1; u.held = 1; u.post = [S.plan.x + i * 16 - 16, S.plan.z]; if (free(...u.post, 0)) { u.x = u.post[0]; u.z = u.post[1]; } }); if (!L.length) S.plan = null; }
}
function siegeOver(won, big) {
  for (const u of G.u) { if (u.st === 'bleed') { u.st = 'go'; u.hp = u.max * .3; } u.held = u.hide = u.amb = u.mv = 0; u.focus = u.pf = null; } S.plan = null; G.burn = null; G.hole = 0; if (won) { for (const m of S.men) if (!m.away) m.xp = (m.xp || 0) + (big ? 3 : 1); gainWeps(); for (const m of [...S.men]) if (m.go && !jobOf(m.n) && S.raid >= m.go) { S.men = S.men.filter(q => q !== m); (S.left2 = S.left2 || []).push(m.n); const u = G.u.find(q => q.m === m); if (u) { u.st = 'dead'; u.n = 60; } S.bye = m.n; } if (big) S.bait = 0; }
}
function extra(o, n) {
  if (S.final === 1) { const k = 1 - .18 * Math.min(3, S.loss || 0), f = q => Math.max(1, Math.round(q * k)); return { raider: f(11), shield: f(5), archer: f(6), brute: f(3), rider: f(5), ram: S.loss ? 1 : 2, cat: S.loss ? 0 : 1, dray: 1 }; } if (n > 2 && !S.loss) { const r = Math.min(4, 1 + (n - 3 >> 1)); o.rider = r; o.raider = Math.max(2, (o.raider || 0) - r); } if (S.bait && n % 3 === 2) o.ram = o.cat = 0; return o;
}
function lance(u, q) { const h = q === G.p; if (h ? wep() !== 'spear' || G.p.ride || !up(G.p) || Math.abs(angle(G.p.yaw, Math.atan2(u.x - G.p.x, u.z - G.p.z))) > 1.1 : !['spear', 'pike'].includes(q.k)) return false; hurt(u, h ? 60 : 16, q.x, q.z, { hero: h, heavy: 1, kb: 1, by: q }); if (h) float('Braced!', q.x, 40, q.z); sfx('counter'); return h; }

function folkTick() {
  const p = G.p; horseTick(); if (!hot() && !G.land && G.t % 20 === 0) { const u = men().find(q => q.m && hyp(q.x - p.x, q.z - p.z) < 24); if (u && u !== G.met) { G.met = u; float(u.m.n, u.x, 44, u.z); } } if (G.gain && !ui && (!G.toast || G.gain[1]-- <= 0)) { const k = G.gain[0]; G.gain = null; toast(`They left a ${WEPS[k].n.toLowerCase()} behind, and now it's yours. The small button on the right switches weapons.`, 400); } if (G.new && --G.new[1] <= 0) G.new = null;
  if (G.burn) { const b = G.burn; if (G.t % 20 === 0) for (const u of foes()) if (hyp(u.x - b.x, u.z - b.z) < b.r) hurt(u, 9, u.x, u.z, { big: 1, kb: 0 }); if (--b.n <= 0) G.burn = null; } if (G.t % 30 === 0) for (const u of men()) { const h = sk(u, 'healer'), b = sk(u, 'builder'); if (h) { for (const q of men()) if (q.hp < q.max && hyp(q.x - u.x, q.z - u.z) < 64) q.hp = Math.min(q.max, q.hp + 1 + h * .6); if (up(p) && p.hp < heroMax() && hyp(p.x - u.x, p.z - u.z) < 64) p.hp = Math.min(heroMax(), p.hp + .5 + h * .3); } if (b && G.raid) for (const [i, w] of B) if (!w.e && w.hp < hpOf(w.k) && hyp(mid(i)[0] - u.x, mid(i)[1] - u.z) < 70) { w.hp = Math.min(hpOf(w.k), w.hp + 3 + b * 2); break; } }
  if (!G.raid && !G.land && !ui && !(G.rest > 0) && !G.duel && !G.kneel && !S.run && !G.out) { if (!S.paid) { backPay(); if (ui) return; } if (!S.owed2) { woodBack(); if (ui) return; } if (S.mourn && S.mourn.length) return mourn(); if (S.bye) { const n = S.bye; S.bye = 0; return say([`${n} is gone in the morning. The bed is made.`], save); } if (S.angry && !G.toast) { const m = S.men.find(q => q.n === S.angry); S.angry = 0; if (m && m.go) toast(`${m.n} is packing. Talk to them at the fire before the next fight.`, 420); } if (S.raid > 0 && S.nudge !== S.raid && !G.toast && G.t % 60 === 0) { S.nudge = S.raid; const L = [beat() && 'Wren wants to talk to you by the hall.', S.men.some(wants) && 'Somebody at the fire wants to talk to you.', waiting() && 'New people are waiting on the south road.', !S.R && S.won && LK.some(k => (lord(k).out || lord(k).kneel) && !S.outs[k]) && 'You can start a second base now. Look at the war map.'].filter(Boolean); if (L.length) toast(L[0], 330); } }
}
function folkSpot() {
  const p = G.p, near = (q, r) => hyp(p.x - q[0], p.z - q[1]) < r, h = G.horse; if (!up(p) || G.duel) return null; const calm = !hot(); if (p.ride && !calm) return ['Leap', roll]; if (h && !p.ride && !h.flee && near([h.x, h.z], 26) && (G.land || !calm)) return ['Ride', mount]; if (!calm) return null;
  if (G.land) return G.land === 'harrow' && !foes().length && near([320, 292], 48) ? ['Search', search] : p.ride && p.z <= 1000 + south() ? ['Get off', unseat] : null; if (G.envoy && !G.envoy.leave && near([G.envoy.x, G.envoy.z], 34)) return null;
  if (waiting() && near([320, 1024], 42)) return ['Welcome', welcome]; if (plea() && near(askAt(), 40)) return ['Listen', hearOut]; if (elderHere() && near(elderAt(), 26)) return ['Talk', elderTalk]; if (near(PIT, 38)) return ['Sit', () => { unseat(); sit(); }]; if (near(WREN, 25)) return ['Talk', wrenTalk]; if (near(TABLE, 30) || near(YARD, 40) || near(BELL, 32)) return null; for (const t of S.town) if (near(door(t), 24)) { if (t[0] === 'smithy') return ['Forge', forge]; if (t[0] === 'inn') return ['Drink', drink]; if (t[0] === 'barracks') return ['Soldiers', () => openRealm('army')]; if (t[0] === 'pad' && shipOn()) return ['Ship', openShip]; if (t[0] === 'library') return ['Learn', () => openRealm('learn')]; if (t[0] === 'market') return ['Trade', trade]; if (t[0] === 'gaol' && S.R) return ['Gaol', () => openRealm('court', 'jail')]; }
  if (h && !p.ride && near([h.x, h.z], 26)) return ['Ride', mount]; return p.ride ? ['Get off', unseat] : null;
}
function search() {
  say(['The chapel burned hotter than anything else here. The fire started inside and spread out.', 'Under the altar there\'s an iron box. It\'s open. Whatever was in it is ash now.', 'One of the sellswords was carrying a letter. Half of it is left.', '"...will pay whatever you ask for the page with the Holdfast child on it. I only need to know the name..."', 'It\'s written on the back of a grain bill. There\'s no signature. You\'ve seen that handwriting before, but you can\'t think where.', 'Behind the chapel, something kicks a stable door.'], () => { S.story.harrow = 1; S.horse = 1; sfx('secret'); card('A horse', 'It bites, but only a little'); save(); travel(null); });
}
function modeA() { if (G.site) { settle(); return 1; } if (G.plan) { planA(); return 1; } } function modeB() { if (G.site || G.plan) { endSite(); G.plan = null; save(); return 1; } } function modeC() { if (G.plan) { planC(); return 1; } if (G.site) return 1; }
function swap() { const L = fieldWeapons(); if (G.build || G.site || G.plan || L.length < 2) return; const p = G.p; if (p.st !== 'go') return; S.wep = L[(L.indexOf(wep()) + 1) % L.length]; p.ch = 0; p.combo = 0; sfx('blip'); if (!S.hint['w' + S.wep]) { S.hint['w' + S.wep] = 1; toast(WEPS[S.wep].tip, 300); } else toast(WEPS[S.wep].n, 50); }
const label = () => G.site ? ['Build here', 'Cancel', ''] : G.plan ? (G.plan.trap ? ['Set here', 'Cancel', ''] : [`Put ${posts()[G.plan.post] ? posts()[G.plan.post].n : ''}`, 'Done', 'Skip']) : null;
