const FLY = {
  dust: { n: 'Break the shield towers', t: ['Three towers are holding the shield up. Bullets just slide off them.', 'So hook a rock, swing it, and let go.'], s: 150 },
  glass: { n: 'Catch the runners', t: ['Six of their ships are carrying the good stuff around the moon, and they\'re faster than you.', 'Fall close to the moon and let it throw you after them.'], s: 120 },
  dark: { n: 'Bring the air home', t: ['Five air tanks are drifting away, and there are people breathing at the other end of them.', 'Hook each one and pull it into the ring.'], s: 140 },
  bell: { n: 'Catch the falling rocks', t: ['Rocks are coming down on the domes, and nobody down there can move.', 'Hook them, shoot them, or get in the way. Big ones break into small ones.'], s: 100 }
}, FR = 92, FGM = 640, FB = 600, flying = () => !!(G && G.fly);
const fbody = (k, x, z, vx, vz, o = {}) => ({ k, x, z, vx, vz, r: 10, m: 1, hp: 1, a: rnd(6), ...o }), orbitV = d => Math.sqrt(FGM / d);
function forb(k, a, d, o = {}, dir = 1, f = 1) { const v = orbitV(d) * f * dir; return fbody(k, Math.sin(a) * d, Math.cos(a) * d, Math.cos(a) * v, -Math.sin(a) * v, o); }
const frock = (a, d, big, dir = 1) => forb('rock', a, d, { r: big ? 15 : 9, m: big ? 1.6 : .8, hp: big ? 5 : 2, big }, dir);
function flyStart(r, done) {
  const f = G.fly = { r, t: 0, left: FLY[r].s * 60, ship: { ...forb('ship', Math.PI, 260, { r: 9, m: 1.5, yaw: Math.PI / 2, hp: 100, max: 100, cd: 0, boost: 0, inv: 90 }) }, L: [], shots: [], fx: [], hook: null, got: 0, need: 0, foesLeft: 0, done, over: 0 };
  if (r === 'dust') { f.need = 3; for (let i = 0; i < 3; i++) f.L.push(fbody('tower', 0, 0, 0, 0, { ang: i * 2.094, hp: 2, r: 17, m: 99 })); for (let i = 0; i < 7; i++) f.L.push(frock(i * .9, 200 + i % 3 * 55, i % 2)); f.guard = 3; }
  if (r === 'glass') { f.need = 6; for (let i = 0; i < 6; i++) f.L.push(forb('runner', i * 1.047, 175 + i % 3 * 46, { hp: 4, r: 10, m: 1, dir: i % 2 ? 1 : -1 }, i % 2 ? 1 : -1, 1.25)); for (let i = 0; i < 4; i++) f.L.push(frock(i * 1.6 + .4, 400, i % 2)); f.guard = 1; }
  if (r === 'dark') { f.need = 5; f.dock = { x: 0, z: 400, r: 46 }; for (let i = 0; i < 5; i++) f.L.push(forb('tank', i * 1.25 + 2, 210 + i * 52, { r: 11, m: 1.1, hp: 6 })); for (let i = 0; i < 3; i++) f.L.push(frock(i * 2, 330, 1)); f.guard = 2; }
  if (r === 'bell') { f.need = 0; f.domes = [0, 1, 2, 3].map(i => ({ ang: i * 1.571 + .5, hp: 3 })); f.guard = 0; }
  f.gn = 0; return f;
}
const domeAt = (f, d) => [Math.sin(d.ang + f.t * .0012) * (FR + 4), Math.cos(d.ang + f.t * .0012) * (FR + 4)];
function fboom(f, x, z, n = 10, c = '#ffb060') { for (let i = 0; i < n; i++) f.fx.push({ x, z, y: 0, vx: rnd(3) - 1.5, vz: rnd(3) - 1.5, vy: rnd(3) - 1.5, n: 30 + rnd(25), c }); }
function fgrav(b, k = 1) { const d = Math.max(40, hyp(b.x, b.z)), a = FGM / (d * d) * k; b.vx -= b.x / d * a; b.vz -= b.z / d * a; if (d > FB) { b.vx -= b.x / d * .05; b.vz -= b.z / d * .05; } }
function fcap(b, m) { const v = hyp(b.vx, b.vz); if (v > m) { b.vx *= m / v; b.vz *= m / v; } }
function fhurt(f, n) { const s = f.ship; if (s.inv > 0) return; s.hp -= Math.round(n * hd().dmg); s.inv = 34; G.shake = 9; sfx('hurt'); fboom(f, s.x, s.z, 8, '#ff6a4a'); if (s.hp <= 0) { f.hook = null; f.over = -1; f.end = 90; fboom(f, s.x, s.z, 40); sfx('boom'); } }
function fhook() {
  const f = G.fly, s = f.ship; if (f.over) return; if (f.hook) { f.hook.o.free = 80; f.hook = null; sfx('swing'); return; } let b = null, bd = 135; for (const o of f.L) if (['rock', 'tank', 'runner', 'guard'].includes(o.k)) { const d = hyp(o.x - s.x, o.z - s.z) - (o.k === 'tank' ? 30 : 0); if (d < bd) { bd = d; b = o; } }
  if (!b) { sfx('blip'); return toast('Nothing close enough to hook.', 70); } f.hook = { o: b, len: clamp(hyp(b.x - s.x, b.z - s.z), 34, 80) }; sfx('clang');
}
function fboost() { const s = G.fly.ship; if (s.boost > 0 || G.fly.over) return; s.boost = 150; s.vx += Math.sin(s.yaw) * 1.9; s.vz += Math.cos(s.yaw) * 1.9; fboom(G.fly, s.x - Math.sin(s.yaw) * 10, s.z - Math.cos(s.yaw) * 10, 12, '#63e6ff'); sfx('charge'); }
function fshot(f, b, a, team, dmg, v = 5) { f.shots.push({ x: b.x + Math.sin(a) * 12, z: b.z + Math.cos(a) * 12, vx: b.vx + Math.sin(a) * v, vz: b.vz + Math.cos(a) * v, n: 62, team, dmg }); sfx('shot'); }
function fkill(f, o) {
  o.gone = 1; if (f.hook && f.hook.o === o) f.hook = null; fboom(f, o.x, o.z, o.k === 'rock' ? 8 : 20, o.k === 'rock' ? '#b4b7bd' : '#ffb060'); sfx(o.k === 'rock' ? 'hit' : 'boom');
  if (o.k === 'rock' && o.big) for (const s of [-1, 1]) f.L.push(fbody('rock', o.x + s * 9, o.z, o.vx + s * .5, o.vz - s * .4, { r: 9, m: .8, hp: 2, fall: o.fall })); if (o.k === 'tower' || o.k === 'runner') f.got++; if (o.k === 'tank') { f.lost = (f.lost || 0) + 1; if (5 - f.lost < f.need) f.need--; }
}
function flyTick(inp) {
  const f = G.fly, s = f.ship; f.t++; for (const q of f.fx) { q.x += q.vx; q.z += q.vz; q.y += q.vy; q.n--; } f.fx = f.fx.filter(q => q.n > 0); if (f.over) { if (--f.end <= 0) flyEnd(); return; }
  if (s.inv > 0) s.inv--; if (s.cd > 0) s.cd--; if (s.boost > 0) s.boost--; const m = hyp(inp.x, inp.y); if (m > .12) { const a = Math.atan2(inp.x, inp.y); s.yaw += clamp(angle(s.yaw, a), -.13, .13); s.vx += Math.sin(s.yaw) * .042 * Math.min(1, m); s.vz += Math.cos(s.yaw) * .042 * Math.min(1, m); s.burn = 1; } else s.burn = 0;
  fgrav(s); s.vx *= .9965; s.vz *= .9965; fcap(s, 4.4); if (inp.atk && s.cd <= 0) { s.cd = 11; let b = null, bd = 260; for (const o of f.L) if (o.k !== 'tank' && !(f.hook && f.hook.o === o)) { const d = hyp(o.x - s.x, o.z - s.z), w = Math.abs(angle(s.yaw, Math.atan2(o.x - s.x, o.z - s.z))); if (w < .8 && d + (o.k === 'rock' ? 70 : 0) < bd) { bd = d; b = o; } } const lead2 = b ? hyp(b.x - s.x, b.z - s.z) / 5 : 0; fshot(f, s, b ? Math.atan2(b.x + (b.vx - s.vx) * lead2 - s.x, b.z + (b.vz - s.vz) * lead2 - s.z) : s.yaw, 0, 1); }
  if (f.hook) { const o = f.hook.o, dx = o.x - s.x, dz = o.z - s.z, d = hyp(dx, dz) || 1, L = f.hook.len; if (d > L) { const k = Math.min(.5, (d - L) * .02), M = o.m + s.m; s.vx += dx / d * k * o.m / M; s.vz += dz / d * k * o.m / M; o.vx -= dx / d * k * s.m / M * 1.6; o.vz -= dz / d * k * s.m / M * 1.6; const rv = ((o.vx - s.vx) * dx + (o.vz - s.vz) * dz) / d; if (rv > 0) { o.vx -= dx / d * rv * .3; o.vz -= dz / d * rv * .3; } } if (d > 210) f.hook = null; }
  s.x += s.vx; s.z += s.vz; { const d = hyp(s.x, s.z); if (d < FR + 9) { s.x *= (FR + 11) / d; s.z *= (FR + 11) / d; const n = (s.vx * s.x + s.vz * s.z) / (FR + 11); if (n < -1.1) fhurt(f, 12 + Math.round(-n * 6)); s.vx -= 1.7 * n * s.x / (FR + 11); s.vz -= 1.7 * n * s.z / (FR + 11); } }
  f.guards = 0; for (const o of f.L) {
    if (o.k === 'tower') { const a = o.ang + f.t * .0016; o.x = Math.sin(a) * (FR + 15); o.z = Math.cos(a) * (FR + 15); continue; } fgrav(o, o.k === 'guard' ? .6 : 1); if (o.free > 0) o.free--;
    if (o.k === 'runner') { const d = hyp(o.x, o.z), a = Math.atan2(o.x, o.z) + o.dir * .4, v = orbitV(d) * 1.25; o.vx += (Math.cos(a) * o.dir * v - o.vx) * .02 + (d < 150 ? o.x / d * .03 : d > 330 ? -o.x / d * .03 : 0); o.vz += (-Math.sin(a) * o.dir * v - o.vz) * .02 + (d < 150 ? o.z / d * .03 : d > 330 ? -o.z / d * .03 : 0); if (f.hook && f.hook.o === o) { o.hp -= .012; if (o.hp <= 0) fkill(f, o); } }
    if (o.k === 'guard') { f.guards++; const dx = s.x - o.x, dz = s.z - o.z, d = hyp(dx, dz) || 1, w = d > 150 ? 1 : d < 90 ? -1 : .1, md = hyp(o.x, o.z); o.yaw = Math.atan2(dx, dz); o.vx += dx / d * .026 * w - dz / d * .012 + (md < 150 ? o.x / md * .06 : 0); o.vz += dz / d * .026 * w + dx / d * .012 + (md < 150 ? o.z / md * .06 : 0); fcap(o, 2.3); if (d < 250 && (o.cd = (o.cd || 60) - 1) <= 0) { o.cd = 95 * hd().cd + rnd(40); fshot(f, o, Math.atan2(dx, dz) + rnd(.24) - .12, 1, 9, 3.1); } }
    if (o.k === 'rock' && o.fall) { const d = hyp(o.x, o.z); o.vx -= o.x / d * .004; o.vz -= o.z / d * .004; } fcap(o, 5); o.x += o.vx; o.z += o.vz; o.a += .02;
    const d = hyp(o.x, o.z); if (d < FR + o.r * .7) { if (f.domes && o.k === 'rock') for (const q of f.domes) if (q.hp > 0) { const [x, z] = domeAt(f, q); if (hyp(x - o.x, z - o.z) < 44) { q.hp -= o.big ? 2 : 1; G.shake = 8; if (q.hp <= 0) { q.hp = 0; toast('A dome is gone!', 100); } break; } } fkill(f, { ...o, big: 0 }); o.gone = 1; if (f.hook && f.hook.o === o) f.hook = null; continue; }
    if (hyp(o.x - s.x, o.z - s.z) < o.r + 8 && !(f.hook && f.hook.o === o) && !o.free && o.k !== 'tank') { const v = hyp(o.vx - s.vx, o.vz - s.vz); if (v > 1) fhurt(f, 7 + v * 4); s.vx += (s.x - o.x) * .06; s.vz += (s.z - o.z) * .06; if (o.k === 'rock') o.hp--; if (o.hp <= 0) fkill(f, o); }
    if (o.k === 'tank' && f.dock && hyp(o.x - f.dock.x, o.z - f.dock.z) < f.dock.r) { o.gone = 1; if (f.hook && f.hook.o === o) f.hook = null; f.got++; sfx('item'); fboom(f, o.x, o.z, 14, '#7fe08a'); }
    if (o.k === 'rock' && (o.free > 0 || f.hook && f.hook.o === o)) for (const q of f.L) if (!q.gone && q !== o && ['tower', 'guard', 'runner'].includes(q.k) && hyp(q.x - o.x, q.z - o.z) < q.r + o.r) { const v = hyp(o.vx - q.vx, o.vz - q.vz); if (v < 1.3 || q.safe > f.t) continue; q.safe = f.t + 40; q.hp -= q.k === 'tower' ? 1 + (o.big && v > 2.4 ? 1 : 0) : 9; G.shake = 10; float('Smash!', 0, 0, 0); if (q.hp <= 0) fkill(f, q); fkill(f, { ...o, big: 0 }); o.gone = 1; if (f.hook && f.hook.o === o) f.hook = null; break; }
  }
  for (const q of f.shots) { q.x += q.vx; q.z += q.vz; q.n--; if (hyp(q.x, q.z) < FR) q.n = 0; if (q.n <= 0) continue; if (q.team) { if (hyp(q.x - s.x, q.z - s.z) < 11) { q.n = 0; fhurt(f, q.dmg); } } else for (const o of f.L) if (!o.gone && o.k !== 'tank' && !(f.hook && f.hook.o === o) && hyp(q.x - o.x, q.z - o.z) < o.r + 4) { q.n = 0; if (o.k === 'tower') { sfx('clang'); hint('tower', 'Bullets slide right off. Hook a rock and throw it.'); break; } o.hp -= q.dmg; o.hit = 6; if (o.hp <= 0) fkill(f, o); break; } }
  f.shots = f.shots.filter(q => q.n > 0); f.L = f.L.filter(o => !o.gone); f.left--;
  if (f.guards < f.guard && f.t % 200 === 120 && f.gn < 9) { f.gn++; f.L.push(forb('guard', rnd(6.28), 480, { hp: 3, r: 10, m: 1, cd: 90 })); }
  if (f.r === 'bell' && f.left > 260 && f.t % Math.round(118 - f.t / 110) === 0) { const a = rnd(6.28), v = .5 + rnd(.4), x = Math.sin(a) * 520, z = Math.cos(a) * 520, big = rnd(1) < .38; f.L.push(fbody('rock', x, z, -x / 520 * v + Math.cos(a) * (rnd(.5) - .25), -z / 520 * v - Math.sin(a) * (rnd(.5) - .25), { r: big ? 16 : 10, m: big ? 1.6 : .8, hp: big ? 4 : 2, big, fall: 1 })); }
  if (f.r === 'dust' || f.r === 'dark') if (f.L.filter(o => o.k === 'rock').length < (f.r === 'dust' ? 5 : 2) && f.t % 150 === 0) f.L.push(frock(rnd(6.28), 240 + rnd(120), rnd(1) < .5));
  const lost = f.r === 'bell' ? f.domes.every(q => q.hp <= 0) : f.r === 'dark' ? f.need < 3 : 0, won = f.r === 'bell' ? f.left <= 0 && !lost : f.got >= f.need; if (won) { f.over = 1; f.end = 100; sfx('level'); } else if (lost || f.left <= 0) { f.over = -1; f.end = 100; sfx('die'); }
}
function flyEnd() { const f = G.fly, won = f.over > 0; G.fly = null; if (f.done) f.done(won, f); }
