KIND.pod = { hp: 300, dmg: 0, r: 0, wind: 1, rec: 1, cd: 150, sp: 0, s: 2, name: 'drop ship' };
for (const l of ['', ...HK, 'corvane', 'harrow']) LOOK['pod' + (l && l !== 'corvane' ? '_' + l : '')] = LOOK['musk_' + l] || LOOK.musk;
const pop3 = (...a) => { if (typeof burst === 'function') burst(...a); };
const FALL9 = 300, GAP9 = 270, GUN9 = 270, SPOT9 = [[-115, -120], [120, -150], [-130, 70], [130, 90], [0, -230], [-70, 170]];
const invNow = () => !!(S.R && S.R.fight && S.R.fight.by9 && !G.out && !G.land), invLeft = () => G && G.inv && G.raid ? G.inv.L.filter(p => p.st < 2).length : 0, invMen = () => G && G.inv ? G.inv.L.reduce((a, p) => a + (p.st < 2 ? p.men.length + 1 : p.st === 2 ? p.men.length : 0), 0) : 0;
function invStart() {
  if (!invNow()) { G.inv = null; return; } const g = S.R.fight.g, n = clamp(Math.round(g / 11), 3, 6), F = ['raider', 'archer', 'raider', 'gat', 'archer', 'brute', 'raider']; G.wave = []; G.inv = { gun: 1, shot: null, down: 0, L: SPOT9.slice(0, n).map(([x, z], i) => { const [X, Z] = near([HALL.x + x, HALL.z + z], 1), m = 2 + Math.round(g / 24); return { i, x: X, z: Z, at: 40 + i * GAP9, st: 0, y: 420, hp: 1, men: Array.from({ length: m }, (_, k) => F[(k + i * 2) % F.length]) }; }) };
  card('They\'re coming down', 'Shoot the drop ships before they land'); toast('Tap a falling ship to shoot it, or tap Sky gun. The ones that land keep letting soldiers out until you wreck them.', 420);
}
const invFor = p => G.inv && G.inv.L.find(q => q.u === p);
function invFire(p) {
  const V = G.inv; if (!V || !G.raid) return 0; if (V.gun < 1) { toast(`The sky gun is charging. ${Math.ceil((1 - V.gun) * GUN9 / 60)}`, 40); return 0; } p = p || V.L.filter(q => q.st === 1).sort((a, b) => a.y - b.y)[0] || V.L.filter(q => q.st === 2 && q.u && alive(q.u)).sort((a, b) => b.men.length - a.men.length || b.u.hp - a.u.hp)[0]; if (!p) { toast('Nothing to shoot at yet.', 60); return 0; }
  V.gun = 0; V.shot = { x: p.x, y: p.y + 14, z: p.z, n: 26 }; G.shake = 6; sfx('boom'); if (p.st === 1) { p.hp -= .55; if (p.hp <= 0) { p.st = 3; V.down++; G.zones = G.zones.filter(q => q !== p.zone); pop3(p.x, p.y + 10, p.z, [1.6, .8, .3]); bits(p.x, p.y, p.z, 24, ['#5a5e68', '#ffb347', '#2c2f36'], 3); toast(`Got it! ${p.men.length} soldiers never landed.`, 130); } else toast('Hit! One more will finish it.', 90); } else { hurt(p.u, Math.round(p.u.max * .34), p.x, p.z - 10, { big: 1, heavy: 1 }); drop(p.x, p.z, 44, 4, 34, { ours: 1 }); } return 1;
}
function invTap(u, v) { const V = G && G.inv; if (!V || !G.raid || ui) return 0; let b = null, d9 = 62; for (const p of V.L) if (p.st === 1 || p.st === 2 && p.u && alive(p.u)) { const [a, c] = project(p.x, p.y + 12, p.z), d = hyp((a - u) * innerWidth, (c - v) * innerHeight); if (d < d9) { d9 = d; b = p; } } return b ? (invFire(b), 1) : 0; }
function invTick() {
  const V = G.inv; if (!V || !G.raid) return; V.gun = Math.min(1, V.gun + 1 / GUN9); if (V.shot && --V.shot.n <= 0) V.shot = null;
  for (const p of V.L) {
    if (p.st === 0 && G.wt >= p.at) { p.st = 1; p.t = FALL9; drop(p.x, p.z, 34, FALL9, 30); p.zone = G.zones[G.zones.length - 1]; sfx('charge'); }
    else if (p.st === 1) { p.y = 400 * (p.t / FALL9) ** 1.5; if (--p.t <= 0) { p.st = 2; p.y = 0; const u = foe('pod', p.x, p.z, { raid: 1 }); u.hp = Math.max(40, Math.round(u.max * p.hp)); u.yaw = Math.atan2(HALL.x - p.x, HALL.z - p.z); G.u.push(p.u = u); p.t = 40; G.shake = 9; if (!V.said) { V.said = 1; hint('pod', 'It\'s down. Your soldiers can break it, or hit it with the sky gun.'); } } }
    else if (p.st === 2 && !alive(p.u)) { p.st = 3; V.down++; pop3(p.x, 14, p.z, [1.6, .8, .3]); if (p.men.length) toast(`Wrecked, with ${p.men.length} still inside.`, 130); }
    else if (p.st === 2 && --p.t <= 0) { if (p.men.length) { const a = p.u.yaw, [x, z] = near([p.x + Math.sin(a) * 30, p.z + Math.cos(a) * 30], 1); G.u.push(foe(p.men.shift(), x, z, { raid: 1 })); bits(x, 6, z, 6, '#c9b184'); p.t = 75; } else { const q = [G.p, ...men()].filter(q => q !== G.p || up(G.p)).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0]; if (q && hyp(q.x - p.x, q.z - p.z) < 260) drop(q.x, q.z, 22, 66, 12); p.t = 170; } }
  }
}
const DEF9 = [['tower', -5, -7], ['tower', 5, -7], ['wall', -4, -8], ['wall', -3, -8], ['wall', 3, -8], ['wall', 4, -8], ['cata', -7, -3], ['cata', 7, -3], ['tower', -7, 2], ['tower', 7, 2], ['wall', -6, -8], ['wall', 6, -8], ['wall', -7, -7], ['wall', 7, -7], ['tower', -2, 6], ['tower', 3, 6], ['wall', -8, 0], ['wall', 8, 0]];
function defendAll() {
  if (!S.R || !S.R.fight || G.raid || G.land) return 0; const d = G.out ? -1 : 1, cx = HALL.x / 16 | 0, cz = HALL.z / 16 | 0, can = pieces(), w0 = S.wood, s0 = S.stone, n = {}; let short = 0; for (const [k, x, z] of DEF9) { if (!can.includes(k)) continue; const P = PIECE[k]; let j = -1; for (const [a, c] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [2, 0], [-2, 0]]) { const q = at(cx + x + a, cz + z * d + c); if (!B.has(q) && !whyNot(q)) { j = q; break; } } if (j < 0) continue; if (S.wood < P.wood || S.stone < (P.stone || 0)) { short = 1; continue; } S.wood -= P.wood; S.stone -= P.stone || 0; const [X, Z] = mid(j); B.set(j, { k, hp: hpOf(k), born: 14 }); bits(X, 4, Z, 8, ['#d9b27c', '#c9b184']); n[k] = (n[k] || 0) + 1; }
  const t = Object.entries(n).map(([k, c]) => `${c} ${PIECE[k].n.toLowerCase()}${c > 1 ? 's' : ''}`).join(', '); if (!t) { toast(short ? 'You need more wood and stone.' : 'Everything that fits is already built.', 160); return 0; } S.R.fight.def = 1; replan(); aside(); sfx('axe'); save(); toast(`Built ${t}. It cost ${w0 - S.wood} wood and ${s0 - S.stone} stone.${short ? ' You ran out before the end.' : ''}`, 260); return 1;
}
