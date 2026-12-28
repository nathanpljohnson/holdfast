Object.assign(KIND, {
  climber: { hp: 40, dmg: 7, r: 20, wind: 26, rec: 22, cd: 32, sp: 1.02, name: 'climber' }, torch: { hp: 44, dmg: 8, r: 118, wind: 48, rec: 26, cd: 120, sp: .74, shoot: 1, name: 'fire thrower' },
  pav: { hp: 120, dmg: 9, r: 21, wind: 38, rec: 40, cd: 46, sp: .5, name: 'big shield', turn: .03, guard: 1 }, keg: { hp: 34, dmg: 6, r: 20, wind: 34, rec: 26, cd: 40, sp: .98, name: 'powder runner' }
});
Object.assign(PIECE, {
  moat: { n: 'Moat', wood: 2, hp: 1 }, draw: { n: 'Drawbridge', wood: 5, stone: 3, hp: 280 }, oil: { n: 'Oil pot', wood: 4, stone: 2, hp: 150 }, cata: { n: 'Catapult', wood: 10, stone: 8, hp: 160 }
});
const LOCK = { stone: () => helped('hask') || knows('masonry'), moat: () => S.raid > 1, oil: () => S.raid > 2, draw: () => S.raid > 2, cata: () => S.raid > 3 }, NEWS = { 2: 'Moats. Everyone wades slowly, riders stop, powder gets wet, and walls beside water won\'t burn.', 3: 'Oil pots, which pour on anyone close, and drawbridges, which nobody can climb.', 4: 'Catapults. They flatten big shields and crowds.', 5: 'A stone keep around your hall, with two archers on top.' };
const SCALE = ['wall', 'gate'], gateish = b => b.k === 'gate' || b.k === 'draw', burnable = i => { const b = B.get(i); return !!b && !b.e && !b.fire && !['stone', 'moat', 'cata'].includes(b.k) && ![1, -1, TW, -TW, TW + 1, TW - 1, 1 - TW, -1 - TW].some(d => { const q = B.get(i + d); return q && q.k === 'moat'; }); };
for (const l of ['', '_marr', '_hask', '_sell', '_harrow']) { const c = LOOK['raider0' + l]; LOOK['climber' + l] = { ...c, beard: 0, hair: '#2f2830', band: '#f1e6cf', legs: '#2f2a34' }; LOOK['torch' + l] = { ...c, beard: 0, hood: '#8a3a1c' }; LOOK['pav' + l] = { ...LOOK['shield' + l], helm: '#4a4656' }; LOOK['keg' + l] = { ...c, hair: '#8a4a2a', beard: 0, cap: '#2f2a34' }; }
let FC = null; const climbTo = () => FC || (FC = flow(hallTiles(), 2));
function warned(k) {
  hint(k, { climber: 'Climbers go right over wooden walls. Hit them while they\'re on top. Oil pots, stone and drawbridges stop them.', torch: 'Fire throwers burn wood from far away. Walls next to a moat won\'t catch fire.', pav: 'Big shields shrug off arrows. Smash them with a held swing, or use oil and catapults.', keg: 'That one\'s carrying powder. Drop them near their friends, or let a moat soak it.' }[k]);
}
function wade(u) {
  if (u.k === 'keg' && !u.wet) { u.wet = 1; sfx('splash'); bits(u.x, 6, u.z, 8, ['#bfe3ee', '#5a93d6'], 2); float('Soaked!', u.x, 34, u.z); }
  if (u.k !== 'ram') return 0; u.fill = (u.fill || 0) + 1; if (u.fill > 100) { u.fill = 0; fellAt(tileAt(u.x, u.z), 'moat'); B.delete(tileAt(u.x, u.z)); replan(); sfx('boom'); bits(u.x, 4, u.z, 14, ['#8a7a5c', '#c9b184'], 2); toast('The ram filled in part of your moat!'); } return 1;
}
function keg(u, sp) {
  if (u.lit) { if (--u.lit <= 0) { u.st = 'dead'; u.n = 50; } return; } const light = () => { u.lit = 44; blow(u, 44); sfx('tell'); }, p = G.p;
  if ((up(p) && hyp(p.x - u.x, p.z - u.z) < 20) || (Math.abs(u.x - HALL.x) < HALL.w / 2 + 14 && Math.abs(u.z - HALL.z) < HALL.d / 2 + 14)) return light();
  const j = down(FH, u); if (j < 0) return; const [x, z] = mid(j); if (shut(j, 1) && B.has(j) && hyp(x - u.x, z - u.z) < 21) return light(); walk(u, x, z, sp);
}
const blow = (u, n) => drop(u.x, u.z, 44, n, 22, { keg: 1, bd: 150, hd: 40 });
function toss(u) {
  if (u.cd > 0 || u.tgt) return 0; let b = -1, bd = 122; for (const i of B.keys()) { const [x, z] = mid(i), d = hyp(x - u.x, z - u.z); if (d < bd && burnable(i)) { bd = d; b = i; } } if (b < 0) return 0;
  const [x, z] = mid(b); face(u, x, z, 9); u.cd = 190; u.st = 'rec'; u.n = 26; u.throw = 20; flame(x, z); return 1;
}
const flame = (x, z) => { drop(x, z, 18, 54, 8, { flame: 1 }); sfx('spit'); };
function ignite(q) { let n = 0; for (const i of [...B.keys()]) if (hyp(mid(i)[0] - q.x, mid(i)[1] - q.z) < q.r && burnable(i)) { B.get(i).fire = 700; n++; } if (n) hint('fire', 'They set a wall on fire! Swing at it to beat out the flames.'); }
function engineer(i, b) {
  b.cd = (b.cd || 0) - 1; if (b.throw > 0) b.throw--; if (b.cd > 0 || !G.raid) return; const [x, z] = mid(i), L = foes().filter(u => !u.duel);
  if (b.k === 'oil') { const N = L.filter(u => hyp(u.x - x, u.z - z) < 42); if (!N.length) { b.cd = 8; return; } b.cd = 340; b.throw = 40; sfx('boom'); bits(x, 16, z, 20, ['#ffb04a', '#ff7a2a', '#3a2a2a'], 2.6, 1); for (const u of N) hurt(u, u.k === 'climber' ? 60 : 30, x, z, { big: 1, heavy: 1, kb: 3 }); b.glow = 60; return; }
  let q = null, best = 0; for (const u of L) { const d = hyp(u.x - x, u.z - z); if (d < 64 || d > 300) continue; const n = 1 + L.filter(w => w !== u && hyp(w.x - u.x, w.z - u.z) < 32).length + (u.k === 'pav' ? 1 : 0) + rnd(.5); if (n > best) { best = n; q = u; } }
  if (!q) { b.cd = 20; return; } const v = q.go > .4 ? KIND[q.k].sp * 52 : 0; b.cd = 230; b.throw = 24; b.yaw = Math.atan2(q.x - x, q.z - z); if (ourGun()) return fireCannon({ x, z, team: 0 }, q.x + Math.sin(q.yaw) * v, q.z + Math.cos(q.yaw) * v); drop(q.x + Math.sin(q.yaw) * v, q.z + Math.cos(q.yaw) * v, 32, 56, 42, { ours: 1 }); sfx('axe');
}
const KEEP = { wood: 30, stone: 45 }, seat = () => G && G.out && S.outs[G.out] || S, hallMax = () => G && G.out ? 400 : S.keep ? 900 : 500, BAT = [[-44, 26], [44, 26]];
function buildKeep() { if (!afford(KEEP)) return toast(`You need ${cost(KEEP)}.`); spend(KEEP); S.keep = 1; S.hall = hallMax(); G.build = G.top ? 1 : 0; sfx('boom'); sfx('level'); G.shake = 12; for (const [x, z] of BAT) bits(HALL.x + x, 30, HALL.z + z, 26, ['#9297a6', '#a8adb9', '#d8ccb8'], 3); card('The stone keep', 'Your hall is almost twice as hard to break'); save(); }
function keepTick() { if (!S.keep || G.out || G.land) return; G.bat = G.bat || [0, 30]; BAT.forEach(([a, c], k) => { if (--G.bat[k] > 0) return; const x = HALL.x + a, z = HALL.z + c; let q = null, bd = 190; for (const u of foes()) { const d = hyp(u.x - x, u.z - z); if (d < bd && !u.duel) { bd = d; q = u; } } G.bat[k] = q ? 60 : 12; if (q) shoot({ x, z, team: 0, dmg: 11, k: era() ? 'postgun' : '' }, q.x, q.z, 60); }); }

const COUNTER = { climber: ['wooden walls', 'They\'re bringing climbers. Oil pots and drawbridges stop those.'], torch: ['all that wood', 'They\'re bringing fire. Dig a moat beside your walls, or build in stone.'], pav: ['your archers', 'They\'re bringing big shields. Oil and catapults break those.'], keg: ['your gates', 'They\'re bringing powder. Shoot the runners early, or let a moat soak them.'] };
function theme(n) {
  if (n < 3 || S.final === 1 || S.run) return null; if (S.th && S.th.n === n) return S.th.k; const c = k => S.b.filter(b => b[1] === k).length, was = S.th && S.th.k;
  const sc = { climber: c('wall') * .4 - c('oil') * 2 + 2, torch: (c('wall') + c('gate') + c('spikes') + c('tower')) * .3 - c('moat') * .5 + 1, pav: c('tower') * 2 + S.men.filter(m => m.k === 'bow').length * 1.5 - c('cata') * 3, keg: c('gate') + c('stone') + c('draw') * 2 + 1.5 }, k = n < 7 ? ['climber', 'torch', 'pav', 'keg'][n - 3] : Object.keys(sc).filter(q => q !== was).sort((a, b) => sc[b] - sc[a])[0]; S.th = { n, k }; return k;
}
function themed(o, n) {
  const k = theme(n); if (!k || (S.loss || 0) > 1) return o; const m = Math.min(5, { climber: 3, torch: 2, pav: 3, keg: 2 }[k] + (n > 6 ? 1 : 0) + (n > 10 ? 1 : 0)); o[k] = m; o.raider = Math.max(2, (o.raider || 0) - Math.ceil(m * .7)); if (k === 'pav') o.shield = 0; if (n > 8 && k !== 'keg') { o.keg = 1; } return o;
}
const scouts = () => { const k = theme(S.raid), a = attacker(); return k && !(S.loss > 1) ? `${a ? LORD[a].n + '\'s' : 'Their'} scouts saw ${COUNTER[k][0]}. ${COUNTER[k][1]}` : ''; };

const STALL = 900, LULL = 480;
const pressIn = u => { const K = KIND[u.k]; if (!u.raid || !K.shoot || K.boss) return K.r; u.press = (u.press || 0) + 1; return Math.max(Math.min(80, K.r), K.r - Math.max(0, u.press - 240) * .4); };
function stallTick() {
  if (G.duel) return; if (invLeft()) { G.stall = null; return; }
  const L = G.u.filter(u => u.raid && alive(u)), Q = G.stall || (G.stall = { t: 0, long: 0, hp: 1e9, hall: 1e9, far: 1e9, wave: 1e9, n: 0, b: 0, lull: 0, nf: 1e9 }); Q.t++; Q.long++; Q.lull++; if (G.wt % 30) return;
  const hp = L.reduce((a, u) => a + u.hp, 0), hall = seat().hall, far = L.reduce((a, u) => a + Math.min(400, FH[tileAt(u.x, u.z)] || 0), 0), wave = G.wave.length, bs = [...B.values()].reduce((a, q) => a + q.hp, 0), b = bs + men().reduce((a, u) => a + u.hp, 0) + G.p.hp, more = wave !== Q.lw;
  if (wave < Q.wave || hp < Q.hp - .5 || hall < Q.hall || far < Q.far - 1) { Q.t = Q.long = 0; Q.hp = hp; Q.hall = hall; Q.far = far; Q.wave = wave; } else if (b < Q.b - .5) Q.t = 0; Q.b = b;
  const O = up(G.p) ? [G.p, ...men()] : men(); if (more || far < Q.nf - 1 || bs < Q.bs - .5 || L.some(u => Math.abs(u.x - HALL.x) < 110 && Math.abs(u.z - HALL.z) < 100 || O.some(q => hyp(q.x - u.x, q.z - u.z) < 150))) Q.lull = 0; Q.nf = Math.min(Q.lull ? Q.nf : 1e9, far); Q.bs = bs; Q.lw = wave;
  if (Q.t < STALL && Q.long < STALL * 5 && Q.lull < LULL) return; const n = Q.n + 1; G.stall = null;
  if (n > 2) { for (const u of L) { u.st = 'dead'; u.n = 30; } G.wave = []; toast('The rest of them lost their nerve and ran.', 300); return; }
  for (const q of G.wave) q.at = G.wt; const s = G.out ? 1 : -1, D = n < 2 ? clamp((G.p.z - HALL.z) * s + 130, 120, 330) : 120; L.forEach((u, i) => { if (u.k === 'pod') return; const h = [HALL.x + (i % 8 - 3.5) * 24, HALL.z + s * (120 + (i >> 3) * 18)]; let p = near([h[0], h[1] + s * (D - 120)], 1); if (!(FH[tileAt(...p)] < 1e8)) p = near(h, 1); Object.assign(u, { x: p[0], z: p[1], st: 'go', n: 0, kx: 0, kz: 0, cd: 20, jam: 0, slip: 0, mark: null, tgt: null, hide: 0, seenTarget: null, squadPost: null }); bits(p[0], 6, p[1], 6, '#c9b184'); });
  G.stall = { t: 0, long: 0, hp: 1e9, hall: 1e9, far: 1e9, wave: 1e9, n, b: 0, lull: 0, nf: 1e9 }; if (L.length) { sfx('bell'); toast(n < 2 ? 'Here come the rest of them!' : 'They found another way in. They\'re at the hall!', 300); }
}
function near(q, team = 0) { const [x, z] = q; if (free(x, z, team)) return [x, z]; for (let r = 8; r < 150; r += 8) for (let a = 0; a < 12; a++) { const X = x + Math.sin(a * .5236) * r, Z = z + Math.cos(a * .5236) * r; if (free(X, Z, team)) return [X, Z]; } return [x, z]; }
const SQUAD = [['all', 'Everyone'], ['close', 'Fighters'], ['bow', 'Archers']], squad = who => men().filter(u => !u.hide && u.k !== 'ram' && (who === 'all' || (who === 'bow') === !!KIND[u.k].shoot));
function send(who, q, prey) {
  const L = squad(who); if (!L.length) return toast('Nobody to send.'); const t = prey ? [prey.x, prey.z] : near(q), f = flow([tileAt(...t)], 0); if (!prey && !L.some(u => f[tileAt(u.x, u.z)] < 1e8)) return toast('They can\'t get there.');
  L.forEach((u, i) => { const r = i ? 15 + (i > 6 ? 14 : 0) : 0, a = i * 1.047; u.held = 1; u.mv = 900; u.pf = f; u.tgt = null; u.focus = prey || null; u.post = near([t[0] + Math.sin(a) * r, t[1] + Math.cos(a) * r]); }); G.mark = { x: t[0], z: t[1], n: 260, u: prey || null }; sfx('bell'); toast(prey ? `Get that ${KIND[prey.k].name}!` : 'On our way!', 80);
}
function follow(u, x, z, sp) { if (u.pf && hyp(x - u.x, z - u.z) > 24) { const j = down(u.pf, u); if (j >= 0) { const [a, b] = mid(j); return walk(u, a, b, sp); } } return walk(u, x, z, sp); }
const wallBy = u => { if (G.land && !KIND[u.k].shoot) for (const [i, w] of B) if (w.e && hyp(mid(i)[0] - u.x, mid(i)[1] - u.z) < 30) return true; return false; };
function sent(u, sp) { if (wallBy(u) && (!u.focus || hyp(u.focus.x - u.x, u.focus.z - u.z) > 40)) { u.tgt = null; return 0; } if (u.focus) { if (!alive(u.focus) || u.focus.st === 'kneel') { u.focus = null; u.held = u.mv = 0; u.pf = null; return 0; } const d = hyp(u.focus.x - u.x, u.focus.z - u.z); if (d < 90) { u.tgt = u.focus; return 0; } if (G.t % 45 === 0) u.pf = flow([tileAt(u.focus.x, u.focus.z)], 0); follow(u, u.focus.x, u.focus.z, sp * 1.5); return 1; } if (u.mv > 0) { u.mv--; if (hyp(u.post[0] - u.x, u.post[1] - u.z) < 12) u.mv = 0; else if (!u.tgt) { follow(u, ...u.post, sp * 1.5); return 1; } } return 0; }
const called = () => men().some(u => u.held && !u.hide);

const REST = 2700, canRun = () => S.end === 2 && !S.run && !G.out;
function nightOf(n) {
  const c = (a, b, m) => Math.min(m, Math.floor(a + n * b)), o = { raider: c(4, .7, 9), shield: c(1, .4, 5), archer: c(1, .4, 5), brute: c(0, .22, 3), rider: c(0, .25, 4) }, K = ['climber', 'torch', 'pav', 'keg']; o[K[n % 4]] = c(2, .2, 5); if (n > 5) o[K[(n + 2) % 4]] = c(0, .2, 3); if (n % 5 === 4) { o.ram = n > 13 ? 2 : 1; if (n > 13) o.cat = 1; if (n % 10 === 9) o.dray = 1; o.raider = Math.min(6, o.raider); o.brute = Math.min(2, o.brute); } return o;
}
function startRun() { S.ev = null; const snap = JSON.stringify(S); S.run = { n: 0, snap, fell: [], toll: [] }; S.left = 1500; S.loss = 0; G.envoy = null; sfx('bell'); card('Endless nights', 'How long can you hold?'); toast('When the hall falls, your people and walls come back. You keep everything you win and build.', 420); save(); }
const fellAt = (i, k) => { if (S.run && S.run.fell && !G.out) S.run.fell.push([i, k]); };
const nightPay = n => { const o = { wood: 0, stone: 0, food: 0 }; for (let i = 0; i < n; i++) { const g = 5 + (S.raid + i) * 2, big = i % 5 === 4; addTo(o, { wood: g + 3 + (big ? 10 : 0), stone: g + (big ? 8 : 0), food: g + 1 }); for (const l in S.outs || {}) addTo(o, GIVES[l] || {}); } return o; };
function woodBack() { S.owed2 = 1; if (!S.R || !(S.R.t > 1)) return; gainAll({ wood: 1000 }); const g = mine().some(r => prov(r).gov && prov(r).ord) || seatOf('steward') || seatOf('marshal'); say([g ? 'Wren|Your wood kept shrinking while you were on the road. Your own people were building with it, and nobody asked you.' : 'Wren|Your wood kept shrinking while you were on the road. That shouldn\'t have happened.', g ? 'Wren|I got you 1000 wood back. From now on they can only use part of what comes in. What you\'ve saved is yours.' : 'Wren|I got you 1000 wood back.'], save); }
function backPay() { S.paid = 1; if (!S.best) return; const o = nightPay(S.best); gainAll(o); say([`Wren|I went back over the books from your ${S.best} endless nights. Everything you won got thrown out when it ended. It shouldn't have been.`, `Wren|So I dug it back out. ${plus(o)}. From now on, whatever you win, you keep.`], save); }
function runOver() {
  const { n, snap, fell, toll: gone } = S.run, old = JSON.parse(snap), was = old.best || 0; delete S.run; if (!S.paid && was) gainAll(nightPay(was)); S.paid = 1; S.best = Math.max(S.best || 0, n);
  for (const k of ['raid', 'se', 'loss', 'final', 'th', 'weak', 'owed', 'pact', 'ev', 'bait', 'plan', 'news', 'lords', 'grave', 'mourn', 'bye', 'left2', 'angry', 'nudge', 'warned', 'hall']) if (old[k] === undefined) delete S[k]; else S[k] = old[k];
  const now = new Map(S.men.map(m => [m.n, m])); S.men = [...old.men.map(m => { const q = now.get(m.n); now.delete(m.n); if (!q) return m; for (const k of ['go', 'cr', 'grief', 'away', 'out']) if (m[k] === undefined) delete q[k]; else q[k] = m[k]; return q; }), ...now.values()]; for (const m of S.men) { delete m.out; delete m.away; }
  for (const [c, k, q] of gone || []) { const a = c && S.R && S.R.a.find(z => z.cap === c), o = a ? a.men : S.bar; o[k] = (o[k] || 0) + q; } if (S.R && old.R) S.R.fam = old.R.fam;
  if (!G.out) { const b = new Map([...B].map(([i, q]) => [i, [i, q.k, hpOf(q.k)]])), town = new Set(S.town.flatMap(townTiles)); for (const [i, k] of fell || old.b) if (!b.has(i) && !town.has(i)) b.set(i, [i, k, hpOf(k)]); S.b = [...b.values()]; }
  S.left = Math.max(old.left, 1800); G.trip = { l: null, t: 0, hush: 1 }; G.card = null; sfx('die'); card(`${n} night${n === 1 ? '' : 's'} held`, n > was ? 'Your best yet' : `Your best is ${S.best}`); toast('You keep everything you won. Everyone who fell is back on their feet.', 420);
}
function bell() {
  const go = () => { ui = null; S.left = 1; sfx('bell'); }; if (S.run) { ui = { k: 'menu', title: `Night ${S.run.n + 1}`, text: `Coming: ${list(raidNow())}.`, opts: [['Bring them on', go], ['End the run here', () => { ui = null; runOver(); }, { sub: `You've held ${S.run.n}. You keep everything you've won.` }], ['Not yet', () => { ui = null; }]] }; return; }
  if (!canRun()) return ring(); ui = { k: 'menu', title: 'The bell', opts: [['Ring for the next raid', () => { ui = null; ring(); }], ['Endless nights', () => { ui = null; startRun(); }, { sub: `Raids that keep getting bigger. You keep everything you win.${S.best ? ` Best: ${S.best}.` : ''}` }], ['Not now', () => { ui = null; }]] };
}

const FORMATIONS = {
  line: ['Line', 'Shooters stand in two rows ahead of the fighters.'],
  cover: ['Behind cover', 'Shooters take the banks. Fighters wait behind them.'],
  wedge: ['Wedge', 'Fighters lead with shooters behind.'],
  spread: ['Spread', 'Leave space between soldiers.']
};
function battleFormationMenu() {
  const enemy = foes(), heavy = enemy.some(u => ['cannon', 'crawl', 'cat'].includes(u.k)), cover = banks().some(b => !b.e), pick = heavy ? 'spread' : cover ? 'cover' : enemy.some(u => KIND[u.k].shoot) ? 'wedge' : 'line';
  const reason = { spread: 'They have heavy weapons. Spread out.', cover: 'The banks can stop incoming shots.', wedge: 'Close the distance to their shooters.', line: 'Your shooters have a clear field.' };
  const keys = ['line', cover ? 'cover' : 'wedge', 'spread']; if (!keys.includes(pick)) keys[1] = pick;
  ui = { k: 'menu', title: 'Choose a formation', text: 'Pick how your troops line up.', opts: keys.map(k => [FORMATIONS[k][0] + (k === pick ? ' · Recommended' : ''), () => { ui = null; deployLine(k); }, { sub: k === pick ? reason[k] : FORMATIONS[k][1] }]) };
}
function deployLine(k) {
  const p = G.p, L = squad('bow'), F = squad('close'), facing = G.war?.plan === 'flank' && p.z < 900 ? 1 : -1;
  G.order = 1; G.formation = k; G.fireOrder = null;
  if (men().length) toast('They hold here. Tap Hold to send them in.', 300);
  for (const [group, shooting] of [[L, true], [F, false]]) {
    const width = Math.max(1, Math.ceil(group.length / 2));
    group.forEach((u, i) => {
      const row = i / width | 0, col = i % width, spread = k === 'spread' ? 34 : 22;
      let x = p.x + (col - (Math.min(width, group.length - row * width) - 1) / 2) * spread;
      let z = p.z + facing * ((shooting !== (k === 'wedge') ? 45 : 5) - row * 20 - (k === 'wedge' ? Math.abs(x - p.x) * .4 : 0));
      if (shooting && k === 'cover') {
        const bank = banks().filter(b => !b.e && Math.abs(b.z - p.z) < 180).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))[0];
        if (bank) { x = bank.x + (col % 3 - 1) * 12; z = bank.z - facing * (13 + row * 15); }
      }
      u.row = row; u.held = 0; u.tgt = u.focus = null;
      u.post = near([clamp(x, 12, W - 12), clamp(z, 12, H - 12)]); u.pf = flow([tileAt(...u.post)], 0);
    });
  }
}
function shiftLine(who, q) {
  const L = squad(who); if (!L.length) return;
  const x = L.reduce((n, u) => n + (u.post?.[0] ?? u.x), 0) / L.length, z = L.reduce((n, u) => n + (u.post?.[1] ?? u.z), 0) / L.length;
  for (const u of L) {
    u.post = near([clamp(q[0] + (u.post?.[0] ?? u.x) - x, 12, W - 12), clamp(q[1] + (u.post?.[1] ?? u.z) - z, 12, H - 12)]);
    u.pf = flow([tileAt(...u.post)], 0); u.tgt = u.focus = null; u.held = 1;
  }
  G.mark = { x: q[0], z: q[1], n: 180 }; toast('Hold here.', 100);
}
function shooterOrders() {
  ui = { k: 'menu', title: 'Shooters', text: 'Give your shooters an order.', opts: [
    ['Hold fire', () => orderFire('hold')],
    ['Volley', () => orderFire('volley')],
    ['By rows', () => orderFire('rows')],
    ['Volley, then charge', () => orderFire('rush')],
    ['Move shooters', () => { ui = null; G.pick = 'bow'; toast('Drag to place the shooters.'); }],
    ['Back', () => { ui = null; }]
  ] };
}
function orderFire(k) {
  ui = null; G.fireOrder = k; G.volley = null;
  const L = squad('bow'); if (!L.length) return;
  const width = Math.ceil(L.length / 2);
  L.forEach((u, i) => { if (u.st === 'wind') u.st = 'go'; u.row ??= i < width ? 0 : 1; });
  toast(k === 'hold' ? 'Hold fire.' : 'Wait for a clear shot.', 100);
}
function fireOrders() {
  const order = G.fireOrder; if (!order || order === 'hold') return;
  const L = squad('bow'), E = foes().filter(u => !u.duel), ready = u => u.cd <= 0 && u.st === 'go', target = u => E.find(q => hyp(q.x - u.x, q.z - u.z) < KIND[u.k].r && (q.mad || !q.home || q.z > 680));
  if (!G.volley) {
    if (!L.some(u => ready(u) && target(u))) return;
    G.volley = { at: G.t + 24, row: 0 };
  }
  if (G.t < G.volley.at) return;
  let hits = 0;
  for (const u of L) {
    if (order === 'rows' && u.row !== G.volley.row || !ready(u)) continue;
    const q = target(u); if (!q) continue;
    face(u, q.x, q.z, 9); u.tgt = q; shoot(u, q.x, q.z);
    const s = G.shots.at(-1);
    s.vx = (q.x - u.x) / 18; s.vz = (q.z - u.z) / 18; s.n = 18;
    u.st = 'rec'; u.n = KIND[u.k].rec; u.cd = KIND[u.k].cd; hits++;
  }
  if (order === 'rows' && !G.volley.row) { G.volley.row = 1; G.volley.at = G.t + 36; return; }
  G.volley = null; G.fireOrder = 'hold';
  if (order === 'rush' && hits) {
    G.order = 2; G.fireOrder = null;
    for (const u of men()) if (!u.hide) u.held = 0;
    toast('Charge!', 100);
  }
}
function holdPosition(u, sp) {
  if (hyp(u.x - u.post[0], u.z - u.post[1]) > 3) { follow(u, ...u.post, Math.min(sp, hyp(u.x - u.post[0], u.z - u.post[1]))); return; }
  u.mv = 0; const q = u.tgt, K = KIND[u.k];
  if (q && hyp(q.x - u.x, q.z - u.z) < K.r) {
    const off = face(u, q.x, q.z, K.turn || .16);
    if (off < .4 && u.cd <= 0 && !(K.shoot && G.fireOrder)) wind(u);
  }
}

const squadFit = u => alive(u) && !['bleed', 'kneel', 'down'].includes(u.st);
const squadManual = u => !u.team && (G.fireOrder && KIND[u.k].shoot || u.hide || u.held || G.order || !S.autoFight);
const onOwn = u => !u.team && !(G.fireOrder && KIND[u.k].shoot) && !u.held && !u.hide && !u.duel && (S.autoFight ? G.order !== 1 : G.order === 2) && !!(G.raid || G.land && (G.order === 2 || foes().some(q => q.mad)));
function goFight(u, idx, sp) {
  if (!(G.t - G.seekAt < 30)) { const L = foes().filter(q => (q.raid || q.mad || G.order === 2) && !q.duel); G.seekAt = G.t; G.seek = L.length ? flow(L.map(q => tileAt(q.x, q.z)), 0) : null; }
  const f = G.seek, d = f ? f[tileAt(u.x, u.z)] : 1e9;
  if (d < 1e8) {
    const j = down(f, u); if (j < 0) return true;
    if (u.t % 60 === 0) { u.slip = u.sk && hyp(u.sk[0] - u.x, u.sk[1] - u.z) < 12 ? 30 : 0; u.sk = [u.x, u.z]; }
    const [x, z] = mid(j); if (u.slip > 0) { u.slip--; const r = hyp(x - u.x, z - u.z) || 1, v = Math.min(sp * 1.35, r); u.x += (x - u.x) / r * v; u.z += (z - u.z) / r * v; face(u, x, z); u.go = 1; u.walk += .17; return true; }
    walk(u, x, z, sp * 1.35); return true;
  }
  if (!G.raid || !S.autoFight) return false; const s = G.out ? 1 : -1;
  if (!G.guard || G.guardAt !== FH) { G.guardAt = FH; const home = near(rally()), f = flow([tileAt(...home)], 0); G.post = home; for (let k = 180; k > 60; k -= 20) { const q = near([HALL.x, HALL.z + s * k]); if (f[tileAt(...q)] < 1e8) { G.post = q; break; } } G.guard = flow([tileAt(...G.post)], 0); }
  if (!u.guard || u.guardAt !== FH || G.t % 300 === 0) { u.guardAt = FH; u.guard = near([G.post[0] + (idx % 6 - 2.5) * 26, G.post[1] - s * ((idx / 6 | 0) % 4 * 20)]); if (G.guard[tileAt(...u.guard)] > 1e8) u.guard = G.post; }
  const r = hyp(u.guard[0] - u.x, u.guard[1] - u.z); if (r < 8) { face(u, u.x, u.z + s * 60, .08); return true; }
  const j = r > 100 ? down(G.guard, u) : -1; walk(u, ...(j < 0 ? u.guard : mid(j)), sp * 1.35); return true;
}
const clearWay = (u, q) => { const d = hyp(q.x - u.x, q.z - u.z); for (let i = 8; i < d - 20; i += 8) if (shut(tileAt(u.x + (q.x - u.x) * i / d, u.z + (q.z - u.z) * i / d), 0)) return false; return true; };
function squadSight(u, q) {
  const d = hyp(q.x - u.x, q.z - u.z); if (d > 210) return false;
  for (let i = 24; i < d - 10; i += 24) {
    const j = tileAt(u.x + (q.x - u.x) * i / d, u.z + (q.z - u.z) * i / d);
    if (ST[j] === 1 || standing(j) || B.has(j) && shut(j, u.team)) return false;
  }
  return true;
}
function thinkSquads() {
  if (!G.land && !G.raid) return;
  const L = G.squads ||= [];
  if (G.t % 25 === 1) {
    for (const team of [0, 1]) {
      if (!team && (!S.autoFight || G.raid)) continue;
      const loose = G.u.filter(u => !!u.team === !!team && !u.squad && squadFit(u) && !KIND[u.k].boss && !['ram','cat','keg','crawl'].includes(u.k));
      loose.sort((a, b) => (team ? b.z - a.z : a.z - b.z) || a.x - b.x);
      while (loose.length >= 4) {
        const n = loose.length === 7 ? 4 : Math.ceil(loose.length / Math.ceil(loose.length / 6)), members = loose.splice(0,n), q = { team, members, n: members.length, leader: members[0], at: G.t + (rnd(25) | 0) };
        for (const u of members) u.squad = q;
        L.push(q);
      }
    }
  }
  const due = L.filter(q => q.at <= G.t && (q.team || S.autoFight)); if (!due.length) return;
  const sides = [men(), foes()]; if (up(G.p)) sides[0].push(G.p);
  const cover = banks();
  for (const q of due) {
    q.at = G.t + 20 + (rnd(11) | 0);
    const M = q.members.filter(squadFit); if (!M.length) { q.at = Infinity; continue; }
    const lead = q.leader = M.includes(q.leader) ? q.leader : M[0];
    if (q.team && lead.home && !M.some(u => u.mad)) continue;
    if (rnd(100) < 5) continue;
    let target = null, d = 250;
    for (const t of sides[1 - q.team]) {
      if (t.hide || t.duel || !squadFit(t)) continue;
      const r = hyp(lead.x - t.x, lead.z - t.z);
      if (r < d && M.some(u => squadSight(u, t))) { d = r; target = t; }
    }
    if (target && q.n >= 4 && M.length * 2 <= q.n && !q.fell) {
      q.fell = 1; q.back = G.t + 160;
    }
    if (target && rnd(100) < 3) q.back = Math.max(q.back || 0, G.t + 45);
    if (target) q.engaged = 1;
    let post = null;
    if (target && q.back > G.t) {
      const a = Math.atan2(lead.x - target.x, lead.z - target.z);
      post = near([clamp(lead.x + Math.sin(a) * 65, 14, W - 14), clamp(lead.z + Math.cos(a) * 65, 14, H - 14)], q.team);
    } else if (target && M.some(u => u.underFire > G.t)) {
      let best = 115;
      for (const b of cover) {
        const r = hyp(lead.x - b.x, lead.z - b.z) + rnd(10);
        if (r < best) { best = r; post = [b.x, b.z + (b.z > target.z ? 15 : -15)]; }
      }
    }
    for (const [i, u] of M.entries()) {
      if (squadManual(u)) continue;
      u.seenTarget = target;
      u.squadPost = post ? near([post[0] + (i % 3 - 1) * 15, post[1] + (i > 2 ? 16 : 0)], u.team) : null;
    }
  }
}
function squadMove(u, sp) {
  if (!u.squad || squadManual(u)) return false;
  const q = u.squad, K = KIND[u.k], t = u.seenTarget;
  u.tgt = t && squadFit(t) && (!onOwn(u) || hyp(t.x - u.x, t.z - u.z) < K.r || clearWay(u, t)) ? t : null;
  if (u.squadPost) {
    const d = hyp(u.x - u.squadPost[0], u.z - u.squadPost[1]);
    if (d > 8 && (q.back > G.t || !u.tgt || hyp(u.x - t.x, u.z - t.z) > 48)) { if (walk(u, ...u.squadPost, sp) > sp * .2) return true; u.squadPost = null; }
    if (u.squadPost && q.back > G.t) return true;
    if (K.shoot && u.tgt && hyp(u.x - t.x, u.z - t.z) < K.r) {
      if (face(u, t.x, t.z) < .4 && u.cd <= 0) wind(u);
      return true;
    }
  }
  if (!u.tgt && q.engaged && !G.raid && !onOwn(u)) return true;
  if (u !== q.leader && squadFit(q.leader) && hyp(u.x - q.leader.x, u.z - q.leader.z) > 55 && !(u.raid && FH[tileAt(q.leader.x, q.leader.z)] > FH[tileAt(u.x, u.z)])) {
    const n = walk(u, q.leader.x, q.leader.z, sp * 1.15);
    if (n > sp * .2) return true;
  }
  return false;
}
