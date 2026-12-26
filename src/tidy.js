const TIDYSORT = { house: 'home', chapel: 'home', inn: 'home', healer: 'home', barracks: 'army', gaol: 'army', airfield: 'army', pad: 'army' }, tidySort = k => G.out ? k === 'house' ? 'home' : 'work' : TIDYSORT[k] || 'work', tidyOver = (a, b) => Math.abs(a[0] - b[0]) < 4 && Math.abs(a[1] - b[1]) < 3;
const tidyDoor = (a, b) => { const u = b[0] * 16 + 32, v = b[1] * 16 + 60, x = a[0] * 16, z = a[1] * 16; return u > x - 14 && u < x + 78 && v > z - 14 && v < z + 62; }, tidyClash = (a, b) => G.out ? !apart(a, b) : tidyOver(a, b) || tidyDoor(a, b) || tidyDoor(b, a);
const tidyKey = () => G.land || (G.out && !cityOn(G.out)) ? '' : [G.out || 'home', G.out ? cityPlan(G.out).map(q => [q[4], q[1], q[3]]).join('|') : S.town.join('|') + JSON.stringify(S.fix), [...B.keys()].join(), TREES.size].join('#');
const tidyFoot = ([x, z]) => [...townTiles([0, x, z]), ...[0, 1, 2, 3].map(i => at(x + i, z + 3))];
let tidyMemo = null, tidyCuts = null;
function tidyNow() {
  const key = tidyKey(); if (!key) return null; if (tidyMemo && tidyMemo.key === key && tidyMemo.S === S) return tidyMemo; const r = G.out, ok = new Uint8Array(TW * TH), trees = new Uint8Array(TW * TH), L = r ? cityPlan(r).map(q => [q[2], ...q[3], q[1], q[4]]) : S.town.map(t => [t[0], t[1], t[2], lvl(t)]), pos = [];
  if (r) { const b = new Set(B.keys()); for (let z = 18; z < 59; z++) for (let x = 2; x < 35; x++) if (!cityBad(r, x, z, b)) ok[at(x, z)] = 1; }
  else { const town = S.town, lift = G.lift, was = ST; ST = ST.slice(); for (const t of town) for (const i of townTiles(t)) ST[i] = 0; S.town = []; G.lift = -1; for (let z = 36; z < TH - 4; z++) for (let x = 1; x < TW - 4; x++) if (siteOK(['house', x, z]) && !(x + 4 > 14 && x < 26 && z + 3 > 48 && z < 58)) ok[at(x, z)] = 1; S.town = town; G.lift = lift; ST = was; }
  const e = r ? 1 : 0; for (let i = 0; i < ok.length; i++) if (ok[i]) { pos.push(i); for (let b = -e; b < 4; b++) for (let a = -e; a < 4 + e; a++) if (TREES.has(i + a + b * TW)) trees[i]++; }
  return tidyMemo = { key, S, r, ok, trees, L, pos, base: tidyWays(r, L), nodes: {}, spots: {}, plans: null };
}
function tidyWays(r, L) {
  if (r) return cityWays(r, L.map(q => [q[1], q[2]])); const town = S.town, was = ST; ST = ST.slice(); for (const t of town) for (const i of townTiles(t)) ST[i] = 0; for (const t of L) for (const i of townTiles(t)) ST[i] = 1; S.town = L; const o = canGet(spots()); S.town = town; ST = was; return o;
}
const tidyReach = (c, L, moved) => { const w = tidyWays(c.r, L), n = w.length - L.length; return w.every((v, i) => v || (!c.base[i] && !(i >= n && moved.includes(i - n)))); };
function tidyMade(L) { const town = S.town, T = TREES; TREES = new Map(T); for (const t of L) for (const i of townTiles(t)) TREES.delete(i); S.town = L; const n = L.reduce((a, t) => { const m = makes(t); return a + (m ? m[1] : 0); }, 0); S.town = town; TREES = T; return n; }
function tidyBonus(c, k, x, z, L) { if (c.r) return 0; if (k === 'cutter' || k === 'pit') { const N = c.nodes[k] = c.nodes[k] || {}, i = at(x, z); return N[i] === undefined ? N[i] = bonus([k, x, z]) : N[i]; } const town = S.town; S.town = L; const n = bonus([k, x, z]); S.town = town; return n; }
function tidyMatch(C, n, m) {
  const u = new Float64Array(n + 1), v = new Float64Array(m + 1), p = new Int32Array(m + 1), way = new Int32Array(m + 1);
  for (let i = 1; i <= n; i++) { p[0] = i; let j0 = 0; const low = new Float64Array(m + 1).fill(1e18), used = new Uint8Array(m + 1); do { used[j0] = 1; const i0 = p[j0]; let d = 1e18, j1 = 0; for (let j = 1; j <= m; j++) if (!used[j]) { const q = C[(i0 - 1) * m + j - 1] - u[i0] - v[j]; if (q < low[j]) { low[j] = q; way[j] = j0; } if (low[j] < d) { d = low[j]; j1 = j; } } for (let j = 0; j <= m; j++) if (used[j]) { u[p[j]] += d; v[j] -= d; } else low[j] -= d; j0 = j1; } while (p[j0]); do { const j1 = way[j0]; p[j0] = p[j1]; j0 = j1; } while (j0); }
  const o = new Int32Array(n); let sum = 0; for (let j = 1; j <= m; j++) if (p[j]) { o[p[j] - 1] = j - 1; sum += C[(p[j] - 1) * m + j - 1]; } return [o, sum];
}
function tidyGrids(c) {
  const side = (x0, d, lo, hi) => (c.r ? [5] : [5, 4]).flatMap(s => Array.from({ length: s }, (_, o) => { const X = []; for (let x = x0 + d * o; x >= lo && x <= hi; x += d * s) X.push(x); return [X, s === 4 ? 1.5 : 0]; })), A = c.r ? side(14, -1, 2, 14) : side(13, -1, 1, 13), Q = c.r ? side(22, 1, 22, 34) : side(23, 1, 23, 35), o = [];
  for (let z0 = 0; z0 < 5; z0++) { const get = X => { const L = []; for (let z = (c.r ? 18 : 36) + z0; z < TH - 4; z += 5) for (const x of X) if (c.ok[at(x, z)]) L.push(at(x, z)); return L; }, a = A.map(([X, w]) => [get(X), w]), b = Q.map(([X, w]) => [get(X), w]); for (const [s, w] of a) for (const [t, v] of b) o.push([[...s, ...t], w + v]); } return o;
}
function tidyFit(c, fixed, far, grids) {
  const L = c.L, n = L.length, stay = 60, by = {}, F = L.map(q => by[q[0]] = by[q[0]] || (() => { const f = new Float64Array(TW * TH); for (const i of c.pos) f[i] = fixed(q[0], i % TW, i / TW | 0) + c.trees[i] * (c.r ? .3 : 1.5); return f; })()), price = L.map((q, h) => { const f = new Float64Array(TW * TH); for (const i of c.pos) f[i] = F[h][i] + far * hyp(i % TW - q[1], (i / TW | 0) - q[2]) + (i === at(q[1], q[2]) ? 0 : 1); return f; });
  const list = grids.map(([s, w]) => { let low = w; for (let h = 0; h < n; h++) { let b = stay; const f = price[h]; for (const i of s) if (f[i] < b) b = f[i]; low += b; } return [low, s, w]; }).sort((a, b) => a[0] - b[0]); let best = null;
  for (const [low, all, w] of list) {
    if (best && low >= best.sum - 1e-6) break; let s = all;
    for (let go = 0; go < 6; go++) {
      const m = s.length + n, C = new Float64Array(n * m); for (let h = 0; h < n; h++) for (let j = 0; j < m; j++) C[h * m + j] = j < s.length ? price[h][s[j]] : stay; const [o, sum] = tidyMatch(C, n, m); if (best && sum + w >= best.sum - 1e-6) break;
      const N = L.map((q, h) => o[h] < s.length ? [q[0], s[o[h]] % TW, s[o[h]] / TW | 0, q[3], q[4]] : q), held = N.filter((q, h) => o[h] >= s.length), ban = new Set(N.filter((q, h) => o[h] < s.length && held.some(b => tidyClash([q[1], q[2]], [b[1], b[2]]))).map(q => at(q[1], q[2]))); if (ban.size) { s = s.filter(i => !ban.has(i)); continue; }
      const moved = N.flatMap((q, h) => q[1] !== L[h][1] || q[2] !== L[h][2] ? [h] : []); if (tidyReach(c, N, moved)) best = { L: N, sum: sum + w }; break;
    }
  } return best;
}
const tidyLine = (x, z, L, k) => { let n = 0; const g = tidySort(k); for (const q of L) { const dx = Math.abs(q[1] - x), dz = Math.abs(q[2] - z), v = !dz && (dx === 5 || (dx === 4 && !G.out)) ? 2 : !dx && dz === 5 ? 2 : (!dz || !dx) && dx + dz < 16 ? .7 : 0; n = Math.max(n, v && v + (tidySort(q[0]) === g ? 1.5 : 0)); } return n; };
function tidyBest(c) {
  let L = c.L, sum = tidyMade(L), hit = 1; for (let go = 0; go < 3 && hit; go++) { hit = 0; for (let h = 0; h < L.length; h++) {
    const [k, x0, z0, lv] = L[h], M = MADE[k], rest = L.filter((_, i) => i !== h); if (!M) continue; const b0 = tidyBonus(c, k, x0, z0, rest), C = []; for (const i of c.pos) { const x = i % TW, z = i / TW | 0, g = tidyBonus(c, k, x, z, rest) - b0; if (g > 0 && !rest.some(q => tidyClash([x, z], [q[1], q[2]]))) C.push([g * 4 + tidyLine(x, z, rest, k) - c.trees[i] * 1.5 - hyp(x - x0, z - z0) * .1, x, z]); }
    for (const [, x, z] of C.sort((a, b) => b[0] - a[0]).slice(0, 6)) { const N = L.map((q, i) => i === h ? [k, x, z, lv] : q), s = tidyMade(N); if (s > sum && tidyReach(c, N, [h])) { L = N; sum = s; hit = 1; break; } }
  } } return { L };
}
function tidyPlan(c, id, n, text, P) {
  if (!P) return null; const moves = P.L.flatMap((q, h) => { const w = c.L[h]; return q[1] === w[1] && q[2] === w[2] ? [] : [{ thing: c.r ? { t: 'city', key: w[4] } : { t: 'town', h }, k: w[0], lv: w[3], from: [w[1], w[2]], to: [q[1], q[2]] }]; }); if (!moves.length) return null;
  if (!c.r) { const d = tidyMade(P.L) - tidyMade(c.L), per = S.R ? 'a season' : 'after every raid you win', cut = [...new Set(moves.flatMap(m => tidyFoot(m.to)))].filter(i => TREES.has(i)); if (id === 'best' && d < 1) return null; if (d) text += d > 0 ? ` +${d} goods ${per}.` : ` You make ${-d} fewer goods ${per}.`; if (cut.length) { const r = cut.filter(i => TREES.get(i).rock).length, t = cut.length - r; text += ` Clears ${[t && `${t} tree${t > 1 ? 's' : ''}`, r && `${r} rock${r > 1 ? 's' : ''}`].filter(Boolean).join(' and ')} for good.`; } } return { id, n, text: text.trim(), moves, key: c.key };
}
function tidyPlans() {
  const c = tidyNow(); if (!c) return []; if (c.plans) return c.plans; if (!c.L.length) return c.plans = []; const g = tidyGrids(c), worth = (k, x, z) => ['cutter', 'pit', 'mill', 'stable'].includes(k) ? -1.5 * tidyBonus(c, k, x, z, []) : 0, o = [];
  if (c.r) {
    const mid2 = (x, z) => hyp(x - 18, z - 43), edge = z => z < 31 ? 9 : 0; o.push(tidyPlan(c, 'grid', 'Neat rows', 'Straight rows on both sides of the road.', tidyFit(c, (k, x, z) => edge(z) + mid2(x, z) * .05, 1, g)), tidyPlan(c, 'type', 'Group by type', 'Your big buildings go in the middle, with houses around them.', tidyFit(c, (k, x, z) => edge(z) + mid2(x, z) * (k === 'house' ? .15 : 1.2), .15, g)));
  } else {
    o.push(tidyPlan(c, 'grid', 'Neat rows', 'Straight rows on both sides of the road.', tidyFit(c, worth, 1, g))); let best = null, tag = 0; for (const home of [0, 1]) for (const army of [0, 1]) { const P = tidyFit(c, (k, x, z) => { const s = x > 18 ? 1 : 0, t = tidySort(k); return worth(k, x, z) + (t === 'army' ? (z - 36) * .8 + (s === army ? 0 : 5) : (s === (t === 'home' ? home : 1 - home) ? 0 : 9) + (z < 40 ? 1.5 : 0)); }, .15, g); if (P && (!best || P.sum < best.sum - 1e-6)) { best = P; tag = home; } }
    const has = t => c.L.some(q => tidySort(q[0]) === t); o.push(tidyPlan(c, 'type', 'Group by type', `Homes on the ${tag ? 'right' : 'left'}, work on the ${tag ? 'left' : 'right'}${has('army') ? ', army at the front' : ''}.`, best), tidyPlan(c, 'best', 'Make the most', '', tidyBest(c)));
  }
  return c.plans = o.filter((p, i) => p && !o.slice(0, i).some(q => q && JSON.stringify(q.moves) === JSON.stringify(p.moves)));
}
function tidyCity(f) {
  const r = G.out, f0 = flow(hallTiles(), 0), who = [G.p, ...G.u].filter(u => f0[tileAt(u.x, u.z)] < 1e8), old = G.work; seat().b = [...B].map(([i, b]) => [i, b.k, Math.round(b.hp)]); f(r, prov(r)); replan(); G.work = []; outFolk(); G.work.forEach((w, i) => { if (old[i]) [w.x, w.z, w.yaw] = [old[i].x, old[i].z, old[i].yaw]; }); aside(); if (G.horse) [G.horse.x, G.horse.z] = near([G.horse.x, G.horse.z]);
  const f1 = flow(hallTiles(), 0); for (const u of who) if (f1[tileAt(u.x, u.z)] >= 1e8) [u.x, u.z] = near(rally()); G.undo = [];
}
const tidyWorld = () => { world(); for (const i of B.keys()) TREES.delete(i); }, tidyPins = L => JSON.stringify(Object.entries(L.at || {}).sort((a, b) => a[0] < b[0] ? -1 : 1));
function tidyApply(p) {
  if (!p || !p.moves.length || p.key !== tidyKey()) return 0;
  if (G.out) tidyCity((r, L) => { const T = TREES; if (G.top) G.top.back = JSON.stringify(L.at || null); cityPin(r); for (const m of p.moves) L.at[m.thing.key] = [...m.to, L.at[m.thing.key][2]]; tidyWorld(); const add = [...[...TREES.keys()].filter(i => !T.has(i)), ...[...T.keys()].filter(i => !TREES.has(i))]; cuts().push(...add); for (const i of add) TREES.delete(i); for (const i of TREES.keys()) TREES.set(i, T.get(i)); tidyCuts = { L, add, now: tidyPins(L) }; });
  else { const was = layout(), T = TREES, had = new Set(T.keys()); S.town = S.town.map(t => [...t]); for (const m of p.moves) [S.town[m.thing.h][1], S.town[m.thing.h][2]] = m.to; world(); const bare = p.moves.flatMap(m => townTiles([0, ...m.from])).filter(i => TREES.has(i)); for (const i of T.keys()) if (!TREES.has(i)) T.delete(i); TREES = T; for (const m of p.moves) for (const i of tidyFoot(m.to)) T.delete(i); for (const i of had) if (!T.has(i)) cuts().push(i); cuts().push(...bare); (G.undo = G.undo || []).push(was); if (G.undo.length > 12) G.undo.shift(); replan(); addFolk(); for (const w of G.work) if (w.v && !free(...w.at, 0)) [w.x, w.z] = w.at = near(w.at); aside(); }
  for (const m of p.moves.slice(0, 16)) bits(m.to[0] * 16 + 32, 8, m.to[1] * 16 + 24, 8, ['#d9b27c', '#c9b184', '#f1e6cf'], 2); sfx('axe'); G.shake = 3; save(); return 1;
}
function tidyUndo() {
  if (!G.out || !G.top || G.top.back === undefined) return toast('Nothing to undo.', 80); const was = JSON.parse(G.top.back);
  tidyCity((r, L) => { if (tidyCuts && tidyCuts.L === L && tidyCuts.now === tidyPins(L)) { const gone = new Set(tidyCuts.add); S.cut[r] = cuts().filter(i => !gone.has(i)); } tidyCuts = null; if (was) L.at = was; else delete L.at; tidyWorld(); });
  delete G.top.back; G.top.sel = null; sfx('blip'); save(); return 1;
}
function tidyCard(id) {
  const L = tidyPlans(), i = L.findIndex(p => p.id === id), p = L[i]; if (!p) return null; const n = p.moves.length;
  return { n: p.n, text: p.text, acts: [['Use this', () => { if (!tidyApply(p)) return toast('Something changed. Try again.'); G.top.sel = null; toast('Done. Tap Undo if you don\'t like it.', 240); }, { sub: `Free. ${n} building${n > 1 ? 's move' : ' moves'}.` }], ...(L.length > 1 ? [['Show another', () => { G.top.sel = { t: 'tidy', id: L[(i + 1) % L.length].id }; }, { sub: `Idea ${i + 1} of ${L.length}.` }]] : [])] };
}
function tidyOpen() { if (!G.top) return; const p = tidyPlans()[0]; if (!p) return toast('Everything already looks tidy.'); topStop(); G.top.item = null; G.raze = 0; G.toast = null; G.top.sel = { t: 'tidy', id: p.id }; }
function drawTidy(T) {
  const q = G.top && G.top.sel, p = q && q.t === 'tidy' && tidyPlans().find(p => p.id === q.id); if (!p) return; const a = .45 + Math.sin(T * 4) * .08, c = [1, .86, .4];
  for (const m of p.moves) { const x = m.to[0] * 16 + 32, z = m.to[1] * 16 + 24, X = m.from[0] * 16 + 32, Z = m.from[1] * 16 + 24; if (seen(X, Z, 70)) outline(X, Z, 60, 44, [.5, .44, .36]); if (!seen(x, z, 70)) continue; outline(x, z, 64, 48, c); add(G.out ? citySilhouette(m.k, m.lv, era(), 0) : 'bld:' + m.k + (m.lv > 1 ? ':' + m.lv : ''), x, 0, z, 0, 1, [0, .5, 0, 0], [...c, a]); }
}
function tidySpot(item) {
  if (!item || (item.kind !== 'site' && item.kind !== 'dist')) return null; const c = tidyNow(), k = item.k; if (!c || !!c.r !== (item.kind === 'dist') || (c.r && dl(c.r, k))) return null; return c.spots[k] === undefined ? c.spots[k] = tidyFind(c, k) : c.spots[k];
}
function tidyFind(c, k) {
  const L = c.L, g = tidySort(k), mates = L.filter(q => tidySort(q[0]) === g), near2 = (x, z, f, r = 130) => L.some(q => f(q[0]) && hyp(q[1] - x, q[2] - z) * 16 < r), C = [];
  const lift = (x, z) => { const n = q => L.filter(t => t[0] === q && hyp(t[1] - x, t[2] - z) * 16 < 130).length; return c.r ? 0 : tidyBonus(c, k, x, z, L) + (k === 'house' ? n('market') : k === 'chapel' ? 2 * n('library') : 0); };
  for (const i of c.pos) { const x = i % TW, z = i / TW | 0; if (L.some(q => tidyClash([x, z], [q[1], q[2]]))) continue; const near = mates.reduce((a, q) => Math.min(a, hyp(q[1] - x, q[2] - z)), 20); C.push([lift(x, z) * 2 + tidyLine(x, z, L, k) - c.trees[i] * (c.r ? .3 : 1.2) - near * .15 - hyp(x - 18, z - (c.r ? 43 : g === 'army' ? 38 : 50)) * .08 - (c.r && z < 31 ? 9 : 0), x, z]); }
  for (const [, X, Z] of C.sort((a, b) => b[0] - a[0]).slice(0, 12)) {
    if (!tidyReach(c, [...L, [k, X, Z, 1]], [L.length])) continue; const v = lift(X, Z), mate = near2(X, Z, q => tidySort(q) === g);
    const why = c.r ? k === 'harbor' && [...Array(8)].some((_, i) => terra(c.r, X - i, Z + 1) === 2) ? 'close to the water' : near2(X, Z, q => q !== 'house') ? 'near your other big buildings' : near2(X, Z, q => q === 'house') ? 'near the houses' : 'in the middle of town'
      : v && k === 'cutter' ? 'near the trees' : v && k === 'pit' ? 'near the rocks' : v && (k === 'mill' || k === 'stable') ? byField([k, X, Z]) ? 'next to the field' : 'near the mill' : v && k === 'library' ? 'near the chapel' : v && k === 'chapel' ? 'near the library' : v && k === 'market' ? 'near your houses' : v && k === 'house' ? 'near the market' : mate ? { home: 'near your homes', work: 'near your other work buildings', army: 'near your army' }[g] : tidyLine(X, Z, L, k) ? 'in line with your other buildings' : g === 'army' ? 'near the front' : 'close to the hall';
    return { X, Z, why: `Good spot: ${why}.` };
  } return null;
}
